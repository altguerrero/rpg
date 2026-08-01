import pg from 'pg'

const { Client } = pg
const connectionString = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL
if (!connectionString) throw new Error('DATABASE_URL is required')

const client = new Client({ connectionString })
await client.connect()
try {
  await client.query('BEGIN READ ONLY')
  const { rows } = await client.query(`
    SELECT 'missing_legacy_template' AS check_name, count(*)::integer AS issues
    FROM routines r LEFT JOIN routine_templates rt ON rt."legacyRoutineId" = r.id
    WHERE rt.id IS NULL
    UNION ALL
    SELECT 'invalid_template_minutes', count(*)::integer
    FROM routine_templates
    WHERE "minMinutes" <= 0 OR "idealMinutes" < "minMinutes" OR "maxMinutes" < "idealMinutes"
    UNION ALL
    SELECT 'invalid_template_state', count(*)::integer
    FROM routine_templates
    WHERE state NOT IN ('locked','available','core','maintenance','repair','transfer','dormant','retired')
    UNION ALL
    SELECT 'invalid_template_category', count(*)::integer
    FROM routine_templates
    WHERE category NOT IN ('world_focus','maintenance','repair','transfer','administration','optional')
    UNION ALL
    SELECT 'orphan_instance', count(*)::integer
    FROM routine_instances ri LEFT JOIN routine_templates rt ON rt.id = ri."templateId"
    WHERE rt.id IS NULL
    UNION ALL
    SELECT 'duplicate_training_xp', count(*)::integer
    FROM (
      SELECT "routineInstanceId" FROM training_xp_ledger
      WHERE "routineInstanceId" IS NOT NULL
      GROUP BY "routineInstanceId" HAVING count(*) > 1
    ) duplicates
    UNION ALL
    SELECT 'xp_split_mismatch', count(*)::integer
    FROM player WHERE xp <> "trainingXp" + "campaignXp"
    ORDER BY check_name
  `)
  const failures = rows.filter((row) => row.issues !== 0)
  console.table(rows)
  if (failures.length > 0) throw new Error(`${failures.length} adaptive-training checks failed`)
  await client.query('ROLLBACK')
  console.log('Adaptive training verification passed.')
} finally {
  await client.end()
}
