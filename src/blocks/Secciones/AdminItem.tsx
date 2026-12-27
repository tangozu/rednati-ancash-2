'use client'

import React from 'react'

import { ClipReveal } from '@/components/Reveal'
import { cn } from '@/utilities/ui'
import { EditableText } from '@/components/admin/VisualEditor/EditableText'
import { EditableRichText } from '@/components/admin/VisualEditor/EditableRichText'
import { EditableMediaArray } from '@/components/admin/VisualEditor/EditableMediaArray'
import { useFormFields } from '@payloadcms/ui'

type Props = {
  itemPath: string // e.g. `layout.2.items.0`
}

/**
 * In-place editable rendering of a single `items` row for the visual editor — mirrors
 * `SeccionesBlock`'s own JSX/classes so switching between the public component and this one
 * looks seamless, but every field is bound live to the document's form state instead of a
 * static `items` prop. Kept as its own component (rather than branching inline inside the
 * `.map()` in Component.tsx) because each row needs its own `useField`/`useFormFields`
 * calls, and hooks can't run inside a loop callback.
 */
export const SeccionesAdminItem: React.FC<Props> = ({ itemPath }) => {
  const imagePosition = useFormFields(
    ([fields]) => fields?.[`${itemPath}.imagePosition`]?.value as string | undefined,
  )
  const imageOnRight = imagePosition !== 'left'
  const mediaPath = `${itemPath}.media`

  return (
    <div className="flex flex-col">
      <div className="order-1 mb-6">
        <EditableText
          as="span"
          className="font-bold counter-item wrap-break-word font-mono text-base uppercase tracking-[0.25em] text-earth sm:text-lg sm:tracking-[0.4em]"
          path={`${itemPath}.label`}
          placeholder="Etiqueta…"
        />
      </div>

      <div className="order-2 grid grid-cols-1 items-start md:grid-cols-2">
        <ClipReveal
          className={cn(
            'aspect-3/4 overflow-hidden rounded-2xl bg-media-placeholder md:aspect-auto md:min-h-175 mb-16 md:mb-0',
            imageOnRight ? 'order-1 md:order-2' : 'order-1',
          )}
        >
          {/* `ClipReveal` wraps children in an absolutely-positioned div — not just
              decorative, it's load-bearing: percentage heights (`h-full` on the image below)
              don't resolve against a parent sized only by `md:min-h-175` (a CSS quirk — that
              works for position:absolute descendants but not normal-flow ones), so swapping
              this for a plain `div` silently breaks the blurred-padding image fit. */}
          <EditableMediaArray ariaLabel="Imágenes de la sección" path={mediaPath} />
        </ClipReveal>

        <div
          className={cn(
            'order-2 flex flex-col',
            imageOnRight ? 'md:order-1 md:pr-14 xl:pr-20' : 'md:pl-14 xl:pl-20',
          )}
        >
          <div className="mb-4">
            <EditableText
              as="h2"
              className="wrap-break-word font-display text-4xl font-bold leading-[1.05] text-cream sm:text-5xl md:text-6xl"
              path={`${itemPath}.title`}
              placeholder="Título…"
            />
          </div>
          <div className="mb-8">
            <EditableText
              as="h3"
              className="wrap-break-word font-display text-2xl font-bold leading-[1.05] text-cream sm:text-3xl"
              path={`${itemPath}.subtitle`}
              placeholder="Subtítulo…"
            />
          </div>

          <EditableRichText
            className="font-body text-base leading-relaxed text-cream md:text-lg text-justify"
            path={`${itemPath}.contentV2`}
            placeholder="Texto…"
          />
        </div>
      </div>
    </div>
  )
}
