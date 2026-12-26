'use client'

import React, { useState } from 'react'
import { useForm, useFormFields } from '@payloadcms/ui'
import { Blocks, X } from 'lucide-react'

const BLOCK_LABELS: Record<string, string> = {
  defaultHero: 'Hero',
  manifiesto: 'Manifiesto',
  laRuta: 'La Ruta',
  routeMap: 'Mapa de ruta',
  expedicion: 'Expedición',
  lineaTrabajo: 'Línea de trabajo',
  secciones: 'Secciones',
  galeria: 'Galería',
  contacto: 'Contacto',
  book: 'Libro',
}

/**
 * Collapsible overlay that stands in for the Content tab's own field controls — the visual
 * editor hides its real field form (see `VisualEditor/index.tsx`), so without this there'd
 * be no way to add a new block or remove one (the Hero included, since it's a `defaultHero`
 * block like any other now, not a separate field/tab). Floats over the page preview as a
 * fixed-position panel (toggled by its own tab, not inline in the document flow) rather than
 * reserving a permanent full-width strip at the top, since the latter pushed the entire page
 * preview down and read as part of the page itself rather than an editing tool. The parent
 * only mounts this while the Content tab is active (see `VisualEditor/index.tsx`).
 */
export const EditorSidebar: React.FC = () => {
  const [open, setOpen] = useState(false)

  return (
    <div style={{ position: 'fixed', right: 0, top: '40%', zIndex: 30 }}>
      <button
        aria-label={open ? 'Ocultar bloques de la página' : 'Mostrar bloques de la página'}
        onClick={() => setOpen((v) => !v)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '0.75rem 0.9rem',
          borderRadius: open ? '8px 0 0 8px' : '8px 0 0 8px',
          border: '1px solid var(--theme-elevation-150)',
          borderRight: open ? 'none' : undefined,
          background: 'var(--theme-elevation-50)',
          color: 'var(--theme-text)',
          cursor: 'pointer',
          boxShadow: '-2px 0 8px rgba(0,0,0,0.15)',
          writingMode: open ? 'horizontal-tb' : 'vertical-rl',
          fontSize: 13,
          fontWeight: 600,
        }}
        type="button"
      >
        {open ? <X size={16} /> : <Blocks size={16} />}
        {!open && 'Bloques de la página'}
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            right: '100%',
            width: 320,
            maxHeight: '70vh',
            overflowY: 'auto',
            padding: '1.25rem',
            borderRadius: '8px 0 0 8px',
            border: '1px solid var(--theme-elevation-150)',
            borderRight: 'none',
            background: 'var(--theme-elevation-50)',
            boxShadow: '-2px 0 8px rgba(0,0,0,0.15)',
          }}
        >
          <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 12 }}>
            Bloques de la página
          </div>
          <BlockManager />
        </div>
      )}
    </div>
  )
}

const BlockManager: React.FC = () => {
  const rows = useFormFields(([fields]) => fields?.layout?.rows) ?? []
  const { addFieldRow, removeFieldRow } = useForm()
  const [newBlockType, setNewBlockType] = useState('')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {rows.map((row, i) => (
          <div
            key={row.id ?? i}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.5rem 0.75rem',
              borderRadius: 4,
              border: '1px solid var(--theme-elevation-150)',
              fontSize: 13,
            }}
          >
            <span>
              {i + 1}. {BLOCK_LABELS[row.blockType ?? ''] ?? row.blockType}
            </span>
            <button
              aria-label="Eliminar bloque"
              onClick={() => removeFieldRow({ path: 'layout', rowIndex: i })}
              style={{
                border: 'none',
                background: 'none',
                color: 'var(--theme-error-500)',
                cursor: 'pointer',
                fontSize: 13,
              }}
              type="button"
            >
              Eliminar
            </button>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <select
          onChange={(e) => setNewBlockType(e.target.value)}
          style={{
            flex: 1,
            padding: '0.5rem',
            borderRadius: 4,
            border: '1px solid var(--theme-elevation-150)',
            background: 'var(--theme-input-bg)',
            color: 'var(--theme-text)',
            fontSize: 13,
          }}
          value={newBlockType}
        >
          <option value="">Elegir tipo de bloque…</option>
          {Object.entries(BLOCK_LABELS).map(([slug, label]) => (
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
              path: 'layout',
              blockType: newBlockType,
              rowIndex: rows.length,
              schemaPath: 'layout',
            })
            setNewBlockType('')
          }}
          style={{
            padding: '0.5rem 0.9rem',
            borderRadius: 4,
            border: 'none',
            background: 'var(--theme-success-500)',
            color: 'white',
            cursor: newBlockType ? 'pointer' : 'not-allowed',
            fontSize: 13,
            opacity: newBlockType ? 1 : 0.5,
          }}
          type="button"
        >
          Agregar bloque
        </button>
      </div>
    </div>
  )
}
