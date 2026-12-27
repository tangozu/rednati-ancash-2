declare global {
  namespace NodeJS {
    interface ProcessEnv {
      // Validated by src/types/zodSchema/env.ts (src/lib/env.ts) for every server-only
      // read. NEXT_PUBLIC_SERVER_URL and VERCEL_PROJECT_PRODUCTION_URL stay declared here
      // too because src/utilities/getURL.ts reads them directly — it's reachable from
      // client bundles, where the server-only `env` object can't be imported.
      NEXT_PUBLIC_SERVER_URL: string
      VERCEL_PROJECT_PRODUCTION_URL: string
    }
  }
}

// If this file has no import/export statements (i.e. is a script)
// convert it into a module by adding an empty export statement.
export {}
