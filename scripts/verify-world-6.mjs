import assert from "node:assert/strict"
import { Client } from "pg"

const expectedSlugs = [
  "frontier-baseline",
  "platzi-upper-b2-bridge",
  "native-speed-expedition-1",
  "native-speed-expedition-2",
  "native-speed-expedition-3",
  "native-speed-expedition-4",
  "pragmatics-lab",
  "idiom-collocation-arsenal",
  "register-shifter",
  "english-first-response-drills",
  "frontier-conversations",
  "beyond-familiar",
  "humor-decoder",
  "slang-cartographer",
  "inner-switch-journal",
  "frontier-fast-speech-repair",
  "accent-adaptation-repair",
  "pragmatic-misread-repair",
  "idiom-misfire-repair",
  "register-repair",
  "translation-delay-repair",
  "return-beyond-frontier",
]

const client = new Client({ connectionString: process.env.DATABASE_URL })

async function main() {
  await client.connect()
  try {
    const worldResult = await client.query(`select * from worlds where num=6`)
    assert.equal(worldResult.rowCount, 1)
    const world = worldResult.rows[0]
    assert.equal(world.title, "The Fluent Frontier")
    assert.equal(world.tagline, "Navigate natural speed, implied meaning, register and unfamiliar voices")
    assert.equal(world.cefr, "B2+")
    assert.deepEqual(world.skills, ["listening", "speaking", "pragmatics", "vocabulary & register"])
    assert.ok(!world.skills.includes("thinking"))
    assert.equal(world.focusTitle, "Upper-B2 → C1 bridge scope")
    assert.equal(world.focusAreas.length, 6)
    assert.match(world.rewards, /Mastery: Adaptive Fluency I/)
    assert.match(world.objective, /three genres and three accent varieties/)
    assert.doesNotMatch(world.objective, /think in English/i)

    const questResult = await client.query(
      `select id,slug,kind,title,xp,"requiredForCompletion","isTemplate",details
       from quests where "worldId"=$1 order by sort,id`,
      [world.id],
    )
    const canonical = questResult.rows.filter((quest) => expectedSlugs.includes(quest.slug))
    assert.equal(canonical.length, 22)
    assert.equal(new Set(canonical.map((quest) => quest.slug)).size, 22)
    assert.deepEqual(canonical.map((quest) => quest.slug).sort(), [...expectedSlugs].sort())
    assert.equal(canonical.filter((quest) => quest.requiredForCompletion).length, 13)
    assert.equal(canonical.filter((quest) => quest.isTemplate).length, 6)
    assert.equal(canonical.filter((quest) => quest.kind === "side").length, 3)
    const expeditions = canonical.filter((quest) => quest.slug.startsWith("native-speed-expedition-"))
    assert.equal(expeditions.length, 4)
    assert.equal(expeditions.reduce((total, quest) => total + quest.xp, 0), 120)
    const retention = canonical.find((quest) => quest.slug === "return-beyond-frontier")
    assert.deepEqual(retention.details.retentionWindowDays, { min: 7, max: 7 })
    assert.equal(
      questResult.rows.filter((quest) => ["Native Speed Trials", "Idiom Hunter", "The Inner Switch"].includes(quest.title)).length,
      0,
    )

    const bossResult = await client.query(
      `select id,kind,name,xp,details,"resultData" from bosses where "worldId"=$1 order by id`,
      [world.id],
    )
    assert.equal(bossResult.rowCount, 2)
    const mini = bossResult.rows.find((boss) => boss.kind === "mini")
    const final = bossResult.rows.find((boss) => boss.kind === "final")
    assert.equal(mini.name, "The Idiom Sphinx")
    assert.equal(mini.xp, 150)
    assert.equal(mini.details.phases.length, 3)
    assert.equal(mini.details.resultFields.length, 28)
    assert.equal(mini.details.passRules.length, 8)
    assert.equal(final.name, "Vernacular, Keeper of Context")
    assert.equal(final.xp, 300)
    assert.equal(final.details.phases.length, 4)
    assert.equal(final.details.resultFields.length, 30)
    assert.equal(final.details.passRules.length, 16)
    assert.ok(mini.details.blockingRepairPrefixes.length >= 4)
    assert.ok(final.details.blockingRepairPrefixes.length >= 6)
    assert.ok(!mini.details.resultFields.some((field) => field.name === "contrasts"))
    assert.ok(!final.details.resultFields.some((field) => field.name === "contrasts"))
    assert.ok(final.details.resultFields.some((field) => field.name === "independentEvidenceProvided"))

    console.log(JSON.stringify({
      world: { id: world.id, num: world.num, title: world.title, bridgeAreas: world.focusAreas.length },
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
