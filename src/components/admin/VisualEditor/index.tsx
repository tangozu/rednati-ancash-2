'use client'

import React, { useEffect } from 'react'
import { useFormFields } from '@payloadcms/ui'

import './tailwind-utilities.css'
import { HeroAdminPreview } from '@/heros/DefaultHero/AdminPreview'
import { SeccionesBlock } from '@/blocks/Secciones/Component'
import { ManifiestoBlock } from '@/blocks/Manifiesto/Component'
import { LaRutaBlock } from '@/blocks/LaRuta/Component'
import { ExpedicionBlock } from '@/blocks/Expedicion/Component'
import { LineaTrabajoBlock } from '@/blocks/LineaTrabajo/Component'
import { ContactoBlock } from '@/blocks/Contacto/Component'
import { GaleriaAdminPreview } from '@/blocks/Galeria/AdminPreview'
import { InAdminPanelProvider } from '@/utilities/InAdminPanelContext'
import { cn } from '@/utilities/ui'
import { EditorSidebar } from './EditorSidebar'
import { useActiveTab } from './useActiveTab'

/**
 * Replaces Payload's iframe-based Live Preview for the `Pages` collection (wired via
 * `admin.components.views.edit.livePreview` in `src/collections/Pages/index.ts`). Renders
 * the real frontend block components directly inside the Edit view's own `<Form>` — same
 * React tree, same `FormFieldsContext` as the sidebar fields — so editing here writes
 * straight into the document's live (unsaved) form state, no iframe/postMessage needed.
 *
 * Also hides the sidebar fields and expands to the full edit-view width — the whole point
 * is that this *replaces* the field-by-field form with the page itself, not sit beside it
 * as a preview panel. The document's own save/publish controls in the header are untouched.
 *
 * Payload's admin sets the page's own root `font-size` to 13px (its own UI density), but
 * every block component's Tailwind classes are `rem`-based assuming the site's real root —
 * the browser default 16px, which the site never overrides (see `globals.css`). `rem` is
 * always relative to the *root* element, not the nearest ancestor, so without a fix every
 * rem-sized thing in the preview — carousel arrow buttons, blur radius, `aspect-3/4`'s
 * mobile/desktop breakpoint math, spacing — would render ~19% smaller than it actually does
 * on the public site (13/16 ≈ 0.8125). An earlier version of this fix set `font-size: 16px`
 * on `html` itself, which also recomputed every *other* rem-sized thing on the page relative
 * to that new root — including Payload's own Title field and gutters, which pushed the title
 * input far outside the viewport. `zoom` on just `.visual-editor-blocks` below gets the same
 * visual result (rem still resolves against the real 13px root, then the whole subtree is
 * scaled as a final rendering step) without touching anything outside this component's own
 * markup.
 *
 * The Hero used to be its own tab (a separate `hero` field); it's a regular `defaultHero`
 * block in `layout` now, so there's no special-casing for it here beyond which component
 * renders it — same as any other block type.
 *
 * The Content/SEO tabs field is trickier: Payload only ever mounts the *active* tab's
 * fields (same reused DOM structure for whichever one is selected), so there's no static
 * class to hide "just Content" — the SEO tab still needs its real field form, since nothing
 * here makes SEO fields editable. While Content is active, the tab *panel* collapses (its
 * content is what this component replaces below) but the tab nav bar itself stays, stacked
 * full-width above the page render, so SEO is still one click away; selecting it reveals
 * the normal form again.
 *
 * Replacing the real Content field form also removes the blocks field's own add/remove row
 * controls — `EditorSidebar` stands in for those while the Content tab is active.
 *
 * Every block type except `routeMap` and `book` has inline editing now, each branching on
 * `useInAdminPanel()` the same way `SeccionesBlock` originally did. `routeMap` is a GPS/map
 * widget fed by a server-side query (select/filterOptions/checkbox-gated data, not a display
 * gallery), and `book` nests its own pages-of-blocks structure (managed from the sidebar —
 * see `PaginasManager` — but not rendered inline in the canvas); both still fall through to
 * the placeholder below.
 */
