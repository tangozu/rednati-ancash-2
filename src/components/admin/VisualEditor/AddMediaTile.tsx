'use client'

import React from 'react'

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
        justifyContent: 'center',
        height: 48,
        width: 48,
        borderRadius: '9999px',
        background: 'white',
        border: 'none',
        cursor: 'pointer',
        fontSize: 24,
      }}
      type="button"
    >
      +
    </button>
  </div>
)
