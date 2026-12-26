'use client'

import React, { useState } from 'react'
import { useForm, useFormFields } from '@payloadcms/ui'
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
import { GripVertical, Trash2 } from 'lucide-react'

type Row = { blockType?: string; id?: string }

type Props = {
  options: Record<string, string>
  path: string
  /** Renders nested content under a row (e.g. a block type with its own sub-blocks). */
  renderExpanded?: (row: Row, index: number) => React.ReactNode
}

/**
 * Generic add/remove/reorder manager for any `blocks`-type field path — used for the
 * top-level `layout` field and, nested, for Book pages' own `contenido` blocks (see
 * `EditorSidebar`). Drag reordering goes through Payload's own `moveFieldRow`, the same
 * action its native (hidden, in this editor) blocks-field UI would dispatch.
 */
export const BlockList: React.FC<Props> = ({ options, path, renderExpanded }) => {
  const rows = (useFormFields(([fields]) => fields?.[path]?.rows) ?? []) as Row[]
  const { addFieldRow, moveFieldRow, removeFieldRow } = useForm()
  const [newBlockType, setNewBlockType] = useState('')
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <DndContext
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        sensors={sensors}
      >
        <SortableContext
          items={rows.map((r, i) => r.id ?? i)}
          strategy={verticalListSortingStrategy}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {rows.map((row, i) => (
              <BlockRow
                key={row.id ?? i}
                id={row.id ?? i}
                index={i}
                label={options[row.blockType ?? ''] ?? row.blockType ?? '?'}
                onRemove={() => removeFieldRow({ path, rowIndex: i })}
              >
                {renderExpanded?.(row, i)}
              </BlockRow>
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <select
          onChange={(e) => setNewBlockType(e.target.value)}
          style={{
            flex: '1 1 0%',
            minWidth: 0,
            padding: '0.5rem',
            borderRadius: 6,
            border: '1px solid var(--theme-elevation-150)',
            background: 'var(--theme-input-bg)',
            color: 'var(--theme-text)',
            fontSize: 13,
          }}
          value={newBlockType}
        >
          <option value="">Elegir tipo de bloque…</option>
          {Object.entries(options).map(([slug, label]) => (
            <option key={slug} value={slug}>
              {label}
            </option>
          ))}
        </select>
        <button
          disabled={!newBlockType}
          onClick={() => {
            if (!newBlockType) return
            // schemaPath is required by the type but unused by the ADD_ROW reducer itself.
            addFieldRow({
              path,
              blockType: newBlockType,
              rowIndex: rows.length,
              schemaPath: path,
            })
            setNewBlockType('')
          }}
          style={{
            padding: '0.5rem 0.9rem',
            borderRadius: 6,
            border: 'none',
            background: 'var(--theme-success-500)',
            color: 'white',
            cursor: newBlockType ? 'pointer' : 'not-allowed',
            fontSize: 13,
            fontWeight: 600,
            opacity: newBlockType ? 1 : 0.5,
            whiteSpace: 'nowrap',
          }}
          type="button"
        >
          Agregar
        </button>
      </div>
    </div>
  )
}

const BlockRow: React.FC<{
  children?: React.ReactNode
  id: string | number
  index: number
  label: string
  onRemove: () => void
}> = ({ children, id, index, label, onRemove }) => {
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
          padding: '0.45rem 0.6rem',
        }}
      >
        <button
          aria-label="Reordenar"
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
        <span
          style={{
            flex: '1 1 0%',
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {index + 1}. {label}
        </span>
        <button
          aria-label="Eliminar bloque"
          onClick={onRemove}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--theme-error-500)',
            cursor: 'pointer',
            display: 'flex',
            padding: 2,
          }}
          type="button"
        >
          <Trash2 size={14} />
        </button>
      </div>
      {children && (
        <div
          style={{
            borderTop: '1px solid var(--theme-elevation-150)',
            padding: '0.6rem 0.6rem 0.6rem 1.5rem',
          }}
        >
          {children}
        </div>
      )}
    </div>
  )
}
