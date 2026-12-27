'use client'

import React, { useState } from 'react'
import { useField, useForm, useFormFields, useListDrawer } from '@payloadcms/ui'
import { Trash2 } from 'lucide-react'

import { Carousel } from '@/components/Carousel'
import { AddMediaTile } from '@/components/admin/VisualEditor/AddMediaTile'
import { EditableImage } from '@/components/admin/VisualEditor/EditableImage'
import { MediaRowPreview } from '@/components/admin/VisualEditor/MediaRowPreview'

/**
 * Inline editing for the Hero's `imagenesDeFondo` background carousel — previously rendered
 * read-only even in the visual editor (unlike every other block's images), since the Hero's
 * full-bleed `absolute inset-0` background treatment (`object-cover`, autoplay, no arrows)
 * doesn't match `EditableMediaArray`'s card-style `contain-blur` carousel, so this stays
 * Hero-specific rather than reusing that component.
 */
export const EditableHeroCarousel: React.FC<{ path: string }> = ({ path }) => {
  const rows = useFormFields(([fields]) => fields?.[path]?.rows) ?? []
  const { addFieldRow, getDataByPath, removeFieldRow } = useForm()
  const [ListDrawer, , { closeDrawer, openDrawer }] = useListDrawer({ collectionSlugs: ['media'] })
  const [pendingRowIndex, setPendingRowIndex] = useState<null | number>(null)
  const { setValue: setPendingImage } = useField<string>({
    path: pendingRowIndex != null ? `${path}.${pendingRowIndex}.image` : `${path}.__none`,
  })

  const handleAdd = () => {
    const rowIndex = (getDataByPath(path) as unknown[] | undefined)?.length ?? 0
    addFieldRow({ path, rowIndex, schemaPath: path })
    setPendingRowIndex(rowIndex)
    openDrawer()
  }

  if (rows.length === 0) {
    return (
      <div className="absolute inset-0">
        <AddMediaTile onAdd={handleAdd} />
        <ListDrawer
          onSelect={({ doc }) => {
            setPendingImage(doc.id)
            closeDrawer()
          }}
        />
      </div>
    )
  }

  return (
    <>
      <Carousel
        variant="slide"
        showArrows
        ariaLabel="Imágenes destacadas"
        className="absolute inset-0"
        slides={[
          ...rows.map((row, i) => (
            <div key={row.id ?? i} className="relative h-full w-full">
              <EditableImage path={`${path}.${i}.image`}>
                <MediaRowPreview imgClassName="h-full w-full object-cover" objectFit="cover" rowPath={`${path}.${i}`} />
              </EditableImage>
              <button
                aria-label="Eliminar imagen"
                className="absolute top-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-cream text-bg shadow-md"
                onClick={() => removeFieldRow({ path, rowIndex: i })}
                type="button"
              >
                <Trash2 size={16} />
              </button>
            </div>
          )),
          <AddMediaTile key="add" onAdd={handleAdd} />,
        ]}
      />
      <ListDrawer
        onSelect={({ doc }) => {
          setPendingImage(doc.id)
          closeDrawer()
        }}
      />
    </>
  )
}
