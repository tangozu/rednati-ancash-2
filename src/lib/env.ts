import { envSchema } from '@/types/zodSchema/env'

// `import 'server-only'` resolves to a no-op only when Next's webpack/Turbopack
// defines the "react-server" export condition; plain Node/tsx (the Payload
// CLI — `generate:types`, `generate:importmap`, `payload migrate`, etc.) has
// no such condition, so it always resolves to the throwing variant there,
// even though that's legitimate server-side execution, not a client bundle.
// package.json sets `PAYLOAD_CLI_SCRIPT=1` on those scripts to skip it.
if (!process.env.PAYLOAD_CLI_SCRIPT) {
  await import('server-only')
}

/**
 * Validated server-side env contract. The `server-only` guard above (skipped
 * only for the Payload CLI, see comment) guarantees this module — and the
 * secrets it parses — never ends up in a client bundle.
 *
 * `parse` is strict: a missing or invalid required variable fails the
 * process at startup, naming the variable (never its value).
 */
export const env = envSchema.parse(process.env)
