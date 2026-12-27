'use client'

import React, { useState } from 'react'
import { useField, useForm, useFormFields } from '@payloadcms/ui'
import {
  DndContext,
  type DragEndEvent,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ChevronDown, ChevronRight, GripVertical, Trash2 } from 'lucide-react'

import { BlockList } from './BlockList'

type Row = { id?: string }

/**
 * Book blocks nest a `paginas` array (plain, not `blocks`), each page itself holding its own
 * `contenido` blocks array (see `src/blocks/Book/config.ts`) — a level of nesting the
 * top-level `BlockList` can't reach. Mirrors its add/remove/reorder pattern but for a plain
 * array (pages have a `label` and a nested block list, not a `blockType`), with each page
 * expandable to manage its own `contenido`.
 */
export const PaginasManager: React.FC<{ nestedOptions: Record<string, string>; path: string }> = ({
  nestedOptions,
  path,
}) => {
  const rows = (useFormFields(([fields]) => fields?.[path]?.rows) ?? []) as Row[]
  const { addFieldRow, moveFieldRow } = useForm()
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }))

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const moveFromIndex = rows.findIndex((r, i) => (r.id ?? i) === active.id)
    const moveToIndex = rows.findIndex((r, i) => (r.id ?? i) === over.id)
    if (moveFromIndex === -1 || moveToIndex === -1) return
    moveFieldRow({ moveFromIndex, moveToIndex, path })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ fontSize: 12, fontWeight: 600, opacity: 0.7 }}>Páginas del libro</div>
      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd} sensors={sensors}>
        <SortableContext
          items={rows.map((r, i) => r.id ?? i)}
          strategy={verticalListSortingStrategy}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {rows.map((row, i) => (
              <PaginaRow
                key={row.id ?? i}
                id={row.id ?? i}
                index={i}
                labelPath={`${path}.${i}.label`}
                nestedOptions={nestedOptions}
                paginaPath={`${path}.${i}`}
                parentPath={path}
                rowsLength={rows.length}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      <button
        onClick={() =>
          addFieldRow({ path, rowIndex: rows.length, schemaPath: path })
        }
        style={{
          background: 'var(--theme-success-500)',
          border: 'none',
          borderRadius: 6,
          color: 'white',
          cursor: 'pointer',
          fontSize: 13,
          fontWeight: 600,
          padding: '0.45rem 0.8rem',
        }}
        type="button"
      >
        Agregar página
      </button>
    </div>
  )
}

const PaginaRow: React.FC<{
  id: string | number
  index: number
  labelPath: string
  nestedOptions: Record<string, string>
  paginaPath: string
  parentPath: string
  rowsLength: number
}> = ({ id, index, labelPath, nestedOptions, paginaPath, parentPath, rowsLength }) => {
  const [expanded, setExpanded] = useState(false)
  const { value: label, setValue: setLabel } = useField<string>({ path: labelPath })
  const { removeFieldRow } = useForm()
  const { attributes, isDragging, listeners, setNodeRef, transform, transition } = useSortable({
    id,
  })

  return (
    <div
      ref={setNodeRef}
      style={{
        background: 'var(--theme-input-bg)',
        borderRadius: 6,
        border: '1px solid var(--theme-elevation-150)',
        opacity: isDragging ? 0.5 : 1,
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 1 : undefined,
      }}
    >
      <div
        style={{
          alignItems: 'center',
          display: 'flex',
          fontSize: 13,
          gap: 6,
          padding: '0.4rem 0.5rem',
        }}
      >
        <button
          aria-label="Reordenar página"
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--theme-elevation-400)',
            cursor: 'grab',
            display: 'flex',
            padding: 2,
            touchAction: 'none',
          }}
          type="button"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={14} />
        </button>
        <button
          aria-label={expanded ? 'Contraer página' : 'Expandir página'}
          onClick={() => setExpanded((v) => !v)}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--theme-text)',
            cursor: 'pointer',
            display: 'flex',
            padding: 2,
          }}
          type="button"
        >
          {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>
        <input
          onChange={(e) => setLabel(e.target.value)}
          placeholder={`Página ${index + 1}`}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--theme-text)',
            flex: '1 1 0%',
            fontSize: 13,
            minWidth: 0,
            outline: 'none',
          }}
          value={label ?? ''}
        />
        <button
          aria-label="Eliminar página"
          disabled={rowsLength <= 1}
          onClick={() => removeFieldRow({ path: parentPath, rowIndex: index })}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--theme-error-500)',
            cursor: rowsLength <= 1 ? 'not-allowed' : 'pointer',
            display: 'flex',
            opacity: rowsLength <= 1 ? 0.4 : 1,
            padding: 2,
          }}
          type="button"
        >
          <Trash2 size={14} />
        </button>
      </div>
      {expanded && (
        <div
          style={{
            borderTop: '1px solid var(--theme-elevation-150)',
            padding: '0.6rem 0.6rem 0.6rem 1.5rem',
          }}
        >
          <BlockList options={nestedOptions} path={`${paginaPath}.contenido`} />
        </div>
      )}
    </div>
  )
}
