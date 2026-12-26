import type { CollectionAfterReadHook } from 'payload'

/**
 * Overlays an active edit from `media-edits` onto a `media` doc on read — but only for
 * the public frontend, never for the admin panel.
 *
 * The admin panel's document/list views are server-rendered via the Local API (same as
 * the frontend's block components), and an authenticated admin user previewing the
 * public site still carries `req.user` — so neither `payloadAPI` nor `req.user` alone
 * reliably tells the two apart; using either misidentifies an admin previewing the live
 * site as "admin", showing them untouched originals instead of what an anonymous visitor
 * actually sees.
 *
 * Two conditions, both required:
 *
 * 1. `overrideAccess !== false`. Local API calls default it to `true` (bypassing access
 *    control), which is what this project's own frontend code does everywhere it reads
 *    `media`. Payload's admin UI always explicitly passes `overrideAccess: false` for its
 *    SSR document-view, list-view, and group-by reads (`@payloadcms/next`'s
 *    `getDocumentData`/`List`), since the admin enforces real access control rather than
 *    bypassing it.
 *
 * 2. `req.payloadAPI === 'local'`. Necessary because condition 1 alone isn't enough: the
 *    admin's own "Save" button submits over real REST (`PATCH /api/media/:id`), and that
 *    request's own handler (`updateHandler`) never sets `overrideAccess` at all — so a
 *    REST save's response doc would otherwise still read as "not admin" and get swapped.
 *    That's what made the Media document view show the *previous* edit's dimensions and
 *    a broken thumbnail right after clicking Save on a re-crop (until a hard refresh — a
 *    plain GET of the document view — finally took the `overrideAccess: false` path and
 *    showed the true original). Nothing in this project calls the `media`/`media-edits`
 *    REST or GraphQL APIs on the public frontend's behalf (every page/block reads media
 *    server-side via the Local API), so restricting the swap to `payloadAPI === 'local'`
 *    costs the frontend nothing while closing this gap.
 *
 * Together, these correctly swap in the edit for frontend reads (local API, access not
 * overridden) — regardless of whether the viewer is logged in — while every admin-facing
 * read or write response (document view, list view, the crop/focal-point editor, and now
 * the save response itself) shows the true, untouched original.
 *
 * `depth: 0` on the lookup keeps it from populating `originalMedia`, which would
 * otherwise re-enter this same hook for the same doc.
 */
export const applyMediaEdit: CollectionAfterReadHook = async ({ doc, overrideAccess, req }) => {
  if (!doc?.id) return doc
  if (overrideAccess === false) return doc
  if (req.payloadAPI !== 'local') return doc

  const { docs } = await req.payload.find({
    collection: 'media-edits',
    where: {
      originalMedia: { equals: doc.id },
    },
    depth: 0,
    limit: 1,
    pagination: false,
    req,
  })

  const edit = docs[0]
  if (!edit) return doc

  return {
    ...doc,
    url: edit.url,
    thumbnailURL: edit.thumbnailURL,
    filename: edit.filename,
    filesize: edit.filesize,
    mimeType: edit.mimeType,
    width: edit.width,
    height: edit.height,
    sizes: edit.sizes,
    focalX: edit.focalX,
    focalY: edit.focalY,
    updatedAt: edit.updatedAt,
  }
}
