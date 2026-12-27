'use client'

import React, { HTMLAttributes } from 'react'

import type { ContactoBlock as ContactoBlockProps } from '@/payload-types'

import { Media } from '@/components/Media'
import { WhatsappButton } from '@/components/Buttons/whatsappButton'
import { EmailButton } from '@/components/Buttons/emailButton'
import { cn } from '@/utilities/ui'
import { Reveal, StaggerGroup } from '@/components/Reveal'
import RichText from '@/components/RichText'
import { EditableText } from '@/components/admin/VisualEditor/EditableText'
import { EditableRichText } from '@/components/admin/VisualEditor/EditableRichText'
import { EditableSingleMedia } from '@/components/admin/VisualEditor/EditableSingleMedia'
import { useInAdminPanel } from '@/utilities/InAdminPanelContext'

type Props = ContactoBlockProps & HTMLAttributes<HTMLElement> & { fieldPath?: string }

export const ContactoBlock: React.FC<Props> = ({
  preTitle,
  title,
  subtitleV2,
  backgroundMedia,
  guide,
  whatsapp,
  email,
  address,
  className,
  id,
  fieldPath,
}) => {
  const inAdminPanel = useInAdminPanel()
  const editing = inAdminPanel && Boolean(fieldPath)

  return (
    // `relative` is load-bearing, not decorative — the background media div below is
    // `absolute inset-0`, and without a positioned ancestor here it resolves against the
    // nearest one up the tree instead (often none, meaning the whole viewport), covering
    // far more than this section. Pre-existing on the public site too (see backgroundMedia
    // below), just never visibly triggered since no page currently sets that field — the
    // admin editor's always-visible add-image affordance for this field is what surfaced it.
    <section id={id} className={cn('relative', className)}>
      {editing ? (
        <div className="absolute inset-0">
          <EditableSingleMedia
            className="absolute inset-0"
            imgClassName="h-full w-full object-cover opacity-[0.06]"
            path={`${fieldPath}.backgroundMedia`}
          />
          <div className="absolute inset-0 bg-linear-to-b from-panel/70 via-transparent to-panel/80" />
        </div>
      ) : (
        backgroundMedia &&
        typeof backgroundMedia === 'object' && (
          <div className="absolute inset-0">
            <Media
              fill
              imgClassName="h-full w-full object-cover opacity-[0.06]"
              resource={backgroundMedia}
            />
            <div className="absolute inset-0 bg-linear-to-b from-panel/70 via-transparent to-panel/80" />
          </div>
        )
      )}

      <div className="relative mx-auto max-w-3xl px-6 text-center md:px-16">
        <Reveal className="mb-8">
          {editing ? (
            <EditableText
              as="span"
              className="font-bold wrap-break-word font-mono text-base uppercase tracking-[0.25em] text-earth sm:text-lg sm:tracking-[0.4em]"
              path={`${fieldPath}.preTitle`}
              placeholder="Antetítulo…"
            />
          ) : (
            preTitle && (
              <span className="font-bold wrap-break-word font-mono text-base uppercase tracking-[0.25em] text-earth sm:text-lg sm:tracking-[0.4em]">
                {preTitle}
              </span>
            )
          )}
        </Reveal>

        <Reveal className="mb-10">
          {editing ? (
            <EditableText
              as="h2"
              className="wrap-break-word font-display text-4xl font-black leading-[0.92] text-cream sm:text-6xl md:text-8xl"
              path={`${fieldPath}.title`}
              placeholder="Título…"
            />
          ) : (
            title && (
              <h2 className="wrap-break-word font-display text-4xl font-black leading-[0.92] text-cream sm:text-6xl md:text-8xl">
                {title}
              </h2>
            )
          )}
        </Reveal>

        <Reveal className="mx-auto mb-6 max-w-sm">
          {editing ? (
            <EditableRichText
              className="font-body text-base leading-relaxed text-cream md:text-lg"
              path={`${fieldPath}.subtitleV2`}
              placeholder="Subtítulo…"
            />
          ) : (
            subtitleV2 && (
              <RichText
                data={subtitleV2}
                enableProse={false}
                enableGutter={false}
                className="font-body text-base leading-relaxed text-cream md:text-lg"
              />
            )
          )}
        </Reveal>

        <Reveal className="mb-14">
          {editing ? (
            <EditableText
              as="p"
              className="wrap-break-word font-mono text-sm uppercase tracking-[0.25em] text-cream"
              path={`${fieldPath}.guide`}
              placeholder="Guía…"
            />
          ) : (
            guide && (
              <p className="wrap-break-word font-mono text-sm uppercase tracking-[0.25em] text-cream">
                {guide}
              </p>
            )
          )}
        </Reveal>

        <StaggerGroup className="flex min-w-0 flex-col items-center justify-center gap-4 sm:flex-row">
          {email && <EmailButton email={email} />}
          {whatsapp && <WhatsappButton phone={whatsapp} />}
        </StaggerGroup>

        <Reveal className="mt-16 border-t border-cream/[0.07] pt-8">
          {editing ? (
            <EditableText
              as="p"
              className="wrap-break-word font-mono text-xs uppercase leading-loose tracking-[0.22em] text-cream"
              path={`${fieldPath}.address`}
              placeholder="Dirección…"
            />
          ) : (
            address && (
              <p className="wrap-break-word font-mono text-xs uppercase leading-loose tracking-[0.22em] text-cream">
                {address}
              </p>
            )
          )}
        </Reveal>
      </div>
    </section>
  )
}
