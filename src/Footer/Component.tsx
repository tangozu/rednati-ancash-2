import { getCachedGlobal } from '@/utilities/getGlobals'
import type { Footer as FooterType } from '@/payload-types'
import { FooterClient } from './Component.client'

export async function Footer() {
  const footerData = (await getCachedGlobal('footer', 1)()) as FooterType
  const socialLinksData = await getCachedGlobal('social-links', 1)()

  return <FooterClient data={footerData} socialLinks={socialLinksData?.links ?? []} />
}
