'use client'

import React from 'react'
import { useFormFields } from '@payloadcms/ui'

import type { DefaultHeroBlock as DefaultHeroBlockProps } from '@/payload-types'

import { DefaultHero } from './index'

/**
 * Live-data rendering of the Hero block for the visual editor — the Hero used to always
 * render (it was its own top-level field, not optional like other blocks), so showing the
 * "not available yet" placeholder the other not-yet-editable blocks get would read as a
 * regression. Block sub-fields live as individual flat form-state keys (no single `.value`
 * holding the whole row, unlike the old `hero` group field this replaced), so this assembles
 * the object `DefaultHero` expects from several `useFormFields` reads.
 *
 * Doesn't resolve `imagenesDeFondo` here — `DefaultHero`'s editing branch reads that array
 * (and the images within it) live via `EditableHeroCarousel`, ignoring the prop entirely, so
 * there's nothing for this component to assemble for it.
 */
export const HeroAdminPreview: React.FC<{ fieldPath: string; id?: string }> = ({
  fieldPath,
  id,
}) => {
  const data = useFormFields(([fields]) => ({
    region: fields?.[`${fieldPath}.region`]?.value,
    highlight: fields?.[`${fieldPath}.highlight`]?.value,
    title: fields?.[`${fieldPath}.title`]?.value,
    subtitleV2: fields?.[`${fieldPath}.subtitleV2`]?.value,
    emailContact: fields?.[`${fieldPath}.emailContact`]?.value,
    whatsappContact: fields?.[`${fieldPath}.whatsappContact`]?.value,
    duration: fields?.[`${fieldPath}.duration`]?.value,
    location: fields?.[`${fieldPath}.location`]?.value,
  })) as unknown as DefaultHeroBlockProps

  return <DefaultHero {...data} fieldPath={fieldPath} id={id} />
}
