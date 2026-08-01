import assert from "node:assert/strict"
import { Client } from "pg"

const expectedSlugs = [
  "pattern-scan",
  "platzi-a2-foundations",
  "sentence-miner-present-patterns",
  "sentence-miner-past-stories",
  "sentence-miner-plans-questions-negatives",
  "pattern-transformations",
  "question-smith",
  "read-notice-retell",
  "shifting-timeline",
  "story-weaver",
  "grammar-error-hunt",
  "personal-pattern-journal",
  "timeline-repair",
  "question-negation-repair",
  "sentence-card-repair",
  "grammar-translation-dependence-repair",
  "second-awakening",
]

const client = new Client({ connectionString: process.env.DATABASE_URL })

async function main() {
  await client.connect()
  try {
    const worldResult = await client.query(`select * from worlds where num = 3`)
    assert.equal(worldResult.rowCount, 1, "World 3 must exist exactly once")
    const world = worldResult.rows[0]
    assert.equal(world.title, "The Grammar Awakens")
    assert.equal(world.tagline, "Discover patterns in real sentences, then use them in new situations")
    assert.equal(world.cefr, "A2")
    assert.deepEqual(world.skills, ["grammar", "reading", "writing", "speaking"])
    assert.equal(world.focusTitle, "Core A2 pattern families")
    assert.equal(world.focusAreas.length, 6)
    assert.match(world.focusNote, /Vocabulary and pronunciation continue as secondary maintenance/)
    assert.match(world.rewards, /Mastery: Living Patterns I/)
    assert.match(world.rewards, /B1 content remains locked/)

    const questResult = await client.query(
      `select id,slug,kind,title,xp,"requiredForCompletion","isTemplate",details
       from quests where "worldId"=$1 order by sort,id`,
      [world.id],
    )
    const canonical = questResult.rows.filter((quest) => expectedSlugs.includes(quest.slug))
    assert.equal(canonical.length, 17)
    assert.equal(new Set(canonical.map((quest) => quest.slug)).size, 17)
    assert.deepEqual(canonical.map((quest) => quest.slug).sort(), [...expectedSlugs].sort())
    assert.equal(canonical.filter((quest) => quest.requiredForCompletion).length, 10)
    assert.equal(canonical.filter((quest) => quest.isTemplate).length, 4)
    assert.equal(canonical.filter((quest) => quest.kind === "side").length, 3)
    const retention = canonical.find((quest) => quest.slug === "second-awakening")
    assert.deepEqual(retention.details.retentionWindowDays, { min: 7, max: 7 })
    assert.equal(questResult.rows.filter((quest) => ["The Three Timelines", "Question Master", "Grammar Bug Hunt"].includes(quest.title)).length, 0)

    const bossResult = await client.query(
      `select id,kind,name,xp,details,"resultData" from bosses where "worldId"=$1 order by id`,
      [world.id],
    )
    assert.equal(bossResult.rowCount, 2)
    const mini = bossResult.rows.find((boss) => boss.kind === "mini")
    const final = bossResult.rows.find((boss) => boss.kind === "final")
    assert.equal(mini.name, "The Tense Specter")
    assert.equal(mini.xp, 150)
    assert.equal(mini.details.phases.length, 3)
    assert.equal(mini.details.resultFields.length, 13)
    assert.equal(mini.details.passRules.length, 6)
    assert.equal(final.name, "Syntax, the Pattern Weaver")
    assert.equal(final.xp, 300)
    assert.equal(final.details.phases.length, 4)
    assert.equal(final.details.resultFields.length, 29)
    assert.equal(final.details.passRules.length, 22)
    assert.ok(mini.details.blockingRepairPrefixes.length >= 4)
    assert.ok(final.details.blockingRepairPrefixes.length >= 4)
    assert.ok(!mini.details.resultFields.some((field) => field.name === "contrasts"))
    assert.ok(!final.details.resultFields.some((field) => field.name === "contrasts"))

    console.log(JSON.stringify({
      world: { id: world.id, num: world.num, title: world.title, focusAreas: world.focusAreas.length },
      quests: canonical.map(({ id, slug, kind, xp }) => ({ id, slug, kind, xp })),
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
