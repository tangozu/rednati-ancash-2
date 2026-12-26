import type { CollectionAfterDeleteHook } from 'payload'

/**
 * Deleting a `media` doc leaves its `media-edits` doc pointing at a now-nonexistent
 * original — orphaned, and still shown wherever the swap hook resolves it. Clean it up
 * alongside the original.
 */
export const deleteOrphanedEdit: CollectionAfterDeleteHook = async ({ id, req }) => {
  const { docs: edits } = await req.payload.find({
    collection: 'media-edits',
    where: { originalMedia: { equals: id } },
    depth: 0,
    limit: 1,
  })

  const edit = edits[0]
  if (!edit) return

  await req.payload.delete({
    collection: 'media-edits',
    id: edit.id,
    disableTransaction: true,
  })
}
