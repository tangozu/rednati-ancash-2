import type { CollectionAfterChangeHook } from 'payload'
import sharp from 'sharp'

/**
 * Companion to `redirectReplaceToEdit`, for the create path: if a crop was applied while
 * uploading a *new* doc (before ever clicking the collection's own Save button),
 * `clampUploadEditsCrop` (`beforeOperation`) already stripped it out of the request —
 * Payload saved the plain, uncropped file as `doc`, and `req.file` at this point is
 * still that same uncropped file (nothing cropped it). The crop box (in pixels) is on
 * `req.context.pendingCropForCreate`; the focal point — already remapped from
 * "percentage of the original" to "percentage of the cropped result" by
 * `clampUploadEditsCrop` — is on `req.context.remappedFocalPoint`.
 *
 * This crops that file itself (plain Sharp, not Payload's upload pipeline) and saves the
 * result as a new `media-edits` doc pointing at the just-created original. That's the
 * only write this hook makes — unlike an earlier version that also restored the
 * original via a second `update` on the same doc, this never touches `media` at all, so
 * there's nothing for it to race against the still-open transaction of the create this
 * hook is running inside of (that's what caused the original to vanish on an earlier
 * pass: the second write lost a transaction conflict with the one in flight).
 *
 * The focal point is passed as `req.query.uploadEdits.focalPoint`, not as a plain
 * `data.focalX`/`focalY` value: `generateFileData` always recomputes `fileData.focalX`
 * from `uploadEdits.focalPoint` for any image-resize-capable upload (falling back to
 * `undefined` when absent) and spreads that over whatever `data` the caller passed in —
 * so a bare `data.focalX` gets silently wiped back to `undefined` the moment this nested
 * `create` reaches its own file-processing step, regardless of what value was set here.
 * Going through `uploadEdits.focalPoint` is the only path that survives.
 */
export const redirectCreateCropToEdit: CollectionAfterChangeHook = async ({
  doc,
  operation,
  req,
  context,
}) => {
  if (context?.skipMediaEditRedirect) return doc
  if (operation !== 'create') return doc

  const pendingCrop = req.context?.pendingCropForCreate as
    | { height: number; left: number; top: number; width: number }
    | undefined
  if (!pendingCrop || !req.file) return doc

  const remappedFocalPoint = req.context?.remappedFocalPoint as { x: number; y: number } | undefined
  const focalX = remappedFocalPoint?.x ?? 50
  const focalY = remappedFocalPoint?.y ?? 50

  const { data: croppedData, info } = await sharp(req.file.data)
    .extract(pendingCrop)
    .toBuffer({ resolveWithObject: true })

  await req.payload.create({
    collection: 'media-edits',
    data: { originalMedia: doc.id },
    file: {
      data: croppedData,
      mimetype: req.file.mimetype,
      name: req.file.name,
      size: info.size,
    },
    context: { skipMediaEditRedirect: true },
    disableTransaction: true,
    req: {
      query: {
        uploadEdits: {
          focalPoint: { x: String(focalX), y: String(focalY) },
        },
      },
    },
  })

  return doc
}
