'use client'

import React, { HTMLAttributes } from 'react'

import type { LineaTrabajoBlock as LineaTrabajoBlockProps } from '@/payload-types'

import { Media } from '@/components/Media'
import { Carousel } from '@/components/Carousel'
import { cn } from '@/utilities/ui'
import { ClipReveal, Reveal } from '@/components/Reveal'
import RichText from '@/components/RichText'
import { EditableText } from '@/components/admin/VisualEditor/EditableText'
import { EditableRichText } from '@/components/admin/VisualEditor/EditableRichText'
import { EditableMediaArray } from '@/components/admin/VisualEditor/EditableMediaArray'
import { useInAdminPanel } from '@/utilities/InAdminPanelContext'

type Props = LineaTrabajoBlockProps & HTMLAttributes<HTMLElement> & { fieldPath?: string }

export const LineaTrabajoBlock: React.FC<Props> = ({
  label,
  title,
  introduction,
  media,
  subtitle,
  content,
  className,
  id,
  fieldPath,
}) => {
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

        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-x-16 md:gap-y-12">
          <Reveal as="div" className="md:col-start-1 md:row-start-1 md:self-start">
            {editing ? (
              <EditableText
                as="h2"
                className="wrap-break-word font-display text-4xl font-bold leading-[1.05] text-cream sm:text-5xl md:text-7xl"
                path={`${fieldPath}.title`}
                placeholder="Título…"
              />
            ) : (
              <h2 className="wrap-break-word font-display text-4xl font-bold leading-[1.05] text-cream sm:text-5xl md:text-7xl">
                {title}
              </h2>
            )}
          </Reveal>

          <Reveal as="div" className="md:col-start-2 md:row-start-1 md:self-start">
            {editing ? (
              <EditableRichText
                className="font-body text-base leading-relaxed text-cream md:text-lg"
                path={`${fieldPath}.introduction`}
                placeholder="Introducción…"
              />
            ) : (
              introduction && (
                <RichText
                  data={introduction}
                  enableProse={false}
                  enableGutter={false}
                  className="font-body text-base leading-relaxed text-cream md:text-lg"
                />
              )
            )}
          </Reveal>

          <ClipReveal className="aspect-video overflow-hidden rounded-2xl bg-media-placeholder md:col-start-1 md:row-start-2 md:aspect-auto md:h-80">
            {editing ? (
              <EditableMediaArray ariaLabel={title ?? 'Imágenes de la sección'} path={`${fieldPath}.media`} />
            ) : (
              <>
                {media && media.length === 1 && media[0]?.image && typeof media[0].image === 'object' && (
                  <Media
                    fill
                    objectFit="contain-blur"
                    imgClassName="transition-transform duration-[2.5s] ease-out hover:scale-[1.04]"
                    resource={media[0].image}
                  />
                )}

                {media && media.length > 1 && (
                  <Carousel
                    variant="slide"
                    autoplay
                    autoplayDelay={5000}
                    ariaLabel={title ?? 'Imágenes de la sección'}
                    className="h-full w-full"
                    slides={media.map(
                      (entry, i) =>
                        entry.image &&
                        typeof entry.image === 'object' && (
                          <div key={entry.id ?? i} className="relative h-full w-full">
                            <Media
                              fill
                              objectFit="contain-blur"
                              imgClassName="transition-transform duration-[2.5s] ease-out hover:scale-[1.04]"
                              resource={entry.image}
                            />
                          </div>
                        ),
                    )}
                  />
                )}
              </>
            )}
          </ClipReveal>

          <Reveal as="div" className="md:col-start-2 md:row-start-2 md:self-start">
            {editing ? (
              <>
                <EditableText
                  as="h3"
                  className="mb-2 font-display text-3xl font-bold text-cream md:text-4xl"
                  path={`${fieldPath}.subtitle`}
                  placeholder="Subtítulo…"
                />
                <EditableRichText
                  className="font-body text-sm leading-relaxed text-cream md:text-base text-justify"
                  path={`${fieldPath}.content`}
                  placeholder="Contenido…"
                />
              </>
            ) : (
              (subtitle || content) && (
                <>
                  {subtitle && (
                    <h3 className="mb-2 font-display text-3xl font-bold text-cream md:text-4xl">
                      {subtitle}
                    </h3>
                  )}
                  {content && (
                    <RichText
                      data={content}
                      enableProse={false}
                      enableGutter={false}
                      className="font-body text-sm leading-relaxed text-cream md:text-base text-justify"
                    />
                  )}
                </>
              )
            )}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
