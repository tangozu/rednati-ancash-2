import { z } from 'zod'
import { mongodbUrlSchema } from '@/types/zodSchema/mongodbUrl'

export const envSchema = z.object({
  // Core Payload / DB
  MONGODB_URI: mongodbUrlSchema,
  PAYLOAD_SECRET: z.string(),
  NEXT_PUBLIC_SERVER_URL: z.string(),
  CRON_SECRET: z.string(),
  PREVIEW_SECRET: z.string(),

  // Cloudflare R2 (media storage, src/payload.config.ts s3Storage plugin)
  R2_BUCKET_NAME: z.string(),
  R2_ACCESS_KEY_ID: z.string(),
  R2_ACCESS_KEY_SECRET: z.string(),
  R2_ENDPOINT: z.string(),

  // Set automatically by Vercel.
  VERCEL_PROJECT_PRODUCTION_URL: z.string().optional(),

  // Self-hosted deployments only (Docker, Dokploy, etc. — not needed on
  // Vercel): a stable Server Actions encryption key. Without it, Next.js
  // generates a new key on every build, so a redeploy invalidates every
  // Server Action reference a client already has in memory.
  NEXT_SERVER_ACTIONS_ENCRYPTION_KEY: z.string().optional(),

  // Legacy Vercel Blob storage — only read by scripts/download-blob-storage.ts.
  BLOB_READ_WRITE_TOKEN: z.string().optional(),

  // Only read by scripts/upload-to-r2.ts, not at build/runtime.
  CLOUDFLARE_ACCOUNT_ID: z.string().optional(),
  CLOUDFLARE_API_TOKEN: z.string().optional(),
})
