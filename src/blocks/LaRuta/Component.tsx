'use client'

import React, { useState } from 'react'
import { useField, useForm, useFormFields, useListDrawer } from '@payloadcms/ui'

import type { LaRutaBlock as LaRutaBlockProps } from '@/payload-types'

import { Media } from '@/components/Media'
import { Carousel } from '@/components/Carousel'
import { cn } from '@/utilities/ui'
import { ClipReveal, Reveal, StaggerGroup, StaggerItem } from '@/components/Reveal'
import RichText from '@/components/RichText'
import { CalendarDays, Clock, Palette } from 'lucide-react'
import { EditableText } from '@/components/admin/VisualEditor/EditableText'
import { EditableRichText } from '@/components/admin/VisualEditor/EditableRichText'
import { EditableSingleMedia } from '@/components/admin/VisualEditor/EditableSingleMedia'
import { AddMediaTile } from '@/components/admin/VisualEditor/AddMediaTile'
import { useInAdminPanel } from '@/utilities/InAdminPanelContext'

type Props = LaRutaBlockProps & React.HTMLAttributes<HTMLElement> & { fieldPath?: string }

export const LaRutaBlock: React.FC<Props> = ({
  label,
  title,
  subtitle,
  proyectos,
  paragraph1V2,
  keyDate,
  muralCount,
  visitDuration,
  className,
  id,
  fieldPath,
}) => {
  const inAdminPanel = useInAdminPanel()
  const editing = inAdminPanel && Boolean(fieldPath)

  const stats = [
    { num: keyDate, label: 'Fecha clave', icon: <CalendarDays></CalendarDays> },
    { num: muralCount, label: 'Murales', icon: <Palette></Palette> },
    { num: visitDuration, label: 'Duración', icon: <Clock></Clock> },
  ].filter((stat) => stat.num)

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

        <div className="grid grid-cols-1 items-stretch md:grid-cols-2">
          <ClipReveal className="order-1 aspect-3/4 overflow-hidden rounded-2xl bg-media-placeholder md:aspect-auto md:min-h-175 mb-16 md:mb-0">
            {editing ? (
              <EditableProyectosCarousel path={`${fieldPath}.proyectos`} />
            ) : (
              proyectos &&
              proyectos.length > 0 && (
                <Carousel
                  variant="slide"
                  autoplay
                  autoplayDelay={5000}
                  ariaLabel="Proyectos murales"
                  className="h-full w-full"
                  slides={proyectos.map((proyecto, i) => (
                    <div key={proyecto.id ?? i} className="relative h-full w-full">
                      {proyecto.media && typeof proyecto.media === 'object' && (
                        <Media
                          fill
                          objectFit="contain-blur"
                          imgClassName="transition-transform duration-[3s] ease-out hover:scale-[1.03]"
                          resource={proyecto.media}
                        />
                      )}
                      {proyecto.nombre && (
                        <span className="absolute bottom-4 left-4 right-16 font-mono text-xs uppercase tracking-widest text-cream drop-shadow-md sm:text-sm">
                          {proyecto.nombre}
                        </span>
                      )}
                    </div>
                  ))}
                />
              )
            )}
          </ClipReveal>

          <div className="order-2 flex flex-col justify-center md:pl-14 xl:pl-20">
            <Reveal as="div" className="mb-4">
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
            <Reveal as="div" className="mb-8">
              {editing ? (
                <EditableText
                  as="h2"
                  className="wrap-break-word font-display text-2xl font-bold leading-[1.05] text-cream sm:text-3xl md:text-4xl"
                  path={`${fieldPath}.subtitle`}
                  placeholder="Subtítulo…"
                />
              ) : (
                subtitle && (
                  <h2 className="wrap-break-word font-display text-2xl font-bold leading-[1.05] text-cream sm:text-3xl md:text-4xl">
                    {subtitle}
                  </h2>
                )
              )}
            </Reveal>

            <Reveal className="mb-6">
              {editing ? (
                <EditableRichText
                  className="font-body text-base leading-relaxed text-cream md:text-lg text-justify"
                  path={`${fieldPath}.paragraph1V2`}
                  placeholder="Párrafo…"
                />
              ) : (
                paragraph1V2 && (
                  <RichText
                    data={paragraph1V2}
                    enableProse={false}
                    enableGutter={false}
                    className="font-body text-base leading-relaxed text-cream md:text-lg text-justify"
                  />
                )
              )}
            </Reveal>

            {editing ? (
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
                {(
                  [
                    { path: 'keyDate', label: 'Fecha clave', icon: <CalendarDays /> },
                    { path: 'muralCount', label: 'Murales', icon: <Palette /> },
                    { path: 'visitDuration', label: 'Duración', icon: <Clock /> },
                  ] as const
                ).map(({ path, label: statLabel, icon }) => (
                  <div className="border-t border-cream/10 pt-6" key={path}>
                    <span className="mb-2 font-display text-2xl font-bold text-earth md:text-3xl flex flex-nowrap gap-2 items-center">
                      <EditableText as="span" path={`${fieldPath}.${path}`} placeholder="…" />
                      <span>{icon}</span>
                    </span>
                    <span className="block wrap-break-word font-mono text-xs uppercase tracking-widest text-cream sm:tracking-[0.22em]">
                      {statLabel}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              stats.length > 0 && (
                <StaggerGroup className="grid grid-cols-2 gap-6 sm:grid-cols-3">
                  {stats.map(({ num, label: statLabel, icon }) => (
                    <StaggerItem key={statLabel} className="border-t border-cream/10 pt-6">
                      <span className="mb-2  font-display text-2xl font-bold text-earth md:text-3xl flex flex-nowrap gap-2 items-center">
                        <span>{num}</span>
                        <span>{icon}</span>
                      </span>
                      <span className="block wrap-break-word font-mono text-xs uppercase tracking-widest text-cream sm:tracking-[0.22em]">
                        {statLabel}
                      </span>
                    </StaggerItem>
                  ))}
                </StaggerGroup>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * `proyectos` rows pair a caption (`nombre`) with their own single `media` upload — a
 * different shape from the `{ image }`-array pattern `EditableMediaArray` covers, so this
 * stays block-local rather than generalized for one caller.
 */
const EditableProyectosCarousel: React.FC<{ path: string }> = ({ path }) => {
  const rows = useFormFields(([fields]) => fields?.[path]?.rows) ?? []
  const { addFieldRow, getDataByPath, removeFieldRow } = useForm()
  const [ListDrawer, , { closeDrawer, openDrawer }] = useListDrawer({ collectionSlugs: ['media'] })
  const [pendingRowIndex, setPendingRowIndex] = useState<null | number>(null)
  const { setValue: setPendingMedia } = useField<string>({
    path: pendingRowIndex != null ? `${path}.${pendingRowIndex}.media` : `${path}.__none`,
  })

  const handleAdd = () => {
    const rowIndex = (getDataByPath(path) as unknown[] | undefined)?.length ?? 0
    addFieldRow({ path, rowIndex, schemaPath: path })
    setPendingRowIndex(rowIndex)
    openDrawer()
  }

  return (
    <>
      <Carousel
        variant="slide"
        ariaLabel="Proyectos murales"
        className="h-full w-full"
        slides={[
          ...rows.map((row, i) => (
            <div key={row.id ?? i} className="relative h-full w-full">
              <EditableSingleMedia
                className="absolute inset-0"
                imgClassName="h-full w-full"
                objectFit="contain-blur"
                path={`${path}.${i}.media`}
              />
              <EditableText
                as="span"
                className="absolute bottom-4 left-4 right-16 z-10 font-mono text-xs uppercase tracking-widest text-cream drop-shadow-md sm:text-sm"
                path={`${path}.${i}.nombre`}
                placeholder="Nombre del proyecto…"
              />
              <button
                aria-label="Eliminar proyecto"
                className="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-cream text-bg shadow-md disabled:pointer-events-none disabled:opacity-30"
                disabled={rows.length <= 1}
                onClick={() => removeFieldRow({ path, rowIndex: i })}
                type="button"
              >
                ×
              </button>
            </div>
          )),
          <AddMediaTile key="add" onAdd={handleAdd} />,
        ]}
      />
      <ListDrawer
        onSelect={({ doc }) => {
          setPendingMedia(doc.id)
          closeDrawer()
        }}
      />
    </>
  )
}
