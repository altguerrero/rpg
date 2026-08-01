import pg from 'pg'
import { ROUTINE_CATALOG } from '../lib/training-catalog.ts'

const { Client } = pg

const connectionString = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL
if (!connectionString) throw new Error('DATABASE_URL is required')

const client = new Client({ connectionString })

const legacyTemplateMap = new Map([
  [1, 'anki-core-lexicon'],
  [2, 'pronunciation-foundation'],
  [3, 'listening-discrimination'],
  [4, 'world-reading'],
  [5, 'shadowing-specialist'],
  [6, 'sentence-mining-selective'],
  [7, 'controlled-speaking'],
  [8, 'guided-writing'],
  [9, 'quest-log'],
  [13, 'interactive-conversation'],
  [14, 'production-writing'],
  [15, 'weekly-adaptation-review'],
  [18, 'monthly-calibration'],
])

async function createSchema() {
  await client.query(`
    ALTER TABLE player ADD COLUMN IF NOT EXISTS "trainingXp" integer NOT NULL DEFAULT 0;
    ALTER TABLE player ADD COLUMN IF NOT EXISTS "campaignXp" integer NOT NULL DEFAULT 0;
    ALTER TABLE player ADD COLUMN IF NOT EXISTS "ownerUserId" text REFERENCES "user"(id) ON DELETE RESTRICT;
    CREATE UNIQUE INDEX IF NOT EXISTS player_owner_user_idx ON player ("ownerUserId") WHERE "ownerUserId" IS NOT NULL;

    CREATE TABLE IF NOT EXISTS training_profiles (
      "playerId" integer PRIMARY KEY REFERENCES player(id) ON DELETE CASCADE,
      "currentWorldNumber" integer NOT NULL DEFAULT 1,
      "availableMinutes" integer NOT NULL DEFAULT 30,
      "energyLevel" text NOT NULL DEFAULT 'medium',
      "canSpeakOutLoud" boolean NOT NULL DEFAULT true,
      environment text NOT NULL DEFAULT 'quiet',
      device text NOT NULL DEFAULT 'desktop',
      "sessionMode" text NOT NULL DEFAULT 'continuous',
      "dueReviews" integer NOT NULL DEFAULT 0,
      "currentBottlenecks" jsonb NOT NULL DEFAULT '[]'::jsonb,
      "activeRepairs" jsonb NOT NULL DEFAULT '[]'::jsonb,
      "fatigueBySkill" jsonb NOT NULL DEFAULT '{}'::jsonb,
      "userPreferences" jsonb NOT NULL DEFAULT '{}'::jsonb,
      "algorithmWeights" jsonb,
      "updatedAt" timestamptz NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS masteries (
      id serial PRIMARY KEY,
      "playerId" integer NOT NULL REFERENCES player(id) ON DELETE CASCADE,
      "worldId" integer NOT NULL,
      key text NOT NULL UNIQUE,
      skill text NOT NULL,
      status text NOT NULL DEFAULT 'demonstrated',
      "evidenceId" integer,
      "demonstratedAt" timestamptz NOT NULL DEFAULT now(),
      "lastValidatedAt" timestamptz NOT NULL DEFAULT now(),
      metadata jsonb NOT NULL DEFAULT '{}'::jsonb
    );

    CREATE TABLE IF NOT EXISTS routine_templates (
      id text PRIMARY KEY,
      "legacyRoutineId" integer UNIQUE,
      "lineageId" text NOT NULL,
      name text NOT NULL,
      description text NOT NULL,
      tool text NOT NULL DEFAULT '',
      skill text NOT NULL,
      category text NOT NULL,
      state text NOT NULL,
      cadence text NOT NULL DEFAULT 'adaptive',
      "unlockWorld" integer NOT NULL DEFAULT 1,
      "retireAfterWorld" integer,
      "minMinutes" integer NOT NULL,
      "idealMinutes" integer NOT NULL,
      "maxMinutes" integer NOT NULL,
      "minWeeklyFrequency" integer NOT NULL DEFAULT 0,
      "idealWeeklyFrequency" integer NOT NULL DEFAULT 0,
      "maxWeeklyFrequency" integer NOT NULL DEFAULT 0,
      "worldWeights" jsonb NOT NULL DEFAULT '{}'::jsonb,
      "cognitiveLoad" text NOT NULL DEFAULT 'medium',
      "speakingRequired" boolean NOT NULL DEFAULT false,
      "compatibleDevices" text[] NOT NULL DEFAULT '{}',
      "compatibleEnvironments" text[] NOT NULL DEFAULT '{}',
      "compatibleEnergyLevels" text[] NOT NULL DEFAULT '{}',
      prerequisites text[] NOT NULL DEFAULT '{}',
      substitutes text[] NOT NULL DEFAULT '{}',
      mutations text[] NOT NULL DEFAULT '{}',
      "completionCriterion" text NOT NULL,
      "evidenceType" text,
      "masteryLinks" text[] NOT NULL DEFAULT '{}',
      "xpBase" integer NOT NULL DEFAULT 0,
      "dailyXpCap" integer,
      "cooldownHours" integer,
      "diminishingReturnsGroup" text,
      "requiresComprehendedSource" boolean NOT NULL DEFAULT false,
      "bossPreparationValue" integer NOT NULL DEFAULT 0,
      "transferValue" integer NOT NULL DEFAULT 0,
      "createdAt" timestamptz NOT NULL DEFAULT now(),
      "updatedAt" timestamptz NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS training_sessions (
      id serial PRIMARY KEY,
      "playerId" integer NOT NULL REFERENCES player(id) ON DELETE CASCADE,
      "scheduledDate" date NOT NULL,
      context jsonb NOT NULL,
      "algorithmVersion" text NOT NULL,
      "availableMinutes" integer NOT NULL,
      "plannedMinutes" integer NOT NULL,
      state text NOT NULL DEFAULT 'planned',
      "createdAt" timestamptz NOT NULL DEFAULT now(),
      "updatedAt" timestamptz NOT NULL DEFAULT now()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS training_sessions_day_version_idx
      ON training_sessions ("playerId", "scheduledDate", "algorithmVersion");

    CREATE TABLE IF NOT EXISTS routine_instances (
      id serial PRIMARY KEY,
      "sessionId" integer NOT NULL REFERENCES training_sessions(id) ON DELETE CASCADE,
      "templateId" text NOT NULL REFERENCES routine_templates(id),
      "scheduledDate" date NOT NULL,
      category text NOT NULL,
      phase text NOT NULL DEFAULT 'single',
      "selectedMinutes" integer NOT NULL,
      "priorityScore" integer NOT NULL,
      "selectionReasons" text[] NOT NULL DEFAULT '{}',
      "potentialXp" integer NOT NULL DEFAULT 0,
      status text NOT NULL DEFAULT 'planned',
      result jsonb,
      "movedTo" timestamptz,
      "substitutedByExternalActivityId" integer,
      "createdAt" timestamptz NOT NULL DEFAULT now(),
      "updatedAt" timestamptz NOT NULL DEFAULT now()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS routine_instances_session_template_idx
      ON routine_instances ("sessionId", "templateId");
    ALTER TABLE routine_instances ADD COLUMN IF NOT EXISTS "splitParts" jsonb NOT NULL DEFAULT '[]'::jsonb;
    ALTER TABLE routine_instances ADD COLUMN IF NOT EXISTS "skipReason" text;
    ALTER TABLE routine_instances ADD COLUMN IF NOT EXISTS "skipDetail" text;
    ALTER TABLE routine_instances ADD COLUMN IF NOT EXISTS "startedAt" timestamptz;

    CREATE TABLE IF NOT EXISTS training_xp_ledger (
      id serial PRIMARY KEY,
      "playerId" integer NOT NULL REFERENCES player(id) ON DELETE CASCADE,
      "routineInstanceId" integer REFERENCES routine_instances(id) ON DELETE SET NULL,
      xp integer NOT NULL,
      reason text NOT NULL,
      "awardedOn" date NOT NULL,
      "createdAt" timestamptz NOT NULL DEFAULT now()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS training_xp_ledger_instance_idx
      ON training_xp_ledger ("routineInstanceId") WHERE "routineInstanceId" IS NOT NULL;
    ALTER TABLE training_xp_ledger ADD COLUMN IF NOT EXISTS breakdown jsonb;
    ALTER TABLE training_xp_ledger ADD COLUMN IF NOT EXISTS "idempotencyKey" text;
    CREATE UNIQUE INDEX IF NOT EXISTS training_xp_ledger_idempotency_idx
      ON training_xp_ledger ("idempotencyKey") WHERE "idempotencyKey" IS NOT NULL;

    CREATE TABLE IF NOT EXISTS external_activities (
      id serial PRIMARY KEY,
      "playerId" integer NOT NULL REFERENCES player(id) ON DELETE CASCADE,
      "occurredOn" date NOT NULL,
      kind text NOT NULL,
      skill text NOT NULL,
      minutes integer NOT NULL,
      outcome text NOT NULL,
      "evidenceId" integer,
      "substitutedRoutineInstanceId" integer REFERENCES routine_instances(id) ON DELETE SET NULL,
      "createdAt" timestamptz NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS adaptation_reviews (
      id serial PRIMARY KEY,
      "playerId" integer NOT NULL REFERENCES player(id) ON DELETE CASCADE,
      "reviewType" text NOT NULL,
      "periodStart" date NOT NULL,
      summary jsonb NOT NULL DEFAULT '{}'::jsonb,
      accepted boolean NOT NULL DEFAULT false,
      "createdAt" timestamptz NOT NULL DEFAULT now()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS adaptation_reviews_period_idx
      ON adaptation_reviews ("playerId", "reviewType", "periodStart");

    ALTER TABLE external_activities ADD COLUMN IF NOT EXISTS purpose text NOT NULL DEFAULT '';
    ALTER TABLE external_activities ADD COLUMN IF NOT EXISTS interaction text NOT NULL DEFAULT '';
    ALTER TABLE external_activities ADD COLUMN IF NOT EXISTS "evidenceDescription" text;
    ALTER TABLE external_activities ADD COLUMN IF NOT EXISTS "equivalenceDecision" text NOT NULL DEFAULT 'not_equivalent';
    ALTER TABLE adaptation_reviews ADD COLUMN IF NOT EXISTS state text NOT NULL DEFAULT 'available';
    ALTER TABLE adaptation_reviews ADD COLUMN IF NOT EXISTS "xpAwarded" integer NOT NULL DEFAULT 0;
    ALTER TABLE adaptation_reviews ADD COLUMN IF NOT EXISTS "completedAt" timestamptz;

    CREATE TABLE IF NOT EXISTS training_audit_events (
      id serial PRIMARY KEY,
      "playerId" integer NOT NULL REFERENCES player(id) ON DELETE CASCADE,
      "eventType" text NOT NULL,
      "entityType" text NOT NULL,
      "entityId" text NOT NULL,
      metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
      "createdAt" timestamptz NOT NULL DEFAULT now()
    );
  `)
  const ownerEmail = process.env.BETTER_AUTH_OWNER_EMAIL?.trim()
  if (!ownerEmail) throw new Error('BETTER_AUTH_OWNER_EMAIL is required to scope the player owner')
  await client.query(
    `UPDATE player
     SET "ownerUserId" = (SELECT id FROM "user" WHERE lower(email) = lower($1) LIMIT 1)
     WHERE id = 1 AND "ownerUserId" IS NULL`,
    [ownerEmail],
  )
  const { rows } = await client.query('SELECT "ownerUserId" FROM player WHERE id = 1')
  if (!rows[0]?.ownerUserId) throw new Error('Owner user must exist before adaptive-training migration')
}

