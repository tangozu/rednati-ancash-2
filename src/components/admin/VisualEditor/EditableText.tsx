'use client'

import React, { useLayoutEffect, useRef } from 'react'
import { useField } from '@payloadcms/ui'

type Props = {
  as?: React.ElementType
  className?: string
  path: string
  placeholder?: string
}

/**
 * Inline-editable plain text bound directly to a Payload form field path, rendered in
 * place of the static text a block's public component would show. Deliberately
 * uncontrolled: React never re-renders the DOM text content from `value` while the
 * element is focused, only syncing it in on external changes (e.g. undo, another editor
 * session) — a controlled contentEditable fights the browser's own cursor position on
 * every keystroke.
 */
export const EditableText: React.FC<Props> = ({ as: As = 'span', className, path, placeholder }) => {
  const { value, setValue } = useField<string>({ path })
  const ref = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (document.activeElement === el) return
    if (el.textContent !== (value ?? '')) el.textContent = value ?? ''
  }, [value])

  return (
    <As
      ref={ref}
      className={className}
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      onInput={(e: React.FormEvent<HTMLElement>) => setValue(e.currentTarget.textContent ?? '')}
      onBlur={(e: React.FocusEvent<HTMLElement>) => setValue(e.currentTarget.textContent ?? '')}
    />
  )
}
