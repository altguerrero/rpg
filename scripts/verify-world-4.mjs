import assert from "node:assert/strict"
import { Client } from "pg"

const expectedSlugs = [
  "immersion-compass",
  "platzi-b1-bridge",
  "fifty-hour-deep-expedition-1",
  "fifty-hour-deep-expedition-2",
  "fifty-hour-deep-expedition-3",
  "fifty-hour-deep-expedition-4",
  "fifty-hour-deep-expedition-5",
  "subtitle-shedding-ladder",
  "first-whole-book",
  "context-mining-2",
  "input-to-conversation",
  "uncharted-channel",
  "notebooklm-scholar",
  "daily-monologue",
  "genre-pathfinder",
  "content-downshift",
  "subtitle-dependence-repair",
  "fast-speech-repair",
  "false-comprehension-audit",
  "conversation-breakdown-repair",
  "return-to-realm",
]

const client = new Client({ connectionString: process.env.DATABASE_URL })

async function main() {
  await client.connect()
  try {
    const worldResult = await client.query(`select * from worlds where num=4`)
    assert.equal(worldResult.rowCount, 1)
    const world = worldResult.rows[0]
    assert.equal(world.title, "The Immersion Realm")
    assert.equal(world.tagline, "Enter comprehensible English and emerge ready to understand, retell and respond")
    assert.equal(world.cefr, "B1")
    assert.deepEqual(world.skills, ["listening", "reading", "speaking", "vocabulary in context"])
    assert.ok(!world.skills.includes("thinking"))
    assert.equal(world.focusTitle, "Advancement gate to World 5")
    assert.equal(world.focusAreas.length, 11)
    assert.match(world.focusNote, /50-hour log and accumulated XP never substitute/)
    assert.match(world.rewards, /Mastery: Comprehensible Immersion I/)
    assert.doesNotMatch(world.rewards, /Netflix without/)

    const questResult = await client.query(
      `select id,slug,kind,title,xp,"requiredForCompletion","isTemplate",details
       from quests where "worldId"=$1 order by sort,id`,
      [world.id],
    )
    const canonical = questResult.rows.filter((quest) => expectedSlugs.includes(quest.slug))
    assert.equal(canonical.length, 21)
    assert.equal(new Set(canonical.map((quest) => quest.slug)).size, 21)
    assert.deepEqual(canonical.map((quest) => quest.slug).sort(), [...expectedSlugs].sort())
    assert.equal(canonical.filter((quest) => quest.requiredForCompletion).length, 13)
    assert.equal(canonical.filter((quest) => quest.isTemplate).length, 5)
    assert.equal(canonical.filter((quest) => quest.kind === "side").length, 3)
    const expeditions = canonical.filter((quest) => quest.slug.startsWith("fifty-hour-deep-expedition-"))
    assert.equal(expeditions.length, 5)
    assert.equal(expeditions.reduce((total, quest) => total + quest.xp, 0), 150)
    const retention = canonical.find((quest) => quest.slug === "return-to-realm")
    assert.deepEqual(retention.details.retentionWindowDays, { min: 7, max: 7 })
    assert.equal(questResult.rows.filter((quest) => ["The 50 Hour Deep", "Subtitle Shedding"].includes(quest.title)).length, 0)

    const bossResult = await client.query(
      `select id,kind,name,xp,details,"resultData" from bosses where "worldId"=$1 order by id`,
      [world.id],
    )
    assert.equal(bossResult.rowCount, 2)
    const mini = bossResult.rows.find((boss) => boss.kind === "mini")
    const final = bossResult.rows.find((boss) => boss.kind === "final")
    assert.equal(mini.name, "The Static Phantom")
    assert.equal(mini.xp, 150)
    assert.equal(mini.details.entryQuestGroup.slugs.length, 5)
    assert.equal(mini.details.entryQuestGroup.minCompleted, 3)
    assert.equal(mini.details.resultFields.length, 24)
    assert.equal(mini.details.passRules.length, 6)
    assert.equal(final.name, "Babel, the Tower of Noise")
    assert.equal(final.xp, 300)
    assert.equal(final.details.phases.length, 4)
    assert.equal(final.details.resultFields.length, 27)
    assert.equal(final.details.passRules.length, 11)
    assert.ok(mini.details.blockingRepairPrefixes.length >= 4)
    assert.ok(final.details.blockingRepairPrefixes.length >= 5)
    assert.ok(!mini.details.resultFields.some((field) => field.name === "contrasts"))
    assert.ok(!final.details.resultFields.some((field) => field.name === "contrasts"))

    console.log(JSON.stringify({
      world: { id: world.id, num: world.num, title: world.title, gateCriteria: world.focusAreas.length },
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
