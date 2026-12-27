'use client'

import React, { useEffect, useState } from 'react'
import { useField } from '@payloadcms/ui'

import { Media } from '@/components/Media'
import type { Props as MediaProps } from '@/components/Media/types'

export type MediaDoc = { id: string } & Record<string, unknown>

/**
 * Resolves one array row's bare upload-field value (often just an id string right after
 * picking a doc in the drawer — Payload's own `getFormState` round-trip would eventually
 * populate it, but that's debounced) into a populated Media doc, then renders it. Shared by
 * every block with an array-of-images field (Secciones, LaRuta, Expedicion, LineaTrabajo,
 * the Hero's background carousel, ...) — originally written for Secciones, extracted once a
 * second block needed the identical fetch-fallback fix.
 */
export const MediaRowPreview: React.FC<{
  imgClassName?: string
  objectFit?: MediaProps['objectFit']
  rowPath: string
}> = ({ imgClassName, objectFit = 'contain-blur', rowPath }) => {
  const { value: image } = useField<MediaDoc | string | undefined>({ path: `${rowPath}.image` })
  const [fetchedDoc, setFetchedDoc] = useState<MediaDoc | null>(null)

  useEffect(() => {
    if (!image || typeof image !== 'string') return
    let cancelled = false
    fetch(`/api/media/${image}/with-edit`, { credentials: 'same-origin' })
      .then((res) => res.json())
      .then((doc) => {
        if (!cancelled) setFetchedDoc(doc)
      })
    return () => {
      cancelled = true
    }
  }, [image])

  const resolved = image && typeof image === 'object' ? image : fetchedDoc
  if (!resolved) return null
  return <Media fill imgClassName={imgClassName} objectFit={objectFit} resource={resolved as never} />
}
