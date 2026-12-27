'use client'

import React, { useEffect, useState } from 'react'

import type { GaleriaBlock as GaleriaBlockProps, Media as MediaType } from '@/payload-types'

import { cn } from '@/utilities/ui'
import { Reveal } from '@/components/Reveal'
import { EditableText } from '@/components/admin/VisualEditor/EditableText'
import { Gallery } from './Gallery'

type Props = GaleriaBlockProps & React.HTMLAttributes<HTMLElement> & { fieldPath: string }

/**
 * `GaleriaBlock` is an async Server Component that pulls its images straight from the Media
 * collection (`imageType: 'gallery'`) rather than a block-local field — there's nothing in
 * this block's own data to bind image editing to, and a Server Component can't run inside
 * the visual editor's client tree anyway. This mirrors its render with a client-side
 * equivalent query so the preview isn't just blank; only `label` is actually editable here
 * (tagging/untagging media as gallery images happens on the Media collection itself).
 */
export const GaleriaAdminPreview: React.FC<Props> = ({ className, id, fieldPath }) => {
  const [gallery, setGallery] = useState<MediaType[] | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch('/api/media?where[imageType][equals]=gallery&sort=-createdAt&limit=0', {
      credentials: 'same-origin',
    })
      .then((res) => res.json())
      .then((json) => {
        if (!cancelled) setGallery(json.docs ?? [])
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section id={id} className={cn(className)}>
      <div className="mx-auto container">
        <Reveal className="mb-12 px-2 md:px-0">
          <EditableText
            as="span"
            className="font-bold counter-item wrap-break-word font-mono text-base uppercase tracking-[0.25em] text-earth sm:text-lg sm:tracking-[0.4em]"
            path={`${fieldPath}.label`}
            placeholder="Etiqueta…"
          />
        </Reveal>

        {gallery == null ? (
          <p className="px-2 text-sm opacity-60">Cargando galería…</p>
        ) : gallery.length === 0 ? (
          <p className="px-2 text-sm opacity-60">
            Sin imágenes — márcalas como &quot;Galería&quot; desde la colección Media.
          </p>
        ) : (
          <Gallery images={gallery} />
        )}
      </div>
    </section>
  )
}
