'use client'

import React, { useEffect, useState } from 'react'
import { useField, useForm, useFormFields, useListDrawer } from '@payloadcms/ui'
import { Plus } from 'lucide-react'

import { Media } from '@/components/Media'
import { Carousel } from '@/components/Carousel'
import { ClipReveal } from '@/components/Reveal'
import { cn } from '@/utilities/ui'
import { EditableText } from '@/components/admin/VisualEditor/EditableText'
import { EditableImage } from '@/components/admin/VisualEditor/EditableImage'
import { AddMediaTile } from '@/components/admin/VisualEditor/AddMediaTile'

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
  const imagePosition = useFormFields(([fields]) => fields?.[`${itemPath}.imagePosition`]?.value as string | undefined)
  const imageOnRight = imagePosition !== 'left'
  const mediaPath = `${itemPath}.media`
  const mediaRows = useFormFields(([fields]) => fields?.[mediaPath]?.rows) ?? []
  const { value: contentV2 } = useField<unknown>({ path: `${itemPath}.contentV2` })

  const { addFieldRow, getDataByPath } = useForm()
  const [ListDrawer, , { closeDrawer, openDrawer }] = useListDrawer({ collectionSlugs: ['media'] })
  const [pendingRowIndex, setPendingRowIndex] = useState<null | number>(null)
  const { setValue: setPendingImage } = useField<string>({
    path: pendingRowIndex != null ? `${mediaPath}.${pendingRowIndex}.image` : `${mediaPath}.__none`,
  })

  const handleAddMedia = () => {
    const rowIndex = (getDataByPath(mediaPath) as unknown[] | undefined)?.length ?? 0
    addFieldRow({ path: mediaPath, rowIndex, schemaPath: mediaPath })
    setPendingRowIndex(rowIndex)
    openDrawer()
  }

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
          {mediaRows.length === 0 && <AddMediaTile onAdd={handleAddMedia} />}

          {mediaRows.length === 1 && (
            <>
              <EditableImage path={`${mediaPath}.0.image`}>
                <MediaRowPreview rowPath={`${mediaPath}.0`} />
              </EditableImage>
              <button
                aria-label="Agregar otra imagen"
                className="absolute bottom-3 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-cream text-bg shadow-md transition-transform hover:scale-105"
                onClick={handleAddMedia}
                type="button"
              >
                <Plus size={18} />
              </button>
            </>
          )}

          {mediaRows.length > 1 && (
            <Carousel
              variant="slide"
              ariaLabel="Imágenes de la sección"
              className="h-full w-full"
              slides={[
                ...mediaRows.map((row, i) => (
                  <EditableImage key={row.id ?? i} path={`${mediaPath}.${i}.image`}>
                    <MediaRowPreview rowPath={`${mediaPath}.${i}`} />
                  </EditableImage>
                )),
                <AddMediaTile key="add" onAdd={handleAddMedia} />,
              ]}
            />
          )}

          <ListDrawer
            onSelect={({ doc }) => {
              setPendingImage(doc.id)
              closeDrawer()
            }}
          />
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

          {/* contentV2 rich text: read-only in this pass, inline editing is a fast-follow */}
          {contentV2 != null && (
            <div className="font-body text-base leading-relaxed text-cream md:text-lg text-justify opacity-80">
              (Texto enriquecido — edítalo desde el panel lateral por ahora)
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

type MediaDoc = { id: string } & Record<string, unknown>

const MediaRowPreview: React.FC<{ rowPath: string }> = ({ rowPath }) => {
  const { value: image } = useField<MediaDoc | string | undefined>({ path: `${rowPath}.image` })
  const [fetchedDoc, setFetchedDoc] = useState<MediaDoc | null>(null)

  // Right after picking a doc in the drawer, the form only holds its bare id — Payload's
  // own getFormState round-trip would eventually populate it, but that's debounced, so
  // fetch it directly here instead of leaving the preview blank in the meantime.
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
  return <Media fill objectFit="contain-blur" resource={resolved as never} />
}
