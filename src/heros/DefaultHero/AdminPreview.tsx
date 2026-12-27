'use client'

import React, { useEffect, useState } from 'react'
import { useField, useFormFields } from '@payloadcms/ui'

import type { DefaultHeroBlock as DefaultHeroBlockProps } from '@/payload-types'

import { DefaultHero } from './index'

type MediaDoc = { id: string } & Record<string, unknown>

/**
 * Read-only live-data rendering of the Hero block for the visual editor — the Hero used to
 * always render (it was its own top-level field, not optional like other blocks), so
 * showing the "not available yet" placeholder the other not-yet-editable blocks get would
 * read as a regression. Block sub-fields live as individual flat form-state keys (no single
 * `.value` holding the whole row, unlike the old `hero` group field this replaced), so this
 * assembles the object `DefaultHero` expects from several `useFormFields` reads.
 *
 * `imagenesDeFondo` is itself an array field — its rows live as `.rows` metadata on that
 * path, with each row's own `image` field as a *separate* flat key (`imagenesDeFondo.0.image`,
 * `.1.image`, ...), not nested inside a single consolidated array value, and that value is
 * often just a bare id rather than a populated Media doc (same gap `Secciones/AdminItem.tsx`'s
 * `MediaRowPreview` fixes). `HeroImageResolver` below mirrors that fix: one per row, reporting
 * its resolved doc up so this can assemble the full `imagenesDeFondo` array `DefaultHero`
 * expects.
 *
 * Inline editing (like `SeccionesAdminItem`) is the natural follow-up once this is verified.
 */
export const HeroAdminPreview: React.FC<{ fieldPath: string; id?: string }> = ({
  fieldPath,
  id,
}) => {
  const data = useFormFields(([fields]) => ({
    region: fields?.[`${fieldPath}.region`]?.value,
    highlight: fields?.[`${fieldPath}.highlight`]?.value,
    title: fields?.[`${fieldPath}.title`]?.value,
    subtitleV2: fields?.[`${fieldPath}.subtitleV2`]?.value,
    emailContact: fields?.[`${fieldPath}.emailContact`]?.value,
    whatsappContact: fields?.[`${fieldPath}.whatsappContact`]?.value,
    duration: fields?.[`${fieldPath}.duration`]?.value,
    location: fields?.[`${fieldPath}.location`]?.value,
  })) as unknown as DefaultHeroBlockProps

  const imageRows = useFormFields(([fields]) => fields?.[`${fieldPath}.imagenesDeFondo`]?.rows) ?? []
  const [resolved, setResolved] = useState<Record<number, MediaDoc | null>>({})

  return (
    <>
      {imageRows.map((row, i) => (
        <HeroImageResolver
          key={row.id ?? i}
          rowPath={`${fieldPath}.imagenesDeFondo.${i}`}
          onResolve={(doc) => setResolved((prev) => ({ ...prev, [i]: doc }))}
        />
      ))}
      <DefaultHero
        {...data}
        fieldPath={fieldPath}
        id={id}
        imagenesDeFondo={
          imageRows.map((row, i) => ({ id: row.id, image: resolved[i] ?? null })) as never
        }
      />
    </>
  )
}

const HeroImageResolver: React.FC<{
  onResolve: (doc: MediaDoc | null) => void
  rowPath: string
}> = ({ onResolve, rowPath }) => {
  const { value: image } = useField<MediaDoc | string | undefined>({ path: `${rowPath}.image` })

  useEffect(() => {
    if (!image) {
      onResolve(null)
      return
    }
    if (typeof image === 'object') {
      onResolve(image)
      return
    }
    let cancelled = false
    fetch(`/api/media/${image}/with-edit`, { credentials: 'same-origin' })
      .then((res) => res.json())
      .then((doc) => {
        if (!cancelled) onResolve(doc)
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onResolve closes over a stable row index
  }, [image])

  return null
}
