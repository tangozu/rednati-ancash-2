'use client'

import React from 'react'

import { HeroAdminPreview } from '@/heros/DefaultHero/AdminPreview'
import { SeccionesBlock } from '@/blocks/Secciones/Component'
import { ManifiestoBlock } from '@/blocks/Manifiesto/Component'
import { LaRutaBlock } from '@/blocks/LaRuta/Component'
import { ExpedicionBlock } from '@/blocks/Expedicion/Component'
import { LineaTrabajoBlock } from '@/blocks/LineaTrabajo/Component'
import { ContactoBlock } from '@/blocks/Contacto/Component'
import { GaleriaAdminPreview } from '@/blocks/Galeria/AdminPreview'
import { BookAdminPreview } from '@/blocks/Book/AdminPreview'
import { cn } from '@/utilities/ui'

// Every editing branch below reads its real values live via useField/useFormFields bound to
// fieldPath, ignoring whatever's passed as props — these are cast to a minimal shape rather
// than satisfying each component's full (often `required: true`) field types, which the
// editing path never reads.
type AdminOnlyProps = { className?: string; fieldPath?: string }

const simpleBlocks: Record<string, React.FC<AdminOnlyProps>> = {
  manifiesto: ManifiestoBlock as unknown as React.FC<AdminOnlyProps>,
  laRuta: LaRutaBlock as unknown as React.FC<AdminOnlyProps>,
  expedicion: ExpedicionBlock as unknown as React.FC<AdminOnlyProps>,
  lineaTrabajo: LineaTrabajoBlock as unknown as React.FC<AdminOnlyProps>,
  contacto: ContactoBlock as unknown as React.FC<AdminOnlyProps>,
  galeria: GaleriaAdminPreview as unknown as React.FC<AdminOnlyProps>,
}

/**
 * Picks the right admin-editable render for one `blocks`-field row, given its `blockType` and
 * its own field path (e.g. `layout.2` or, nested, `layout.5.paginas.0.contenido.1`). Shared by
 * the top-level canvas loop (`VisualEditor/index.tsx`) and `Book/AdminPreview.tsx`'s nested
 * page content, so a block type only needs wiring up once to work in both places. `routeMap`
 * has no entry — it's a GPS/map widget driven by a server-side query, not a display block —
 * and falls through to the placeholder.
 */
export const AdminBlockRenderer: React.FC<{ bg: string; blockType?: string; fieldPath: string }> = ({
  bg,
  blockType,
  fieldPath,
}) => {
  if (blockType === 'defaultHero') return <HeroAdminPreview fieldPath={fieldPath} />

  if (blockType === 'secciones') {
    return (
      <SeccionesBlock blockType="secciones" fieldPath={fieldPath} items={[]} className={cn('py-24', bg)} />
    )
  }

  if (blockType === 'book') {
    return <BookAdminPreview fieldPath={fieldPath} className={cn('py-24', bg)} />
  }

  const Block = blockType ? simpleBlocks[blockType] : undefined
  if (Block) return <Block fieldPath={fieldPath} className={cn('py-24', bg)} />

  return (
    <div className={cn('py-24 px-6 text-center text-sm opacity-60', bg)}>
      Vista previa aún no disponible en el editor visual para este bloque ({blockType})
    </div>
  )
}