async function seedCatalog() {
  for (const template of ROUTINE_CATALOG) {
    const legacyRoutineId = [...legacyTemplateMap.entries()].find(([, id]) => id === template.id)?.[0] ?? null
    await client.query(
      `INSERT INTO routine_templates (
        id, "legacyRoutineId", "lineageId", name, description, tool, skill, category, state,
        cadence, "unlockWorld", "retireAfterWorld", "minMinutes", "idealMinutes", "maxMinutes",
        "minWeeklyFrequency", "idealWeeklyFrequency", "maxWeeklyFrequency", "worldWeights",
        "cognitiveLoad", "speakingRequired", "compatibleDevices", "compatibleEnvironments",
        "compatibleEnergyLevels", prerequisites, substitutes, mutations, "completionCriterion",
        "evidenceType", "masteryLinks", "xpBase", "dailyXpCap", "cooldownHours",
        "diminishingReturnsGroup", "requiresComprehendedSource", "bossPreparationValue", "transferValue"
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19::jsonb,
        $20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33,$34,$35,$36,$37
      )
      ON CONFLICT (id) DO UPDATE SET
        "legacyRoutineId" = EXCLUDED."legacyRoutineId",
        "lineageId" = EXCLUDED."lineageId",
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        tool = EXCLUDED.tool,
        skill = EXCLUDED.skill,
        category = EXCLUDED.category,
        state = EXCLUDED.state,
        cadence = EXCLUDED.cadence,
        "unlockWorld" = EXCLUDED."unlockWorld",
        "retireAfterWorld" = EXCLUDED."retireAfterWorld",
        "minMinutes" = EXCLUDED."minMinutes",
        "idealMinutes" = EXCLUDED."idealMinutes",
        "maxMinutes" = EXCLUDED."maxMinutes",
        "minWeeklyFrequency" = EXCLUDED."minWeeklyFrequency",
        "idealWeeklyFrequency" = EXCLUDED."idealWeeklyFrequency",
        "maxWeeklyFrequency" = EXCLUDED."maxWeeklyFrequency",
        "worldWeights" = EXCLUDED."worldWeights",
        "cognitiveLoad" = EXCLUDED."cognitiveLoad",
        "speakingRequired" = EXCLUDED."speakingRequired",
        "compatibleDevices" = EXCLUDED."compatibleDevices",
        "compatibleEnvironments" = EXCLUDED."compatibleEnvironments",
        "compatibleEnergyLevels" = EXCLUDED."compatibleEnergyLevels",
        prerequisites = EXCLUDED.prerequisites,
        substitutes = EXCLUDED.substitutes,
        mutations = EXCLUDED.mutations,
        "completionCriterion" = EXCLUDED."completionCriterion",
        "evidenceType" = EXCLUDED."evidenceType",
        "masteryLinks" = EXCLUDED."masteryLinks",
        "xpBase" = EXCLUDED."xpBase",
        "dailyXpCap" = EXCLUDED."dailyXpCap",
        "cooldownHours" = EXCLUDED."cooldownHours",
        "diminishingReturnsGroup" = EXCLUDED."diminishingReturnsGroup",
        "requiresComprehendedSource" = EXCLUDED."requiresComprehendedSource",
        "bossPreparationValue" = EXCLUDED."bossPreparationValue",
        "transferValue" = EXCLUDED."transferValue",
        "updatedAt" = now()`,
      [
        template.id,
        legacyRoutineId,
        template.lineageId,
        template.name,
        template.description,
        template.tool,
        template.skill,
        template.category,
        template.state,
        template.cadence,
        template.unlockWorld,
        template.retireAfterWorld ?? null,
        template.minMinutes,
        template.idealMinutes,
        template.maxMinutes,
        Math.round(template.minWeeklyFrequency),
        Math.round(template.idealWeeklyFrequency),
        Math.round(template.maxWeeklyFrequency),
        JSON.stringify(template.worldWeights),
        template.cognitiveLoad,
        template.speakingRequired,
        template.compatibleDevices,
        template.compatibleEnvironments,
        template.compatibleEnergyLevels,
        template.prerequisites,
        template.substitutes,
        template.mutations,
        template.completionCriterion,
        template.evidenceType ?? null,
        template.masteryLinks,
        template.xpBase,
        template.dailyXpCap ?? null,
        template.cooldownHours ?? null,
        template.diminishingReturnsGroup ?? null,
        template.requiresComprehendedSource ?? false,
        Math.round((template.bossPreparationValue ?? 0) * 100),
        Math.round((template.transferValue ?? 0) * 100),
      ],
    )
  }
}