export const VisualEditor: React.FC = () => {
  const rows = useFormFields(([fields]) => fields?.layout?.rows) ?? []
  const activeTab = useActiveTab()

  useEffect(() => {
    document.documentElement.toggleAttribute('data-visual-editor-takeover', activeTab === 'Content')
    return () => {
      document.documentElement.removeAttribute('data-visual-editor-takeover')
    }
  }, [activeTab])

  return (
    <InAdminPanelProvider>
      <style>{`
        .document-fields__sidebar-wrap { display: none !important; }

        .visual-editor-blocks { zoom: calc(16 / 13); }

        /* Content active: collapse the tab panel (replaced below by the real page render)
           but keep the tab nav bar itself so SEO stays one click away. Stack it above the
           full-width page instead of squeezing beside it. */
        html[data-visual-editor-takeover] .collection-edit__main-wrapper { flex-direction: column !important; align-items: stretch !important; }
        html[data-visual-editor-takeover] .collection-edit__main { width: 100% !important; max-width: none !important; flex: 0 0 auto !important; }
        html[data-visual-editor-takeover] .collection-edit__main-wrapper > :last-child { width: 100% !important; max-width: none !important; }
        html[data-visual-editor-takeover] .tabs-field__content-wrap { display: none !important; }

        /* EditableText sets data-placeholder but nothing rendered it — empty editable fields
           looked identical to "this block has no text here", not "click to add text". Also
           matches ":has(> br:only-child)" — deleting all text from a contentEditable leaves a
           stray <br> behind (a browser quirk), which ":empty" alone doesn't match, and
           EditableText's sync effect skips clearing it since textContent is already "" either
           way (see EditableText.tsx). */
        html[data-visual-editor-takeover] [data-placeholder]:empty,
        html[data-visual-editor-takeover] [data-placeholder]:has(> br:only-child) {
          display: inline-block;
          min-width: 2em;
          outline: 1px dashed color-mix(in srgb, var(--color-cream, #794737) 50%, transparent);
          outline-offset: 4px;
          border-radius: 2px;
        }
        html[data-visual-editor-takeover] [data-placeholder]:empty::before,
        html[data-visual-editor-takeover] [data-placeholder]:has(> br:only-child)::before {
          content: attr(data-placeholder);
          opacity: 0.5;
          pointer-events: none;
        }

        /* EditableRichText computes emptiness in JS (its contentEditable holds a <p><br></p>,
           not a bare <br>, so the :empty/:has rule above doesn't match it) and toggles this
           attribute itself rather than relying on a CSS structural selector. */
        html[data-visual-editor-takeover] [data-placeholder][data-empty='true'] {
          display: block;
          min-height: 1.4em;
          outline: 1px dashed color-mix(in srgb, var(--color-cream, #794737) 50%, transparent);
          outline-offset: 4px;
          border-radius: 2px;
        }
        html[data-visual-editor-takeover] [data-placeholder][data-empty='true']::before {
          content: attr(data-placeholder);
          opacity: 0.5;
          pointer-events: none;
        }
      `}</style>
      {/* Only renders while Content is active — otherwise this sits beside the SEO tab's own
          form like an unwanted live-preview pane, since this component is unconditionally
          mounted (it's wired as the edit view's `livePreview.Component`, not tab-scoped). */}
      {activeTab === 'Content' && (
        <>
          <EditorSidebar />
          <div className="visual-editor-blocks">
            {rows.map((row, i) => {
              const blockType = row.blockType
              const bg = i % 2 === 1 ? 'bg-bg' : 'bg-panel'

              if (blockType === 'defaultHero') {
                return <HeroAdminPreview key={row.id ?? i} fieldPath={`layout.${i}`} />
              }

              if (blockType === 'secciones') {
                return (
                  <SeccionesBlock
                    key={row.id ?? i}
                    blockType="secciones"
                    fieldPath={`layout.${i}`}
                    items={[]}
                    className={cn('py-24', bg)}
                  />
                )
              }

              // Every editing branch below reads its real values live via useField/
              // useFormFields bound to fieldPath, ignoring whatever's passed as props — these
              // are cast to a minimal shape rather than satisfying each component's full
              // (often `required: true`) field types, which the editing path never reads.
              const fieldPath = `layout.${i}`
              type AdminOnlyProps = { className?: string; fieldPath?: string }

              if (blockType === 'manifiesto') {
                const Block = ManifiestoBlock as unknown as React.FC<AdminOnlyProps>
                return <Block key={row.id ?? i} fieldPath={fieldPath} className={cn('py-24', bg)} />
              }
              if (blockType === 'laRuta') {
                const Block = LaRutaBlock as unknown as React.FC<AdminOnlyProps>
                return <Block key={row.id ?? i} fieldPath={fieldPath} className={cn('py-24', bg)} />
              }
              if (blockType === 'expedicion') {
                const Block = ExpedicionBlock as unknown as React.FC<AdminOnlyProps>
                return <Block key={row.id ?? i} fieldPath={fieldPath} className={cn('py-24', bg)} />
              }
              if (blockType === 'lineaTrabajo') {
                const Block = LineaTrabajoBlock as unknown as React.FC<AdminOnlyProps>
                return <Block key={row.id ?? i} fieldPath={fieldPath} className={cn('py-24', bg)} />
              }
              if (blockType === 'contacto') {
                const Block = ContactoBlock as unknown as React.FC<AdminOnlyProps>
                return <Block key={row.id ?? i} fieldPath={fieldPath} className={cn('py-24', bg)} />
              }
              if (blockType === 'galeria') {
                const Block = GaleriaAdminPreview as unknown as React.FC<AdminOnlyProps>
                return <Block key={row.id ?? i} fieldPath={fieldPath} className={cn('py-24', bg)} />
              }

              return (
                <div
                  key={row.id ?? i}
                  className={cn('py-24 px-6 text-center text-sm opacity-60', bg)}
                >
                  Vista previa aún no disponible en el editor visual para este bloque ({blockType})
                </div>
              )
            })}
          </div>
        </>
      )}
    </InAdminPanelProvider>
  )
}
