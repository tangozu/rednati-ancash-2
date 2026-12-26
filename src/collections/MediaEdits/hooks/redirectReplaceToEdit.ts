import type { CollectionBeforeChangeHook } from 'payload'

/**
 * Payload's built-in crop/focal-point editor and "replace file" both just do a normal
 * `update` on the existing `media` doc with a new file attached — which would overwrite
 * the original in storage. This intercepts that.
 *
 * This runs in `beforeChange`, before Payload writes anything for this update, so the
 * fix is a single `data` mutation rather than a second write to the same document:
 *   1. Route the real file (`req.file`, still untouched at this point) into the matching
 *      `media-edits` doc — a different document, so this nested write can safely use its
 *      own independent transaction.
 *   2. Revert `data`'s file fields back to the original's values, so the *one* write
 *      Payload is already about to make for this document just re-saves the original.
 *   3. Clear `req.file` so the `s3Storage` plugin's own `afterChange` hook (which
 *      actually uploads to the bucket, appended after this collection's own hooks) finds
 *      nothing to upload for the original — see `getIncomingFiles`, which treats a
 *      missing `req.file` as "nothing to do" regardless of `data`.
 *
 * Earlier version of this hook did the revert as a *second* `update` call reusing the
 * incoming request's `req` (and thus its DB transaction/session). That update competed
 * with the one already in flight for the same document — MongoDB either silently
 * discarded both writes on an eventual conflict at commit time, or threw a
 * `WriteConflict` depending on timing. Doing the revert as a `data` mutation avoids a
 * second write to the same document entirely, so there's nothing to conflict with.
 *
 * `context.skipMediaEditRedirect` guards the nested write to `media-edits` from
 * re-entering this same hook (it doesn't — this hook only ever acts on `media` — but the
 * flag is kept for clarity and in case this hook is ever reused for other collections).
 *
 * `req.context.skipCloudStorage` guards against a different, real problem: after ANY
 * create or update that includes a file, the `s3Storage` plugin's own `afterChange` hook
 * uploads it and then calls `req.payload.update(...)` *on the very same doc* to persist
 * the resulting url/sizes — setting this flag on `req.context` first. That self-persist
 * call still has `req.file` attached (nothing clears it in that path) and a real
 * `originalDoc.filename`, so without this check this hook treats the plugin's own
 * follow-up as "someone replaced the file" and redirects *that* (the original's own
 * pristine file) into `media-edits`, clobbering whatever a real edit just put there.
 *
 * The focal point forwarded into the nested write comes from
 * `req.context.remappedFocalPoint` (set by `clampUploadEditsCrop`), not from
 * `data.focalX`/`data.focalY`. Two independent reasons:
 *
 *   - Coordinate space: the crop UI's focal-point picker operates on the full,
 *     uncropped preview, so the raw `uploadEdits.focalPoint` percentage — which is what
 *     `generateFileData` copies verbatim into `data.focalX`/`focalY` — is relative to
 *     the *original* image. The edit only ever displays the *cropped* result, so that
 *     percentage needs remapping into the cropped image's own coordinate space first
 *     (see `clampUploadEditsCrop` for the percentage-only arithmetic); otherwise the
 *     focal point lands in a plausible-looking but wrong spot — close to the intended
 *     target only by coincidence, systematically off everywhere else.
 *   - Delivery mechanism: it still has to go in as `req.query.uploadEdits.focalPoint`,
 *     not as a plain `data.focalX`/`focalY` value, because `generateFileData` always
 *     recomputes `fileData.focalX` from `uploadEdits.focalPoint` for any
 *     image-resize-capable upload (`undefined` when absent) and spreads that over
 *     whatever `data` the caller passed — a bare `data.focalX` on the nested call gets
 *     silently wiped back to `undefined` the moment that call reaches its own
 *     file-processing step.
 *
 * The existing-edit branch also passes `overwriteExistingFiles: true`: without it,
 * `payload.update()` defaults to `false` and — since the edit's incoming file always
 * shares the same base name — Payload treats every re-edit as a *name collision* and
 * renames the new file as `-1`, `-2`, etc. instead of replacing the stored object. That
 * orphans the previous file in the bucket on every edit, and worse, invalidates any URL
 * the admin UI had already rendered for this edit (sidebar thumbnail, the open crop
 * view) — which is what made a second edit look like it "destroyed" the image: the
 * reference everyone already had on screen now points at a 404.
 */
const FILE_FIELDS = [
  'url',
  'thumbnailURL',
  'filename',
  'filesize',
  'mimeType',
  'width',
  'height',
  'sizes',
  'focalX',
  'focalY',
] as const

export const redirectReplaceToEdit: CollectionBeforeChangeHook = async ({
  data,
  originalDoc,
  operation,
  req,
  context,
}) => {
  if (context?.skipMediaEditRedirect) return data
  if (req.context?.skipCloudStorage) return data
  if (operation !== 'update') return data
  if (!req.file || !originalDoc?.filename) return data

  const newFile = req.file

  const remappedFocalPoint = req.context?.remappedFocalPoint as { x: number; y: number } | undefined
  const focalPointReq = remappedFocalPoint
    ? {
        query: {
          uploadEdits: {
            focalPoint: { x: String(remappedFocalPoint.x), y: String(remappedFocalPoint.y) },
          },
        },
      }
    : undefined

  const { docs: existingEdits } = await req.payload.find({
    collection: 'media-edits',
    where: { originalMedia: { equals: originalDoc.id } },
    depth: 0,
    limit: 1,
  })
  const existingEdit = existingEdits[0]

  if (existingEdit) {
    await req.payload.update({
      collection: 'media-edits',
      id: existingEdit.id,
      data: {},
      file: newFile,
      context: { skipMediaEditRedirect: true },
      disableTransaction: true,
      overwriteExistingFiles: true,
      req: focalPointReq,
    })
  } else {
    await req.payload.create({
      collection: 'media-edits',
      data: { originalMedia: originalDoc.id },
      file: newFile,
      context: { skipMediaEditRedirect: true },
      disableTransaction: true,
      req: focalPointReq,
    })
  }

  req.file = undefined
  req.context = req.context || {}
  req.context.skipCloudStorage = true

  const revertedData: Record<string, unknown> = { ...data }
  for (const field of FILE_FIELDS) {
    revertedData[field] = (originalDoc as Record<string, unknown>)[field]
  }

  return revertedData
}
