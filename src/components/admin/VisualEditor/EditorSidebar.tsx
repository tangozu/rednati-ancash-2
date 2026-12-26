'use client'

import React, { useState } from 'react'
import { useForm, useFormFields } from '@payloadcms/ui'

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
 * Collapsible panel that stands in for the Content tab's own field controls — the visual
 * editor hides its real field form (see `VisualEditor/index.tsx`), so without this there'd
 * be no way to add a new block or remove one (the Hero included, since it's a `defaultHero`
 * block like any other now, not a separate field/tab). Renders nothing while the SEO tab is
 * active, since that tab still shows its own real form.
 */
export const EditorSidebar: React.FC<{ activeTab: string | undefined }> = ({ activeTab }) => {
  const [open, setOpen] = useState(true)

  if (activeTab !== 'Content') return null

  return (
    <div
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 20,
        background: 'var(--theme-elevation-50)',
        borderBottom: '1px solid var(--theme-elevation-150)',
      }}
    >
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          display: 'flex',
          width: '100%',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.75rem 1.5rem',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          font: 'inherit',
          color: 'var(--theme-text)',
        }}
        type="button"
      >
        <span style={{ fontWeight: 600, fontSize: 13 }}>Bloques de la página</span>
        <span>{open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <div style={{ padding: '0 1.5rem 1.25rem' }}>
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
