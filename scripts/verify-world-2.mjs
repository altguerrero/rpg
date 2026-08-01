import assert from "node:assert/strict"
import { Client } from "pg"

const expectedSlugs = [
  "lexicon-scan",
  "forge-first-155",
  "cross-second-district",
  "cross-third-district",
  "reach-far-monoliths",
  "sound-linked-vocabulary",
  "context-anchors",
  "shifting-atlas",
  "word-web-builder",
  "platzi-field-training",
  "personal-inventory",
  "ambiguous-image-repair",
  "slow-recall-repair",
  "pronunciation-repair",
  "translation-dependency-repair",
  "echoes-across-expanse",
]

const client = new Client({ connectionString: process.env.DATABASE_URL })

async function main() {
  await client.connect()
  try {
    const worldResult = await client.query(`select * from worlds where num = 2`)
    assert.equal(worldResult.rowCount, 1, "World 2 must exist exactly once")
    const world = worldResult.rows[0]
    assert.equal(world.title, "The 625 Word Expanse")
    assert.equal(world.tagline, "Build your core vocabulary with images, sound and context")
    assert.equal(world.cefr, "A1")
    assert.deepEqual(world.skills, ["vocabulary", "listening", "pronunciation"])
    assert.match(world.rewards, /Mastery: Core Lexicon I/)
    assert.match(world.varietyNote, /625 is the target inventory/)

    const questResult = await client.query(
      `select id, slug, kind, title, xp, "requiredForCompletion", "isTemplate", details
       from quests where "worldId" = $1 order by sort, id`,
      [world.id],
    )
    const canonicalQuests = questResult.rows.filter((quest) => expectedSlugs.includes(quest.slug))
    assert.equal(canonicalQuests.length, expectedSlugs.length, "All 16 canonical quests must exist")
    assert.equal(new Set(canonicalQuests.map((quest) => quest.slug)).size, expectedSlugs.length, "Canonical quest slugs must be unique")
    assert.deepEqual(
      canonicalQuests.map((quest) => quest.slug).sort(),
      [...expectedSlugs].sort(),
    )
    assert.equal(canonicalQuests.filter((quest) => quest.requiredForCompletion).length, 9)
    assert.equal(canonicalQuests.filter((quest) => quest.isTemplate).length, 4)
    assert.equal(canonicalQuests.filter((quest) => quest.kind === "side").length, 3)

    const retention = canonicalQuests.find((quest) => quest.slug === "echoes-across-expanse")
    assert.deepEqual(retention.details.retentionWindowDays, { min: 7, max: 7 })
    const obsoleteTitles = new Set(["Conquer the 625", "Sound-Perfect Vocabulary", "Platzi Apprentice"])
    assert.equal(questResult.rows.filter((quest) => obsoleteTitles.has(quest.title)).length, 0)

    const bossResult = await client.query(
      `select id, kind, name, xp, details, "resultData" from bosses
       where "worldId" = $1 order by kind desc, id`,
      [world.id],
    )
    assert.equal(bossResult.rowCount, 2, "World 2 must contain exactly two bosses")
    const mini = bossResult.rows.find((boss) => boss.kind === "mini")
    const final = bossResult.rows.find((boss) => boss.kind === "final")
    assert.equal(mini.name, "The Card Golem")
    assert.equal(mini.xp, 150)
    assert.equal(mini.details.resultFields.length, 14)
    assert.equal(mini.details.passRules.length, 9)
    assert.equal(final.name, "Lexicon, the Word Hoarder")
    assert.equal(final.xp, 300)
    assert.equal(final.details.phases.length, 4)
    assert.equal(final.details.resultFields.length, 15)
    assert.equal(final.details.passRules.length, 9)
    assert.ok(mini.details.repairMappings.length >= 5)
    assert.ok(final.details.repairMappings.length >= 5)

    console.log(JSON.stringify({
      world: { id: world.id, num: world.num, title: world.title, skills: world.skills },
      quests: canonicalQuests.map(({ id, slug, kind, xp }) => ({ id, slug, kind, xp })),
      bosses: bossResult.rows.map(({ id, kind, name, xp }) => ({ id, kind, name, xp })),
      checks: "passed",
    }, null, 2))
  } finally {
    await client.end()
  }
}

main().catch((error) => {
  console.error(error.stack ?? error.message)
  process.exit(1)
})
