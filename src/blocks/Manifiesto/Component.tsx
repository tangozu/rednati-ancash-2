'use client'

import React, { HTMLAttributes } from 'react'

import type { ManifiestoBlock as ManifiestoBlockProps } from '@/payload-types'
import { cn } from '@/utilities/ui'
import { Reveal } from '@/components/Reveal'
import RichText from '@/components/RichText'
import { EditableText } from '@/components/admin/VisualEditor/EditableText'
import { EditableRichText } from '@/components/admin/VisualEditor/EditableRichText'
import { useInAdminPanel } from '@/utilities/InAdminPanelContext'

type Props = ManifiestoBlockProps & HTMLAttributes<HTMLElement> & { fieldPath?: string }

export const ManifiestoBlock: React.FC<Props> = ({ label, quoteV2, className, id, fieldPath }) => {
  const inAdminPanel = useInAdminPanel()
  const editing = inAdminPanel && Boolean(fieldPath)

  return (
    <section id={id} className={cn(className)}>
      <div className="mx-auto container">
        <Reveal className="mb-14">
          {editing ? (
            <EditableText
              as="span"
              className="font-bold counter-item wrap-break-word font-mono text-base uppercase tracking-[0.25em] text-earth sm:text-lg sm:tracking-[0.4em]"
              path={`${fieldPath}.label`}
              placeholder="Etiqueta…"
            />
          ) : (
            label && (
              <span className="font-bold counter-item wrap-break-word font-mono text-base uppercase tracking-[0.25em] text-earth sm:text-lg sm:tracking-[0.4em]">
                {label}
              </span>
            )
          )}
        </Reveal>

        <Reveal as="blockquote">
          {editing ? (
            <EditableRichText
              className="wrap-break-word text-justify font-display text-2xl leading-[1.08] text-cream sm:text-4xl md:text-6xl [&_p]:inline"
              path={`${fieldPath}.quoteV2`}
              placeholder="Cita…"
            />
          ) : (
            quoteV2 && (
              <RichText
                data={quoteV2}
                enableProse={false}
                enableGutter={false}
                className="wrap-break-word text-justify font-display text-2xl leading-[1.08] text-cream sm:text-4xl md:text-6xl [&_p]:inline"
              />
            )
          )}
        </Reveal>
      </div>
    </section>
  )
}
