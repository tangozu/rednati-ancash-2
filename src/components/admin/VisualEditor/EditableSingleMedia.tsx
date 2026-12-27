'use client'

import React, { useEffect, useState } from 'react'
import { useField, useListDrawer } from '@payloadcms/ui'

import { Media } from '@/components/Media'
import type { Props as MediaProps } from '@/components/Media/types'

import { AddMediaTile } from './AddMediaTile'
import { EditableImage } from './EditableImage'
import type { MediaDoc } from './MediaRowPreview'

/**
 * Add/replace editing for an optional single `upload` field (as opposed to `EditableMediaArray`,
 * for a `{ image }` array row) — e.g. Contacto's `backgroundMedia`. Handles both the empty
 * state (an add tile that opens the picker itself) and the populated state (the real image,
 * with `EditableImage`'s hover-to-replace overlay) in one component, since unlike an array
 * row this field has no sibling rows to anchor a separate "add" affordance to.
 */
export const EditableSingleMedia: React.FC<{
  className?: string
  imgClassName?: string
  objectFit?: MediaProps['objectFit']
  path: string
}> = ({ className, imgClassName, objectFit, path }) => {
  const { value, setValue } = useField<MediaDoc | string | undefined>({ path })
  const [ListDrawer, , { closeDrawer, openDrawer }] = useListDrawer({ collectionSlugs: ['media'] })
  const [fetchedDoc, setFetchedDoc] = useState<MediaDoc | null>(null)

  useEffect(() => {
    if (!value || typeof value !== 'string') return
    let cancelled = false
    fetch(`/api/media/${value}/with-edit`, { credentials: 'same-origin' })
      .then((res) => res.json())
      .then((doc) => {
        if (!cancelled) setFetchedDoc(doc)
      })
    return () => {
      cancelled = true
    }
  }, [value])

  const resolved = value && typeof value === 'object' ? value : fetchedDoc

  return (
    <div className={className}>
      {resolved ? (
        <EditableImage path={path}>
          <Media fill imgClassName={imgClassName} objectFit={objectFit} resource={resolved as never} />
        </EditableImage>
      ) : (
        <AddMediaTile onAdd={openDrawer} />
      )}
      <ListDrawer
        onSelect={({ doc }) => {
          setValue(doc.id)
          closeDrawer()
        }}
      />
    </div>
  )
}
