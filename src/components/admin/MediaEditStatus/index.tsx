'use client'

import React, { useEffect, useState } from 'react'
import { useDocumentInfo } from '@payloadcms/ui'

import { getMediaUrl } from '@/utilities/getMediaUrl'

type EditSummary = {
  focalX: number | null
  focalY: number | null
  height: number | null
  id: string
  thumbSrc: string
  width: number | null
}

/**
 * Sidebar indicator on the `Media` document view: at a glance, shows whether this image
 * has an active edit (crop + focal point) in `media-edits`, without opening that
 * collection separately — the whole point of this project's "originals are never
 * touched" model is that the state of what's actually shown on the site lives in a
 * different document, so this surfaces it inline instead of making the editor go find it.
 *
 * This is a Client Component, not a Server one, because Payload's own post-save
 * `getFormState` call runs with `renderAllFields: false` — it deliberately skips
 * re-rendering any field whose schema `path` was already rendered once (see
 * `renderField.js`'s `requiresRender` check), reusing the previously-rendered React
 * node instead. That's a correct optimization for fields whose content only depends on
 * the document's own data, but this field's content depends on a *different*
 * collection's state, which Payload has no way to know changed — so a Server Component
 * here would keep showing the edit from *before* the save that just happened, only
 * catching up on a full page reload. Fetching client-side and re-running on every save
 * (keyed off `savedDocumentData`, which Payload's Save flow replaces with the fresh
 * document right after a successful save) sidesteps that entirely.
 */
export const MediaEditStatus: React.FC = () => {
  const { id, savedDocumentData } = useDocumentInfo()
  const [edit, setEdit] = useState<EditSummary | null | undefined>(undefined)

  useEffect(() => {
    if (!id) return
    let cancelled = false

    const query = new URLSearchParams({
      'where[originalMedia][equals]': String(id),
      depth: '0',
      limit: '1',
    })

    fetch(`/api/media-edits?${query.toString()}`, { credentials: 'same-origin' })
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return
        const doc = json?.docs?.[0]
        if (!doc) {
          setEdit(null)
          return
        }
        setEdit({
          id: doc.id,
          width: doc.width ?? null,
          height: doc.height ?? null,
          focalX: doc.focalX ?? null,
          focalY: doc.focalY ?? null,
          thumbSrc: getMediaUrl(doc.thumbnailURL || doc.url, doc.updatedAt),
        })
      })
      .catch(() => {
        if (!cancelled) setEdit(null)
      })

    return () => {
      cancelled = true
    }
  }, [id, savedDocumentData])

  if (edit === undefined) return null

  if (!edit) {
    return (
      <div
        style={{
          padding: '0.75rem',
          borderRadius: 4,
          border: '1px solid var(--theme-elevation-150)',
          fontSize: 13,
          color: 'var(--theme-elevation-500)',
        }}
      >
        Sin edición activa. Lo que se muestra en el sitio es esta imagen tal cual.
      </div>
    )
  }

  return (
    <div
      style={{
        display: 'flex',
        gap: '0.75rem',
        padding: '0.75rem',
        borderRadius: 4,
        border: '1px solid var(--theme-elevation-150)',
      }}
    >
      {edit.thumbSrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt=""
          src={edit.thumbSrc}
          style={{
            width: 64,
            height: 64,
            objectFit: 'cover',
            borderRadius: 4,
            flexShrink: 0,
          }}
        />
      )}
      <div style={{ fontSize: 13, lineHeight: 1.5 }}>
        <div style={{ fontWeight: 600 }}>Edición activa</div>
        <div style={{ color: 'var(--theme-elevation-500)' }}>
          Esto es lo que se muestra en el sitio, no el original.
          <br />
          {edit.width}×{edit.height}px · foco {edit.focalX ?? 50}%, {edit.focalY ?? 50}%
        </div>
        <a href={`/admin/collections/media-edits/${edit.id}`} style={{ color: 'var(--theme-text)' }}>
          Ver / editar esta edición →
        </a>
      </div>
    </div>
  )
}
