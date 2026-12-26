'use client'

import React, { createContext, useContext } from 'react'

/**
 * Lets a block's own Component.tsx render an in-place editable version of itself when
 * mounted inside the admin's visual editor (the `livePreview` slot override on Pages),
 * and the normal static version everywhere else (the public frontend, or any other admin
 * view). The visual editor renders these same block components directly inside Payload's
 * own `<Form>` tree — no iframe — so this is a plain context flag, not iframe/URL sniffing.
 */
const InAdminPanelContext = createContext(false)

export const InAdminPanelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <InAdminPanelContext.Provider value={true}>{children}</InAdminPanelContext.Provider>
)

export const useInAdminPanel = (): boolean => useContext(InAdminPanelContext)
