/**
 * Minimal, lossy-by-design bridge between Payload's Lexical JSON (`defaultLexical`, see
 * `src/fields/defaultLexical.ts`) and a plain contentEditable DOM tree — used by
 * `EditableRichText` so the visual editor can edit rich text inline without embedding
 * Payload's real Lexical editor (which expects a server-sanitized editor config this
 * client-only component tree has no way to obtain).
 *
 * Scope: paragraphs, headings (h1–h4), and inline bold/italic/underline/strikethrough/code
 * formatting round-trip losslessly. Links and horizontal rules already present in content
 * are preserved structurally (re-emitted unchanged) even though there's no toolbar control
 * to create new ones — editing text elsewhere in the same field must not silently drop them.
 * Anything else Lexical could in principle contain (nested blocks, tables, relationships)
 * is out of scope for `defaultLexical`'s enabled feature set and is not handled.
 */

type LexicalTextNode = {
  detail: number
  format: number
  mode: string
  style: string
  text: string
  type: 'text'
  version: number
}

type LexicalLinkNode = {
  children: LexicalInline[]
  direction: 'ltr' | null
  fields: Record<string, unknown>
  format: ''
  indent: 0
  type: 'link'
  version: number
}

type LexicalInline = LexicalLinkNode | LexicalTextNode

type LexicalElementNode = {
  children: LexicalInline[]
  direction: 'ltr' | null
  format: ''
  indent: 0
  tag?: string
  type: 'heading' | 'horizontalrule' | 'paragraph'
  version: number
}

export type LexicalRoot = {
  root: {
    children: LexicalElementNode[]
    direction: 'ltr' | null
    format: ''
    indent: 0
    type: 'root'
    version: number
  }
}

const FORMAT_BOLD = 1
const FORMAT_ITALIC = 2
const FORMAT_STRIKETHROUGH = 4
const FORMAT_UNDERLINE = 8
const FORMAT_CODE = 16

const emptyRoot = (): LexicalRoot => ({
  root: {
    children: [{ children: [], direction: 'ltr', format: '', indent: 0, type: 'paragraph', version: 1 }],
    direction: 'ltr',
    format: '',
    indent: 0,
    type: 'root',
    version: 1,
  },
})

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function inlineNodeToHtml(node: LexicalInline): string {
  if (node.type === 'link') {
    const inner = node.children.map(inlineNodeToHtml).join('')
    const href = typeof node.fields.url === 'string' ? node.fields.url : '#'
    return `<a data-link-fields="${escapeHtml(JSON.stringify(node.fields))}" href="${escapeHtml(href)}">${inner}</a>`
  }
  let html = escapeHtml(node.text)
  if (node.format & FORMAT_CODE) html = `<code>${html}</code>`
  if (node.format & FORMAT_UNDERLINE) html = `<u>${html}</u>`
  if (node.format & FORMAT_STRIKETHROUGH) html = `<s>${html}</s>`
  if (node.format & FORMAT_ITALIC) html = `<em>${html}</em>`
  if (node.format & FORMAT_BOLD) html = `<strong>${html}</strong>`
  return html
}

/** Builds the HTML this component's contentEditable root is initialized/synced with. */
export function lexicalToHtml(value: LexicalRoot | null | undefined): string {
  const root = value?.root ?? emptyRoot().root
  if (root.children.length === 0) return '<p><br></p>'
  return root.children
    .map((node) => {
      if (node.type === 'horizontalrule') return '<hr />'
      const inner = node.children.map(inlineNodeToHtml).join('') || '<br>'
      const tag = node.type === 'heading' ? (node.tag ?? 'h2') : 'p'
      return `<${tag}>${inner}</${tag}>`
    })
    .join('')
}

function collectInline(el: ChildNode, format: number): LexicalInline[] {
  if (el.nodeType === Node.TEXT_NODE) {
    const text = el.textContent ?? ''
    if (!text) return []
    return [{ detail: 0, format, mode: 'normal', style: '', text, type: 'text', version: 1 }]
  }
  if (el.nodeType !== Node.ELEMENT_NODE) return []
  const elTag = el as HTMLElement
  const tag = elTag.tagName.toLowerCase()

  if (tag === 'a') {
    let fields: Record<string, unknown> = { linkType: 'custom', newTab: false, url: '#' }
    const raw = elTag.getAttribute('data-link-fields')
    if (raw) {
      try {
        fields = JSON.parse(raw)
      } catch {
        // malformed/edited-away attribute — fall back to a plain custom link rather than throw
      }
    }
    const children = Array.from(elTag.childNodes).flatMap((child) => collectInline(child, format))
    return [
      {
        children: children as LexicalTextNode[],
        direction: 'ltr',
        fields,
        format: '',
        indent: 0,
        type: 'link',
        version: 1,
      },
    ]
  }

  let nextFormat = format
  if (tag === 'strong' || tag === 'b') nextFormat |= FORMAT_BOLD
  if (tag === 'em' || tag === 'i') nextFormat |= FORMAT_ITALIC
  if (tag === 'u') nextFormat |= FORMAT_UNDERLINE
  if (tag === 's' || tag === 'strike') nextFormat |= FORMAT_STRIKETHROUGH
  if (tag === 'code') nextFormat |= FORMAT_CODE
  if (tag === 'br') return []

  return Array.from(elTag.childNodes).flatMap((child) => collectInline(child, nextFormat))
}

/** Reads the live contentEditable DOM back into Lexical JSON on blur/input. */
export function htmlElementToLexical(container: HTMLElement): LexicalRoot {
  const children: LexicalElementNode[] = []

  for (const child of Array.from(container.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE) {
      // Stray top-level text (e.g. mid-edit before the browser wraps it in a block element)
      // — treat as its own paragraph rather than dropping it.
      const inline = collectInline(child, 0)
      if (inline.length > 0) {
        children.push({ children: inline, direction: 'ltr', format: '', indent: 0, type: 'paragraph', version: 1 })
      }
      continue
    }
    if (child.nodeType !== Node.ELEMENT_NODE) continue
    const el = child as HTMLElement
    const tag = el.tagName.toLowerCase()

    if (tag === 'hr') {
      children.push({ children: [], direction: 'ltr', format: '', indent: 0, type: 'horizontalrule', version: 1 })
      continue
    }

    const inline = Array.from(el.childNodes).flatMap((grandchild) => collectInline(grandchild, 0))
    if (/^h[1-4]$/.test(tag)) {
      children.push({
        children: inline,
        direction: 'ltr',
        format: '',
        indent: 0,
        tag,
        type: 'heading',
        version: 1,
      })
    } else {
      children.push({ children: inline, direction: 'ltr', format: '', indent: 0, type: 'paragraph', version: 1 })
    }
  }

  if (children.length === 0) {
    return emptyRoot()
  }
  return { root: { children, direction: 'ltr', format: '', indent: 0, type: 'root', version: 1 } }
}

/** True when the value has no visible text anywhere in its tree (ignoring empty paragraphs). */
export function isLexicalEmpty(value: LexicalRoot | null | undefined): boolean {
  const root = value?.root
  if (!root || root.children.length === 0) return true
  const hasText = (node: LexicalElementNode | LexicalInline): boolean => {
    if (node.type === 'text') return node.text.trim().length > 0
    if (node.type === 'horizontalrule') return true
    return node.children.some(hasText)
  }
  return !root.children.some(hasText)
}
