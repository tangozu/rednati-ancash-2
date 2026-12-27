/**
 * One-time migration for the Hero's move from its own top-level `hero` field to a regular
 * `defaultHero` block inside `layout` (see src/heros/DefaultHero/config.ts). The current
 * schema no longer declares `hero`, so Payload's own typed `find`/`findByID` won't surface
 * it anymore even though the field is still sitting in each document's raw BSON — this
 * reads the `pages` collection natively (bypassing Payload's schema) to recover it, then
 * writes the migrated `layout` back through the normal Local API.
 *
 * Only migrates the main `pages` collection documents (each document's most recently saved
 * state, draft or published) — not historical `_pages_versions` snapshots. That's what the
 * live site and the admin both actually read day-to-day; version history is a historical
 * record, not live-served content, so leaving old snapshots un-migrated is an acceptable
 * trade-off here.
 *
 * `payload run <script>` just does a plain `import()` of the file — it never calls an
 * exported function — so this has to do its own work at the top level instead of exporting
 * a function and expecting the CLI to invoke it.
 *
 * Usage: `pnpm payload run scripts/migrate-hero-to-block.ts` (dry run, default) — prints
 * what would change. `pnpm payload run scripts/migrate-hero-to-block.ts -- --apply` to
 * actually write the changes.
 */
import configPromise from '@payload-config'
import { getPayload } from 'payload'

const apply = process.argv.includes('--apply')

const payload = await getPayload({ config: configPromise })

const collection = payload.db.connection.collection('pages')
// The native driver returns BSON ObjectId instances for every id/relationship field —
// Payload's validation expects plain strings. Round-tripping through JSON serializes them
// (ObjectId has a toJSON returning its hex string), same for Dates, before anything here
// gets passed to payload.update().
const rawDocs = JSON.parse(JSON.stringify(await collection.find({}).toArray()))

let migrated = 0
let skipped = 0

for (const raw of rawDocs) {
  const hero = raw.hero as
    | {
        type?: string
        defaultHeroFields?: Record<string, unknown>
      }
    | undefined

  if (!hero || hero.type !== 'default' || !hero.defaultHeroFields) {
    skipped++
    continue
  }

  const heroBlock = {
    blockType: 'defaultHero',
    ...hero.defaultHeroFields,
  }

  const currentLayout = (raw.layout as unknown[] | undefined) ?? []
  const alreadyMigrated = currentLayout.some(
    (block) => (block as { blockType?: string })?.blockType === 'defaultHero',
  )

  if (alreadyMigrated) {
    console.log(`SKIP  ${raw._id} (already has a defaultHero block)`)
    skipped++
    continue
  }

  const newLayout = [heroBlock, ...currentLayout]

  console.log(
    `${apply ? 'APPLY' : 'DRY-RUN'} ${raw._id} "${raw.title}" — prepend defaultHero block (title: "${hero.defaultHeroFields.title}"), ${currentLayout.length} existing block(s) kept`,
  )

  if (apply) {
    // revalidatePage's afterChange hook calls Next.js's revalidatePath(), which only works
    // inside an actual Next.js request — this script runs as a standalone `payload run`
    // process, so it always throws here. disableRevalidate skips that; on a real production
    // run, trigger a manual revalidation (or redeploy) afterward if ISR caching is active.
    await payload.update({
      collection: 'pages',
      id: String(raw._id),
      data: { layout: newLayout as never },
      disableTransaction: true,
      context: { disableRevalidate: true },
    })
  }

  migrated++
}

console.log(`\n${apply ? 'Migrated' : 'Would migrate'}: ${migrated}. Skipped: ${skipped}.`)
if (!apply) {
  console.log('Dry run only — rerun with --apply to write changes.')
}

process.exit(0)
