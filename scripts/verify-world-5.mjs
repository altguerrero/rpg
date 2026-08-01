import assert from "node:assert/strict"
import { Client } from "pg"

const expectedSlugs = [
  "production-baseline",
  "platzi-b2-communication-lab",
  "prosody-gauntlet",
  "conversation-ladder",
  "interaction-arsenal",
  "writing-forge",
  "input-to-output",
  "unscripted-arena",
  "debate-club",
  "prosody-mimic",
  "storytellers-circle",
  "fluency-breakdown-repair",
  "interaction-repair",
  "pronunciation-prosody-repair",
  "grammar-lexical-repair",
  "writing-structure-repair",
  "second-bell",
]

const client = new Client({ connectionString: process.env.DATABASE_URL })

async function main() {
  await client.connect()
  try {
    const worldResult = await client.query(`select * from worlds where num=5`)
    assert.equal(worldResult.rowCount, 1)
    const world = worldResult.rows[0]
    assert.equal(world.title, "The Speaking Trials")
    assert.equal(world.tagline, "Turn understanding into clear, flexible and independent expression")
    assert.equal(world.cefr, "B2")
    assert.deepEqual(world.skills, ["speaking", "interaction", "writing", "pronunciation & prosody"])
    assert.ok(!world.skills.includes("thinking"))
    assert.match(world.rewards, /Mastery: Independent Production I/)
    assert.match(world.rewards, /ELSA advanced drills are available during World 5/)
    assert.match(world.objective, /20–30 minute interactive conversation/)

    const questResult = await client.query(
      `select id,slug,kind,title,xp,"requiredForCompletion","isTemplate",details
       from quests where "worldId"=$1 order by sort,id`,
      [world.id],
    )
    const canonical = questResult.rows.filter((quest) => expectedSlugs.includes(quest.slug))
    assert.equal(canonical.length, 17)
    assert.equal(new Set(canonical.map((quest) => quest.slug)).size, 17)
    assert.deepEqual(canonical.map((quest) => quest.slug).sort(), [...expectedSlugs].sort())
    assert.equal(canonical.filter((quest) => quest.requiredForCompletion).length, 9)
    assert.equal(canonical.filter((quest) => quest.isTemplate).length, 5)
    assert.equal(canonical.filter((quest) => quest.kind === "side").length, 3)
    const retention = canonical.find((quest) => quest.slug === "second-bell")
    assert.deepEqual(retention.details.retentionWindowDays, { min: 7, max: 7 })
    assert.equal(
      questResult.rows.filter((quest) => ["The Shadowing Gauntlet", "30 Minutes Standing", "Accent Mimic"].includes(quest.title)).length,
      0,
    )

    const bossResult = await client.query(
      `select id,kind,name,xp,details,"resultData" from bosses where "worldId"=$1 order by id`,
      [world.id],
    )
    assert.equal(bossResult.rowCount, 2)
    const mini = bossResult.rows.find((boss) => boss.kind === "mini")
    const final = bossResult.rows.find((boss) => boss.kind === "final")
    assert.equal(mini.name, "The Stammer Shade")
    assert.equal(mini.xp, 150)
    assert.equal(mini.details.phases.length, 3)
    assert.equal(mini.details.resultFields.length, 26)
    assert.equal(mini.details.passRules.length, 12)
    assert.equal(final.name, "Mutus, the Silence Lord")
    assert.equal(final.xp, 300)
    assert.equal(final.details.phases.length, 4)
    assert.equal(final.details.resultFields.length, 36)
    assert.equal(final.details.passRules.length, 25)
    assert.ok(mini.details.blockingRepairPrefixes.length >= 4)
    assert.ok(final.details.blockingRepairPrefixes.length >= 5)
    assert.ok(!mini.details.resultFields.some((field) => field.name === "contrasts"))
    assert.ok(!final.details.resultFields.some((field) => field.name === "contrasts"))
    assert.ok(!final.details.passRules.some((rule) => /eight errors/i.test(rule.label)))

    console.log(JSON.stringify({
      world: { id: world.id, num: world.num, title: world.title, skills: world.skills },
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