async function migrateLegacyRoutines() {
  const { rows } = await client.query('SELECT * FROM routines ORDER BY id')
  for (const routine of rows) {
    if (legacyTemplateMap.has(routine.id)) continue
    await client.query(
      `INSERT INTO routine_templates (
        id, "legacyRoutineId", "lineageId", name, description, tool, skill, category, state,
        cadence, "unlockWorld", "minMinutes", "idealMinutes", "maxMinutes", "worldWeights",
        "cognitiveLoad", "speakingRequired", "compatibleDevices", "compatibleEnvironments",
        "compatibleEnergyLevels", "completionCriterion", "masteryLinks", "xpBase"
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,'administration','retired',$8,1,$9,$9,$9,'{}'::jsonb,
        'low',false,ARRAY['any'],ARRAY['quiet','shared','commuting','public'],
        ARRAY['low','medium','high'],$10,ARRAY[]::text[],$11
      ) ON CONFLICT (id) DO NOTHING`,
      [
        `legacy-${routine.id}`,
        routine.id,
        `legacy-${routine.id}`,
        routine.name,
        routine.description,
        routine.tool,
        routine.attributeKey ?? 'reflection',
        routine.cadence === 'daily' ? 'adaptive' : routine.cadence,
        routine.minutes,
        'Retired during the adaptive-training migration; retained for history only.',
        routine.xp,
      ],
    )
  }
}

