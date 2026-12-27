'use client'

import React from 'react'
import { useForm, useFormFields } from '@payloadcms/ui'
import { Trash2 } from 'lucide-react'

import type { ExpedicionBlock as ExpedicionBlockProps } from '@/payload-types'

import { Media } from '@/components/Media'
import { Carousel } from '@/components/Carousel'
import { cn } from '@/utilities/ui'
import { ClipReveal, Reveal } from '@/components/Reveal'
import RichText from '@/components/RichText'
import { EditableText } from '@/components/admin/VisualEditor/EditableText'
import { EditableRichText } from '@/components/admin/VisualEditor/EditableRichText'
import { EditableMediaArray } from '@/components/admin/VisualEditor/EditableMediaArray'
import { useInAdminPanel } from '@/utilities/InAdminPanelContext'

type Props = ExpedicionBlockProps & React.HTMLAttributes<HTMLElement> & { fieldPath?: string }

export const ExpedicionBlock: React.FC<Props> = ({
  label,
  title,
  introduction,
  stops,
  className,
  id,
  fieldPath,
}) => {
  const inAdminPanel = useInAdminPanel()
  const editing = inAdminPanel && Boolean(fieldPath)
  const stopsPath = `${fieldPath}.stops`
  const { addFieldRow, getDataByPath, removeFieldRow } = useForm()
  const stopRows = useFormFields(([fields]) => (editing ? fields?.[stopsPath]?.rows : undefined)) ?? []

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
        <Reveal as="div" className="mb-16 max-w-2xl">
          {editing ? (
            <EditableText
              as="h2"
              className="wrap-break-word font-display text-4xl font-bold leading-[1.05] text-cream sm:text-5xl md:text-7xl"
              path={`${fieldPath}.title`}
              placeholder="Título…"
            />
          ) : (
            title && (
              <h2 className="wrap-break-word font-display text-4xl font-bold leading-[1.05] text-cream sm:text-5xl md:text-7xl">
                {title}
              </h2>
            )
          )}
        </Reveal>
        <Reveal as="div" className="mb-16 max-w-2xl">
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

        <div className="divide-y divide-cream/[0.07] flex flex-col gap-16">
          {editing
            ? stopRows.map((row, i) => (
                <div key={row.id ?? i} className="grid grid-cols-1 gap-0 py-0 md:grid-cols-2">
                  <Reveal className={i % 2 === 1 ? 'md:order-2 md:pl-16 xl:pl-24' : 'md:pr-16 xl:pr-24'}>
                    <div className="mb-4 flex items-center justify-between">
                      <EditableText
                        as="span"
                        className="wrap-break-word font-mono text-base tracking-[0.2em] text-earth"
                        path={`${stopsPath}.${i}.category`}
                        placeholder="Categoría…"
                      />
                      <button
                        aria-label="Eliminar punto de interés"
                        disabled={stopRows.length <= 1}
                        onClick={() => removeFieldRow({ path: stopsPath, rowIndex: i })}
                        className="flex h-7 w-7 items-center justify-center rounded-full text-earth-dark disabled:pointer-events-none disabled:opacity-30"
                        type="button"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <EditableText
                      as="h3"
                      className="mb-2 font-display text-3xl font-bold text-cream md:text-4xl"
                      path={`${stopsPath}.${i}.title`}
                      placeholder="Título…"
                    />
                    <EditableText
                      as="p"
                      className="mb-4 wrap-break-word text-sm tracking-[0.2em] text-earth"
                      path={`${stopsPath}.${i}.location`}
                      placeholder="Ubicación…"
                    />
                    <EditableRichText
                      className="font-body text-sm leading-relaxed text-cream md:text-base text-justify"
                      path={`${stopsPath}.${i}.paragraphV2`}
                      placeholder="Texto…"
                    />
                  </Reveal>

                  <ClipReveal
                    className={cn(
                      'aspect-video overflow-hidden rounded-2xl mt-4 bg-media-placeholder md:aspect-auto md:mt-0 md:h-80',
                      i % 2 === 1 && 'md:order-1',
                    )}
                  >
                    <EditableMediaArray
                      ariaLabel="Imágenes del punto de interés"
                      path={`${stopsPath}.${i}.media`}
                    />
                  </ClipReveal>
                </div>
              ))
            : stops?.map((stop, i) => (
                <div key={i} className="grid grid-cols-1 gap-0 py-0 md:grid-cols-2">
                  <Reveal
                    className={`${
                      i % 2 === 1 ? 'md:order-2 md:pl-16 xl:pl-24' : 'md:pr-16 xl:pr-24'
                    }`}
                  >
                    <div className="mb-4 flex items-center">
                      <span className="wrap-break-word font-mono text-base tracking-[0.2em] text-earth">
                        {stop.category}
                      </span>
                    </div>

                    <h3 className="mb-2 font-display text-3xl font-bold text-cream md:text-4xl">
                      {stop.title}
                    </h3>
                    <p className="mb-4 wrap-break-word text-sm tracking-[0.2em] text-earth">
                      {stop.location}
                    </p>
                    {stop.paragraphV2 && (
                      <RichText
                        data={stop.paragraphV2}
                        enableProse={false}
                        enableGutter={false}
                        className="font-body text-sm leading-relaxed text-cream md:text-base text-justify"
                      />
                    )}
                  </Reveal>

                  <ClipReveal
                    className={`aspect-video overflow-hidden rounded-2xl mt-4 bg-media-placeholder md:aspect-auto md:mt-0 md:h-80 ${
                      i % 2 === 1 ? 'md:order-1' : ''
                    }`}
                  >
                    {stop.media &&
                      stop.media.length === 1 &&
                      stop.media[0]?.image &&
                      typeof stop.media[0].image === 'object' && (
                        <Media
                          fill
                          objectFit="contain-blur"
                          imgClassName="transition-transform duration-[2.5s] ease-out hover:scale-[1.04]"
                          resource={stop.media[0].image}
                        />
                      )}

                    {stop.media && stop.media.length > 1 && (
                      <Carousel
                        variant="slide"
                        autoplay
                        autoplayDelay={5000}
                        ariaLabel={stop.title ?? 'Imágenes del punto de interés'}
                        className="h-full w-full"
                        slides={stop.media.map(
                          (entry, j) =>
                            entry.image &&
                            typeof entry.image === 'object' && (
                              <div key={entry.id ?? j} className="relative h-full w-full">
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
                  </ClipReveal>
                </div>
              ))}
        </div>

        {editing && (
          <button
            onClick={() => {
              const rowIndex = (getDataByPath(stopsPath) as unknown[] | undefined)?.length ?? 0
              addFieldRow({ path: stopsPath, rowIndex, schemaPath: stopsPath })
            }}
            className="mt-8 rounded-full bg-cream px-5 py-2 text-sm font-semibold text-bg"
            type="button"
          >
            Agregar punto de interés
          </button>
        )}
      </div>
    </section>
  )
}
