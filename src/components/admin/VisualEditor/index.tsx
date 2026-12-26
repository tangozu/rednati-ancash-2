'use client'

import React, { useEffect } from 'react'
import { useFormFields } from '@payloadcms/ui'

import type { Page } from '@/payload-types'

import './tailwind-utilities.css'
import { RenderHero } from '@/heros/RenderHero'
import { SeccionesBlock } from '@/blocks/Secciones/Component'
import { InAdminPanelProvider } from '@/utilities/InAdminPanelContext'
import { cn } from '@/utilities/ui'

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
 * The Hero/Content/SEO tabs field is trickier: Payload only ever mounts the *active* tab's
 * fields (same reused DOM structure for whichever one is selected), so there's no static
 * class to hide "just Hero and Content" — the SEO tab still needs its real field form, since
 * nothing here makes SEO fields editable. The effect below watches which tab button is
 * active: while it's Hero or Content, the tab *panel* collapses (its content is what this
 * component replaces below) but the tab nav bar itself stays, stacked full-width above the
 * page render, so SEO is still one click away; selecting it reveals the normal form again.
 *
 * Proof-of-concept phase: only the `secciones` block type renders its real, in-place
 * editable component (`SeccionesBlock` branches on `useInAdminPanel()` to swap in
 * `SeccionesAdminItem`). The Hero and every other block type render read-only (live data,
 * no inline editing yet) — rolling out the same editable pattern everywhere is the planned
 * follow-up once this is verified.
 */
export const VisualEditor: React.FC = () => {
  const rows = useFormFields(([fields]) => fields?.layout?.rows) ?? []
  const hero = useFormFields(([fields]) => fields?.hero?.value) as Page['hero'] | undefined

  useEffect(() => {
    const tabsField = document.querySelector('.tabs-field')
    if (!tabsField) return

    const updateTakeover = () => {
      const activeLabel = tabsField
        .querySelector('.tabs-field__tab-button--active')
        ?.textContent?.trim()
      document.documentElement.toggleAttribute(
        'data-visual-editor-takeover',
        activeLabel === 'Hero' || activeLabel === 'Content',
      )
    }

    updateTakeover()
    // A plain click listener reads the DOM too early — React moves the `--active` class
    // to the clicked tab asynchronously, after this fires. A MutationObserver reacts to
    // the actual class change instead of guessing when React's update has landed.
    const observer = new MutationObserver(updateTakeover)
    observer.observe(tabsField, { attributes: true, attributeFilter: ['class'], subtree: true })
    return () => {
      observer.disconnect()
      document.documentElement.removeAttribute('data-visual-editor-takeover')
    }
  }, [])

  return (
    <InAdminPanelProvider>
      <style>{`
        .document-fields__sidebar-wrap { display: none !important; }

        /* Hero/Content active: collapse the tab panel (replaced below by the real page
           render) but keep the tab nav bar itself so SEO stays one click away. Stack it
           above the full-width page instead of squeezing beside it. */
        html[data-visual-editor-takeover] .collection-edit__main-wrapper { flex-direction: column !important; align-items: stretch !important; }
        html[data-visual-editor-takeover] .collection-edit__main { width: 100% !important; max-width: none !important; flex: 0 0 auto !important; }
        html[data-visual-editor-takeover] .collection-edit__main-wrapper > :last-child { width: 100% !important; max-width: none !important; }
        html[data-visual-editor-takeover] .tabs-field__content-wrap { display: none !important; }
      `}</style>
      <div>
        {hero && <RenderHero {...hero} />}
        {rows.map((row, i) => {
          const blockType = row.blockType
          const bg = i % 2 === 1 ? 'bg-bg' : 'bg-panel'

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

          return (
            <div key={row.id ?? i} className={cn('py-24 px-6 text-center text-sm opacity-60', bg)}>
              Vista previa aún no disponible en el editor visual para este bloque ({blockType})
            </div>
          )
        })}
      </div>
    </InAdminPanelProvider>
  )
}