async function migrateHistoryAndXp() {
  await client.query(`
    INSERT INTO training_profiles ("playerId", "currentWorldNumber")
    SELECT id, 1 FROM player
    ON CONFLICT ("playerId") DO NOTHING;

    INSERT INTO training_sessions (
      "playerId", "scheduledDate", context, "algorithmVersion", "availableMinutes", "plannedMinutes", state
    )
    SELECT
      1,
      rc."completedOn",
      jsonb_build_object(
        'currentWorldId', 'legacy',
        'currentWorldNumber', 1,
        'unlockedMasteries', '[]'::jsonb,
        'availableMinutes', sum(r.minutes),
        'energyLevel', 'medium',
        'canSpeakOutLoud', true,
        'environment', 'quiet',
        'device', 'any',
        'dueReviews', 0,
        'currentBottlenecks', '[]'::jsonb,
        'activeRepairs', '[]'::jsonb,
        'bossReadiness', 0,
        'recentSessions', '[]'::jsonb,
        'recentSkillLoad', '{}'::jsonb,
        'fatigueBySkill', '{}'::jsonb,
        'userPreferences', '{}'::jsonb
      ),
      'legacy-checklist-v1',
      sum(r.minutes),
      sum(r.minutes),
      'completed'
    FROM routine_completions rc
    JOIN routines r ON r.id = rc."routineId"
    GROUP BY rc."completedOn"
    ON CONFLICT ("playerId", "scheduledDate", "algorithmVersion") DO NOTHING;

    INSERT INTO routine_instances (
      "sessionId", "templateId", "scheduledDate", category, phase, "selectedMinutes",
      "priorityScore", "selectionReasons", "potentialXp", status, result
    )
    SELECT
      ts.id,
      rt.id,
      rc."completedOn",
      rt.category,
      'single',
      r.minutes,
      0,
      ARRAY['Migrated from the legacy checklist without changing its historical result.'],
      rc.xp,
      'completed',
      jsonb_build_object(
        'difficulty', 'appropriate',
        'repairRequired', false,
        'xpAwarded', rc.xp,
        'notes', 'Migrated legacy completion'
      )
    FROM routine_completions rc
    JOIN routines r ON r.id = rc."routineId"
    JOIN routine_templates rt ON rt."legacyRoutineId" = r.id
    JOIN training_sessions ts
      ON ts."scheduledDate" = rc."completedOn"
      AND ts."playerId" = 1
      AND ts."algorithmVersion" = 'legacy-checklist-v1'
    ON CONFLICT ("sessionId", "templateId") DO NOTHING;

    INSERT INTO training_xp_ledger ("playerId", "routineInstanceId", xp, reason, "awardedOn")
    SELECT 1, ri.id, (ri.result->>'xpAwarded')::integer, 'Migrated legacy routine XP', ri."scheduledDate"
    FROM routine_instances ri
    JOIN training_sessions ts ON ts.id = ri."sessionId"
    WHERE ts."algorithmVersion" = 'legacy-checklist-v1'
      AND NOT EXISTS (
        SELECT 1 FROM training_xp_ledger ledger WHERE ledger."routineInstanceId" = ri.id
      );

    UPDATE player p
    SET
      "trainingXp" = totals.training_xp,
      "campaignXp" = greatest(p.xp - totals.training_xp, 0)
    FROM (
      SELECT coalesce(sum(xp), 0)::integer AS training_xp
      FROM routine_completions
    ) totals
    WHERE p.id = 1;
  `)
}

try {
  await client.connect()
  await client.query('BEGIN')
  await createSchema()
  await seedCatalog()
  await migrateLegacyRoutines()
  await migrateHistoryAndXp()
  const { rows } = await client.query(`
    SELECT
      (SELECT count(*)::integer FROM routine_templates) AS templates,
      (SELECT count(*)::integer FROM routine_templates WHERE state = 'retired') AS retired,
      (SELECT count(*)::integer FROM routine_instances) AS instances,
      (SELECT count(*)::integer FROM training_xp_ledger) AS ledger_entries
  `)
  await client.query('COMMIT')
  console.log('Adaptive training migration complete:', rows[0])
} catch (error) {
  await client.query('ROLLBACK').catch(() => undefined)
  throw error
} finally {
  await client.end()
}
