'use client'

import { useEffect, useState } from 'react'

/**
 * Tracks which of the Pages document's top-level tabs (Hero / Content / SEO) is currently
 * active, by watching the tab button Payload itself renders rather than duplicating its
 * state. A plain click listener reads the DOM too early — React moves the `--active` class
 * to the clicked button asynchronously — so this uses a MutationObserver to react to the
 * actual class change instead of guessing when React's update has landed.
 */
export const useActiveTab = (): string | undefined => {
  const [activeTab, setActiveTab] = useState<string | undefined>(undefined)

  useEffect(() => {
    const tabsField = document.querySelector('.tabs-field')
    if (!tabsField) return

    const update = () => {
      setActiveTab(
        tabsField.querySelector('.tabs-field__tab-button--active')?.textContent?.trim(),
      )
    }

    update()
    const observer = new MutationObserver(update)
    observer.observe(tabsField, { attributes: true, attributeFilter: ['class'], subtree: true })
    return () => observer.disconnect()
  }, [])

  return activeTab
}
