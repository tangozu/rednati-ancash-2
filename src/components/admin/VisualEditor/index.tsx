'use client'

import React, { useEffect } from 'react'
import { useFormFields } from '@payloadcms/ui'

import './tailwind-utilities.css'
import { InAdminPanelProvider } from '@/utilities/InAdminPanelContext'
import { AdminBlockRenderer } from './AdminBlockRenderer'
import { EditorSidebar } from './EditorSidebar'
import { SiteChrome } from './SiteChrome'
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
 * Every block type except `routeMap` has inline editing now, each branching on
 * `useInAdminPanel()` the same way `SeccionesBlock` originally did — `routeMap` is a GPS/map
 * widget fed by a server-side query (select/filterOptions/checkbox-gated data, not a display
 * gallery) and falls through to the placeholder below. `book` renders its real page-tab UI
 * (`BookAdminPreview`), with its nested `contenido` blocks reusing this same per-block-type
 * switch (`AdminBlockRenderer`) — adding pages/blocks to a book still goes through the
 * sidebar's `PaginasManager`, since that's the only place with room for add/remove/reorder
 * controls, but the content itself is live and editable here.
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

        /* The real Header is position: fixed (it's meant to float over the page as you
           scroll) — left alone here it'd pin to the admin viewport and cover Payload's own
           toolbar instead of sitting at the top of the preview like it does on the real site.
           relative, not static: the mobile nav's dropdown panel is position: absolute with
           z-index: 50 — that only wins against content painted after it (the Hero's carousel,
           etc.) if the header itself is a positioned element forming its own stacking
           context; static can't carry a z-index at all, so the dropdown fell back to painting
           in plain DOM order and ended up underneath. */
        .visual-editor-blocks header { position: relative !important; z-index: 50; }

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
            <SiteChrome slot="header" />
            {rows.map((row, i) => (
              <AdminBlockRenderer
                key={row.id ?? i}
                bg={i % 2 === 1 ? 'bg-bg' : 'bg-panel'}
                blockType={row.blockType}
                fieldPath={`layout.${i}`}
              />
            ))}
            <SiteChrome slot="footer" />
          </div>
        </>
      )}
    </InAdminPanelProvider>
  )
}
