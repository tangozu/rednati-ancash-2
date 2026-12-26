'use client'

import React from 'react'
import { useField, useListDrawer } from '@payloadcms/ui'
import { ImagePlus } from 'lucide-react'

type Props = {
  children: React.ReactNode
  className?: string
  path: string
}

/**
 * Wraps a block's real rendered image (e.g. `<Media .../>`) with a hover overlay in the
 * visual editor. Reuses Payload's own media-picker drawer (the same one the default
 * upload field opens) rather than building a custom picker — selecting a doc writes its
 * id straight to the given field path.
 */
export const EditableImage: React.FC<Props> = ({ children, className, path }) => {
  const { setValue } = useField<string>({ path })
  const [ListDrawer, , { closeDrawer, openDrawer }] = useListDrawer({ collectionSlugs: ['media'] })

  return (
    <div className={className} style={{ position: 'relative', height: '100%', width: '100%' }}>
      {children}
      <button
        aria-label="Cambiar imagen"
        onClick={openDrawer}
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(0,0,0,0)',
          border: 'none',
          cursor: 'pointer',
          opacity: 0,
          transition: 'opacity 0.15s, background 0.15s',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.opacity = '1'
          e.currentTarget.style.background = 'rgba(40,24,16,0.45)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.opacity = '0'
          e.currentTarget.style.background = 'rgba(0,0,0,0)'
        }}
        type="button"
      >
        <span
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '0.6rem 1rem',
            borderRadius: '9999px',
            background: 'var(--color-cream, #794737)',
            color: 'var(--color-bg, #fff7e0)',
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          <ImagePlus size={16} />
          Cambiar imagen
        </span>
      </button>
      <ListDrawer
        onSelect={({ doc }) => {
          setValue(doc.id)
          closeDrawer()
        }}
      />
    </div>
  )
}
