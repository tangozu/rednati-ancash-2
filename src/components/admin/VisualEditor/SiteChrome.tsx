'use client'

import React, { useEffect, useState } from 'react'

import type { Footer as FooterType, Header as HeaderType, SocialLink } from '@/payload-types'

import { HeaderClient } from '@/Header/Component.client'
import { FooterClient } from '@/Footer/Component.client'

type Globals = {
  footer: FooterType | null
  header: HeaderType | null
  socialLinks: NonNullable<SocialLink['links']>
}

/**
 * Header and Footer wrap every real page but are entirely absent from the visual editor's
 * preview — rendered elsewhere, in `src/app/(frontend)/layout.tsx`, which this editor's React
 * tree (mounted inside the admin's own document edit view) never touches. Both `Header`/
 * `Footer`'s real top-level exports are async Server Components that fetch their globals via
 * `getCachedGlobal` — can't render those here — so this fetches the same globals over REST
 * client-side instead and hands them to the already-separate `HeaderClient`/`FooterClient`
 * components (the same ones the real site renders). Read-only: editing Header/Footer content
 * is a normal Payload Global, not a Pages field, so it isn't part of this editor at all.
 */
export const SiteChrome: React.FC<{ slot: 'footer' | 'header' }> = ({ slot }) => {
  const [globals, setGlobals] = useState<Globals | null>(null)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      fetch('/api/globals/header?depth=2', { credentials: 'same-origin' }).then((r) => r.json()),
      fetch('/api/globals/footer?depth=2', { credentials: 'same-origin' }).then((r) => r.json()),
      fetch('/api/globals/social-links?depth=1', { credentials: 'same-origin' }).then((r) =>
        r.json(),
      ),
    ]).then(([header, footer, socialLinksDoc]) => {
      if (cancelled) return
      setGlobals({ footer, header, socialLinks: socialLinksDoc?.links ?? [] })
    })
    return () => {
      cancelled = true
    }
  }, [])

  if (!globals) return null

  if (slot === 'header') {
    return globals.header && <HeaderClient data={globals.header} socialLinks={globals.socialLinks} />
  }

  return globals.footer && <FooterClient data={globals.footer} socialLinks={globals.socialLinks} />
}
