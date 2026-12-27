'use client'

import React, { useState } from 'react'
import { useField, useForm, useFormFields, useListDrawer } from '@payloadcms/ui'
import { Plus } from 'lucide-react'

import { Carousel } from '@/components/Carousel'

import { AddMediaTile } from './AddMediaTile'
import { EditableImage } from './EditableImage'
import { MediaRowPreview } from './MediaRowPreview'

/**
 * Add/replace/remove editing for an array-of-`{ image }` field — the shape LaRuta, Expedicion,
 * and LineaTrabajo all use for their media (same `{ image: upload }` row as Secciones'
 * `media` array, see `Secciones/AdminItem.tsx`, generalized here instead of copied a third
 * time). Renders only the media surface itself (tile / single image / carousel); the caller
 * supplies the aspect-ratio/sizing wrapper (often `ClipReveal`, see Secciones for why that
 * specific wrapper matters) since that varies block to block.
 */
export const EditableMediaArray: React.FC<{ ariaLabel: string; path: string }> = ({
  ariaLabel,
  path,
}) => {
  const rows = useFormFields(([fields]) => fields?.[path]?.rows) ?? []
  const { addFieldRow, getDataByPath } = useForm()
  const [ListDrawer, , { closeDrawer, openDrawer }] = useListDrawer({ collectionSlugs: ['media'] })
  const [pendingRowIndex, setPendingRowIndex] = useState<null | number>(null)
  const { setValue: setPendingImage } = useField<string>({
    path: pendingRowIndex != null ? `${path}.${pendingRowIndex}.image` : `${path}.__none`,
  })

  const handleAddMedia = () => {
    const rowIndex = (getDataByPath(path) as unknown[] | undefined)?.length ?? 0
    addFieldRow({ path, rowIndex, schemaPath: path })
    setPendingRowIndex(rowIndex)
    openDrawer()
  }

  return (
    <>
      {rows.length === 0 && <AddMediaTile onAdd={handleAddMedia} />}

      {rows.length === 1 && (
        <>
          <EditableImage path={`${path}.0.image`}>
            <MediaRowPreview rowPath={`${path}.0`} />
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

      {rows.length > 1 && (
        <Carousel
          variant="slide"
          ariaLabel={ariaLabel}
          className="h-full w-full"
          slides={[
            ...rows.map((row, i) => (
              <EditableImage key={row.id ?? i} path={`${path}.${i}.image`}>
                <MediaRowPreview rowPath={`${path}.${i}`} />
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
    </>
  )
}
