'use client'

import React from 'react'
import { useFormFields } from '@payloadcms/ui'

import { cn } from '@/utilities/ui'
import { Reveal } from '@/components/Reveal'
import { EditableText } from '@/components/admin/VisualEditor/EditableText'
import { AdminBlockRenderer } from '@/components/admin/VisualEditor/AdminBlockRenderer'
import { BookClient, type BookPage } from './BookClient'

type Row = { blockType?: string; id?: string }

/**
 * Inline-editable rendering of a Book block — pages are managed from the sidebar
 * (`PaginasManager`, since Book nests its own `paginas` array there's nowhere else to
 * add/remove/reorder them or their `contenido` blocks), but the actual page content now
 * renders here using the same tab UI (`BookClient`) the public site shows, instead of the
 * placeholder every not-yet-wired block type gets. Each page's `contenido` blocks reuse
 * `AdminBlockRenderer` — the same per-block-type switch the top-level canvas uses — so a
 * block only needs its admin treatment wired up once to work both as a page section and
 * nested inside a Book page.
 */
export const BookAdminPreview: React.FC<{ className?: string; fieldPath: string }> = ({
  className,
  fieldPath,
}) => {
  const paginasPath = `${fieldPath}.paginas`
  const paginaRows = (useFormFields(([fields]) => fields?.[paginasPath]?.rows) ?? []) as Row[]

  const contenidoRowsByPagina = useFormFields(([fields]) =>
    paginaRows.map((_, i) => (fields?.[`${paginasPath}.${i}.contenido`]?.rows ?? []) as Row[]),
  )

  const pages: BookPage[] = paginaRows.map((row, i) => {
    const paginaPath = `${paginasPath}.${i}`
    const contenidoRows = contenidoRowsByPagina[i] ?? []
    return {
      label: '', // overwritten below in EditableBookClient with the live field value
      labelPath: `${paginaPath}.label`,
      anchorIds: [],
      content: (
        <div className="flex flex-col gap-8">
          {contenidoRows.map((contenidoRow, j) => (
            <AdminBlockRenderer
              key={contenidoRow.id ?? j}
              bg="bg-transparent"
              blockType={contenidoRow.blockType}
              fieldPath={`${paginaPath}.contenido.${j}`}
            />
          ))}
        </div>
      ),
    }
  })

  return (
    <section className={cn(className)}>
      <div className="mx-auto container">
        <Reveal className="mb-14">
          <EditableText
            as="span"
            className="font-bold counter-item wrap-break-word font-mono text-base uppercase tracking-[0.25em] text-earth sm:text-lg sm:tracking-[0.4em]"
            path={`${fieldPath}.label`}
            placeholder="Etiqueta…"
          />
        </Reveal>

        {pages.length > 0 && (
          <EditableBookClient fieldPath={fieldPath} pages={pages} rowCount={paginaRows.length} />
        )}
      </div>
    </section>
  )
}

/**
 * `BookClient` reads `page.label` directly for display (inactive pills, scroll anchors, …);
 * the active pill itself becomes directly editable via `labelPath` (see `PillNav` in
 * `BookClient.tsx`). Both need the current value, so this resolves it from form state here
 * rather than leaving it as the empty string `AdminPreview`'s map set above.
 */
const EditableBookClient: React.FC<{ fieldPath: string; pages: BookPage[]; rowCount: number }> = ({
  fieldPath,
  pages,
  rowCount,
}) => {
  const labels = useFormFields(([fields]) =>
    Array.from({ length: rowCount }, (_, i) => fields?.[`${fieldPath}.paginas.${i}.label`]?.value as string | undefined),
  )

  return <BookClient pages={pages.map((page, i) => ({ ...page, label: labels[i] || `Página ${i + 1}` }))} />
}
