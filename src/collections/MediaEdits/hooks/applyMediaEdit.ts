import type { CollectionAfterReadHook } from 'payload'

/**
 * Overlays an active edit from `media-edits` onto a `media` doc on read — but only for
 * the public frontend, never for the admin panel's own Media views.
 *
 * `overrideAccess === false` used to be the signal for "this is the admin, show the raw
 * original" — wrong, because the public frontend's own page query also explicitly passes
 * `overrideAccess: false` on a live (non-draft) read, for a totally unrelated reason (it
 * enforces real access control on published-vs-draft visibility). That made this hook
 * wrongly suppress the swap on the actual public site, showing visitors the untouched
 * original instead of the edit. `req.user`/`payloadAPI` alone don't work either: an
 * authenticated admin previewing the live site still carries `req.user` and still reads
 * via Local API, same as the frontend's own block components.
 *
 * What actually needs the raw original is narrower than "any admin read": only Payload's
 * own Media collection views (list + document), because the crop/focal-point editor reads
 * the current doc as the base image to crop *from* — showing it the already-edited result
 * would compound crops on top of a crop. Those views are server-rendered via the Local API
 * with a `req` bound to the real incoming request, so `req.pathname` reflects the actual
 * admin URL (`@payloadcms/next`'s `getDocumentData`/`List`; `createPayloadRequest.js` sets
 * `pathname` from the real request's URL). A nested `media` relationship populated while
 * admin renders some *other* collection (e.g. thumbnails inside a Pages edit view) has a
 * pathname that doesn't match, so it still shows the edit — correctly, since the admin
 * isn't cropping it there.
 *
 * Separately, `req.payloadAPI !== 'local'` catches the admin's "Save" button, which
 * submits over real REST (`PATCH /api/media/:id`) — that request's own handler never sets
 * `overrideAccess`, so without this check the Save response would get swapped, showing the
 * *previous* edit's dimensions and a broken thumbnail until a hard refresh.
 *
 * `depth: 0` on the lookup keeps it from populating `originalMedia`, which would
 * otherwise re-enter this same hook for the same doc.
 */
const MEDIA_ADMIN_VIEW_PATHNAME = /\/collections\/media(\/|$)/

export const applyMediaEdit: CollectionAfterReadHook = async ({ doc, req }) => {
  if (!doc?.id) return doc
  if (MEDIA_ADMIN_VIEW_PATHNAME.test(req.pathname ?? '')) return doc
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
