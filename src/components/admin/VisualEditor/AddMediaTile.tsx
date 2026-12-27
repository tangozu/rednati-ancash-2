'use client'

import React from 'react'
import { ImagePlus } from 'lucide-react'

type Props = {
  onAdd: () => void
}

/**
 * Trailing "+" tile appended after a block's existing images in the visual editor. Just a
 * button — the picker drawer itself lives in the parent (see `SeccionesAdminItem`), because
 * adding a row changes the media count, which flips this tile out of the tree (single image
 * <-> carousel) the instant it's clicked. A drawer owned by this component would unmount
 * itself mid-pick; the parent survives that swap.
 */
export const AddMediaTile: React.FC<Props> = ({ onAdd }) => (
  <div
    className="relative flex h-full w-full items-center justify-center bg-media-placeholder"
    style={{ minHeight: 120 }}
  >
    <button
      aria-label="Agregar imagen"
      onClick={onAdd}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '0.6rem 1.1rem',
        borderRadius: '9999px',
        background: 'var(--color-cream, #794737)',
        color: 'var(--color-bg, #fff7e0)',
        border: 'none',
        cursor: 'pointer',
        fontSize: 13,
        fontWeight: 600,
      }}
      type="button"
    >
      <ImagePlus size={16} />
      Agregar imagen
    </button>
  </div>
)
