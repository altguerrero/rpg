import assert from "node:assert/strict"
import { Client } from "pg"

const expectedSlugs = [
  "c1-precision-baseline",
  "platzi-c1-precision-lab",
  "essay-crucible",
  "source-synthesis-lab",
  "register-shapeshifter",
  "abstract-arena",
  "domain-specialist",
  "presentation-under-fire",
  "shifting-audience",
  "the-critic",
  "mentors-lens",
  "concision-trial",
  "register-mismatch-repair",
  "collocation-precision-repair",
  "argument-structure-repair",
  "cohesion-clarity-repair",
  "fossilized-accuracy-repair",
  "ai-dependence-repair",
  "summit-echo",
]

const preservedQuestIds = new Map([
  ["essay-crucible", 31],
  ["register-shapeshifter", 32],
  ["abstract-arena", 33],
  ["domain-specialist", 34],
  ["the-critic", 35],
])

const client = new Client({ connectionString: process.env.DATABASE_URL })

async function main() {
  await client.connect()
  try {
    const worldResult = await client.query(`select * from worlds where num=7`)
    assert.equal(worldResult.rowCount, 1)
    const world = worldResult.rows[0]
    assert.equal(world.title, "Mastery Peaks")
    assert.equal(world.tagline, "Refine precision, register and advanced communication")
    assert.equal(world.cefr, "C1")
    assert.deepEqual(world.skills, ["writing", "speaking", "register", "argumentation & professional communication"])
    assert.ok(!world.skills.includes("thinking"))
    assert.ok(!world.skills.includes("grammar"))
    assert.match(world.objective, /7–10 days later/)
    assert.match(world.rewards, /Mastery: Precision and Register I/)
    assert.match(world.rewards, /C2 extension challenges only after confirming C1 Mastery/)
    assert.equal(world.focusTitle, "C1 mastery scope")
    assert.equal(world.focusAreas.length, 6)

    const questResult = await client.query(
      `select id,slug,kind,title,xp,"requiredForCompletion","isTemplate",details from quests where "worldId"=$1 order by sort,id`,
      [world.id],
    )
    const canonical = questResult.rows.filter((quest) => expectedSlugs.includes(quest.slug))
    assert.equal(canonical.length, 19)
    assert.equal(new Set(canonical.map((quest) => quest.slug)).size, 19)
    assert.deepEqual(canonical.map((quest) => quest.slug).sort(), [...expectedSlugs].sort())
    assert.equal(canonical.filter((quest) => quest.kind === "main").length, 8)
    assert.equal(canonical.filter((quest) => quest.kind === "side").length, 3)
    assert.equal(canonical.filter((quest) => quest.kind === "transfer").length, 1)
    assert.equal(canonical.filter((quest) => quest.kind === "retention").length, 1)
    assert.equal(canonical.filter((quest) => quest.kind === "repair").length, 6)
    assert.equal(canonical.filter((quest) => quest.requiredForCompletion).length, 10)
    assert.equal(canonical.filter((quest) => quest.isTemplate).length, 6)
    assert.equal(canonical.find((quest) => quest.slug === "essay-crucible").xp, 140)
    assert.equal(canonical.find((quest) => quest.slug === "abstract-arena").xp, 100)
    assert.equal(canonical.find((quest) => quest.slug === "domain-specialist").kind, "main")
    assert.equal(canonical.find((quest) => quest.slug === "the-critic").xp, 50)
    assert.deepEqual(canonical.find((quest) => quest.slug === "summit-echo").details.retentionWindowDays, { min: 7, max: 10 })
    for (const [slug, id] of preservedQuestIds) assert.equal(canonical.find((quest) => quest.slug === slug).id, id)

    const bossResult = await client.query(
      `select id,kind,name,title,xp,details,"resultData",defeated from bosses where "worldId"=$1 order by id`,
      [world.id],
    )
    assert.equal(bossResult.rowCount, 2)
    const mini = bossResult.rows.find((boss) => boss.kind === "mini")
    const final = bossResult.rows.find((boss) => boss.kind === "final")
    assert.equal(mini.id, 13)
    assert.equal(mini.name, "The Register Chameleon")
    assert.equal(mini.xp, 150)
    assert.equal(mini.details.phases.length, 3)
    assert.equal(mini.details.resultFields.length, 33)
    assert.equal(mini.details.passRules.length, 10)
    assert.equal(final.id, 14)
    assert.equal(final.name, "Erudite, the Precision Judge")
    assert.equal(final.xp, 300)
    assert.equal(final.details.phases.length, 4)
    assert.equal(final.details.resultFields.length, 31)
    assert.equal(final.details.passRules.length, 22)
    assert.equal(final.details.repairMappings.length, 6)
    assert.equal(final.details.blockingRepairPrefixes.length, 6)
    assert.ok(final.details.resultFields.some((field) => field.name === "sourceScenarioBank"))
    assert.ok(final.details.resultFields.some((field) => field.name === "assistanceUsed"))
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
