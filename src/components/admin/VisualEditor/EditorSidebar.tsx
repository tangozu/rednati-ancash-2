'use client'

import React, { useState } from 'react'
import { Blocks, X } from 'lucide-react'

import { BlockList } from './BlockList'
import { PaginasManager } from './PaginasManager'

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

// Book can't nest itself (see src/blocks/blockList.ts) — its pages pick from every other
// ordinary content block, not the Hero either (a page of a book isn't the top of the site).
const NESTED_BLOCK_LABELS: Record<string, string> = Object.fromEntries(
  Object.entries(BLOCK_LABELS).filter(([slug]) => slug !== 'book' && slug !== 'defaultHero'),
)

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
    // `top: '40%'` alone is fine for the collapsed tab, but the open panel needs its BOTTOM
    // bounded too — with only a top offset, its own `maxHeight` measures from that offset,
    // not from the viewport, so a tall panel (long block lists, expanded Book pages) can
    // extend past the bottom of the screen with no way to scroll it back into view. Bounding
    // both top and bottom on this wrapper while open gives it a real, viewport-relative
    // height the panel's internal flex/scroll can actually fill.
    <div
      style={{
        bottom: open ? '5vh' : 'auto',
        position: 'fixed',
        right: 0,
        top: open ? '5vh' : '40%',
        zIndex: 30,
      }}
    >
      {!open && (
        <button
          aria-label="Mostrar bloques de la página"
          onClick={() => setOpen(true)}
          style={{
            alignItems: 'center',
            background: 'var(--theme-elevation-50)',
            border: '1px solid var(--theme-elevation-150)',
            borderRadius: '8px 0 0 8px',
            boxShadow: '-2px 0 8px rgba(0,0,0,0.15)',
            color: 'var(--theme-text)',
            cursor: 'pointer',
            display: 'flex',
            fontSize: 13,
            fontWeight: 600,
            gap: 8,
            padding: '0.75rem 0.9rem',
            writingMode: 'vertical-rl',
          }}
          type="button"
        >
          <Blocks size={16} style={{ writingMode: 'horizontal-tb' }} />
          Bloques de la página
        </button>
      )}

      {open && (
        <div
          style={{
            background: 'var(--theme-elevation-50)',
            border: '1px solid var(--theme-elevation-150)',
            borderRadius: 10,
            boxShadow: '-4px 0 16px rgba(0,0,0,0.2)',
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            overflow: 'hidden',
            width: 340,
          }}
        >
          <div
            style={{
              alignItems: 'center',
              borderBottom: '1px solid var(--theme-elevation-150)',
              display: 'flex',
              flex: '0 0 auto',
              justifyContent: 'space-between',
              padding: '0.9rem 1rem',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600 }}>
              <Blocks size={16} />
              Bloques de la página
            </span>
            <button
              aria-label="Cerrar"
              onClick={() => setOpen(false)}
              style={{
                alignItems: 'center',
                background: 'var(--theme-elevation-100)',
                border: 'none',
                borderRadius: 6,
                color: 'var(--theme-text)',
                cursor: 'pointer',
                display: 'flex',
                height: 26,
                justifyContent: 'center',
                width: 26,
              }}
              type="button"
            >
              <X size={14} />
            </button>
          </div>

          {/* flex:1 + minHeight:0 is load-bearing — without it a flex column's child won't
              shrink below its content size, so this would grow past the panel's maxHeight
              and get clipped by its overflow:hidden instead of scrolling internally, putting
              the "Agregar bloque" button (at the end of the list) out of reach. */}
          <div
            style={{
              flex: '1 1 auto',
              minHeight: 0,
              overflowX: 'hidden',
              overflowY: 'auto',
              padding: '1rem',
            }}
          >
            <BlockList
              options={BLOCK_LABELS}
              path="layout"
              renderExpanded={(row, i) =>
                row.blockType === 'book' ? (
                  <PaginasManager nestedOptions={NESTED_BLOCK_LABELS} path={`layout.${i}.paginas`} />
                ) : undefined
              }
            />
          </div>
        </div>
      )}
    </div>
  )
}
