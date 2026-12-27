'use client'

import React, { useLayoutEffect, useRef, useState } from 'react'
import { useField } from '@payloadcms/ui'
import { Bold, Italic, Link2, Underline, Unlink } from 'lucide-react'

import { htmlElementToLexical, isLexicalEmpty, lexicalToHtml, type LexicalRoot } from './lexicalHtml'

type Props = {
  className?: string
  path: string
  placeholder?: string
}

/**
 * Inline-editable rich text bound to a Payload Lexical field, standing in for the block's
 * normal `<RichText data={...} />` render. Doesn't embed Payload's real Lexical editor —
 * that component expects a server-sanitized editor config this client-only tree has no way
 * to obtain — instead bridges a plain contentEditable to Lexical's JSON shape itself (see
 * `lexicalHtml.ts` for exactly what that does and doesn't round-trip).
 *
 * Uncontrolled like `EditableText`, for the same reason: re-rendering DOM content from
 * `value` while focused would fight the browser's own cursor/selection.
 */
export const EditableRichText: React.FC<Props> = ({ className, path, placeholder }) => {
  const { value, setValue } = useField<LexicalRoot>({ path })
  const ref = useRef<HTMLDivElement>(null)
  const [focused, setFocused] = useState(false)
  const [empty, setEmpty] = useState(() => isLexicalEmpty(value))

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (document.activeElement && el.contains(document.activeElement)) return
    const html = lexicalToHtml(value)
    if (el.innerHTML !== html) el.innerHTML = html
    setEmpty(isLexicalEmpty(value))
  }, [value])

  const commit = () => {
    const el = ref.current
    if (!el) return
    const next = htmlElementToLexical(el)
    setValue(next)
    setEmpty(isLexicalEmpty(next))
  }

  const exec = (command: string) => {
    document.execCommand(command)
    commit()
  }

  const addLink = () => {
    const url = window.prompt('URL del enlace (https://…)')
    if (!url) return
    document.execCommand('createLink', false, url)
    // execCommand only sets `href` — lexicalHtml.ts reads link fields from a
    // `data-link-fields` attribute (see its htmlElementToLexical), so tag whatever anchor(s)
    // it just created (any without that attribute yet; existing links already carry one).
    ref.current?.querySelectorAll('a:not([data-link-fields])').forEach((a) => {
      a.setAttribute('data-link-fields', JSON.stringify({ linkType: 'custom', newTab: false, url }))
    })
    commit()
  }

  return (
    <div style={{ position: 'relative' }}>
      {focused && (
        <div
          // Keeps focus (and the text selection the toolbar is meant to act on) inside the
          // contentEditable — without this, mousedown on a toolbar button blurs it first.
          onMouseDown={(e) => e.preventDefault()}
          style={{
            background: 'var(--theme-elevation-50)',
            border: '1px solid var(--theme-elevation-150)',
            borderRadius: 6,
            boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
            display: 'flex',
            gap: 2,
            left: 0,
            padding: 3,
            position: 'absolute',
            top: -38,
            zIndex: 20,
          }}
        >
          {[
            { Icon: Bold, label: 'Negrita', onClick: () => exec('bold') },
            { Icon: Italic, label: 'Cursiva', onClick: () => exec('italic') },
            { Icon: Underline, label: 'Subrayado', onClick: () => exec('underline') },
            { Icon: Link2, label: 'Agregar enlace', onClick: addLink },
            { Icon: Unlink, label: 'Quitar enlace', onClick: () => exec('unlink') },
          ].map(({ Icon, label, onClick }) => (
            <button
              aria-label={label}
              key={label}
              onClick={onClick}
              style={{
                alignItems: 'center',
                background: 'none',
                border: 'none',
                borderRadius: 4,
                color: 'var(--theme-text)',
                cursor: 'pointer',
                display: 'flex',
                height: 26,
                justifyContent: 'center',
                width: 26,
              }}
              type="button"
            >
              <Icon size={14} />
            </button>
          ))}
        </div>
      )}
      <div
        className={className}
        contentEditable
        data-empty={empty}
        data-placeholder={placeholder}
        onBlur={() => {
          setFocused(false)
          commit()
        }}
        onFocus={() => setFocused(true)}
        onInput={commit}
        ref={ref}
        suppressContentEditableWarning
      />
    </div>
  )
}
