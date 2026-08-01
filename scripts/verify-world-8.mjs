import assert from "node:assert/strict"
import { Client } from "pg"

const expectedSlugs = [
  "maintenance-baseline",
  "design-maintenance-os",
  "ninety-day-season-day-30",
  "ninety-day-season-day-60",
  "ninety-day-season-day-90",
  "real-world-english-portfolio",
  "teach-to-keep",
  "adaptive-repair-season",
  "life-shift",
  "legacy-builder",
  "annual-benchmark",
  "joyful-english",
  "community-link",
  "broken-streak-recovery",
  "input-only-imbalance-repair",
  "output-decay-repair",
  "professional-domain-repair",
  "review-overload-repair",
  "plateau-reset",
  "c2-ascension-track",
]

const preservedQuestIds = new Map([
  ["design-maintenance-os", 36],
  ["ninety-day-season-day-30", 37],
  ["teach-to-keep", 38],
  ["annual-benchmark", 39],
  ["legacy-builder", 40],
])

const client = new Client({ connectionString: process.env.DATABASE_URL })

async function main() {
  await client.connect()
  try {
    const worldResult = await client.query(`select * from worlds where num=8`)
    assert.equal(worldResult.rowCount, 1)
    const world = worldResult.rows[0]
    assert.equal(world.title, "The Endless Game")
    assert.equal(world.tagline, "Build a sustainable system that detects decay, adapts to your life and keeps English useful")
    assert.equal(world.cefr, "Post-C1")
    assert.deepEqual(world.skills, ["maintenance", "real-world use", "professional communication", "self-directed learning"])
    assert.ok(!world.skills.includes("thinking"))
    assert.match(world.objective, /13-week season/)
    assert.match(world.objective, /85%/)
    assert.match(world.rewards, /Sustainable Mastery I/)
    assert.match(world.rewards, /not equivalent to C2/)
    assert.equal(world.focusTitle, "Optional C2 Ascension Track")
    assert.equal(world.focusAreas.length, 8)

    const questResult = await client.query(
      `select id,slug,kind,title,xp,"requiredForCompletion","isTemplate",details from quests where "worldId"=$1 order by sort,id`,
      [world.id],
    )
    const canonical = questResult.rows.filter((quest) => expectedSlugs.includes(quest.slug))
    assert.equal(canonical.length, 20)
    assert.equal(new Set(canonical.map((quest) => quest.slug)).size, 20)
    assert.deepEqual(canonical.map((quest) => quest.slug).sort(), [...expectedSlugs].sort())
    assert.equal(canonical.filter((quest) => quest.kind === "main").length, 8)
    assert.equal(canonical.filter((quest) => quest.kind === "transfer").length, 1)
    assert.equal(canonical.filter((quest) => quest.kind === "side").length, 4)
    assert.equal(canonical.filter((quest) => quest.kind === "repair").length, 6)
    assert.equal(canonical.filter((quest) => quest.kind === "extension").length, 1)
    assert.equal(canonical.filter((quest) => quest.requiredForCompletion).length, 8)
    assert.equal(canonical.filter((quest) => quest.isTemplate).length, 7)
    const checkpoints = canonical.filter((quest) => quest.slug.startsWith("ninety-day-season-day-"))
    assert.equal(checkpoints.length, 3)
    assert.equal(checkpoints.reduce((total, quest) => total + quest.xp, 0), 180)
    assert.equal(canonical.find((quest) => quest.slug === "adaptive-repair-season").requiredForCompletion, false)
    assert.equal(canonical.find((quest) => quest.slug === "adaptive-repair-season").xp, 60)
    assert.equal(canonical.find((quest) => quest.slug === "c2-ascension-track").xp, 0)
    assert.equal(canonical.find((quest) => quest.slug === "annual-benchmark").xp, 50)
    assert.equal(canonical.find((quest) => quest.slug === "legacy-builder").xp, 80)
    for (const [slug, id] of preservedQuestIds) assert.equal(canonical.find((quest) => quest.slug === slug).id, id)

    const bossResult = await client.query(
      `select id,kind,name,title,xp,details,"resultData",defeated from bosses where "worldId"=$1 order by id`,
      [world.id],
    )
    assert.equal(bossResult.rowCount, 2)
    const mini = bossResult.rows.find((boss) => boss.kind === "mini")
    const final = bossResult.rows.find((boss) => boss.kind === "final")
    assert.equal(mini.id, 15)
    assert.equal(mini.name, "The Rust Devourer")
    assert.equal(mini.xp, 175)
    assert.equal(mini.details.resultFields.length, 30)
    assert.equal(mini.details.passRules.length, 6)
    assert.deepEqual(mini.details.failureRepairTemplateSlugs, ["adaptive-repair-season"])
    assert.ok(mini.details.entryQuestSlugs.some(({ slug }) => slug === "ninety-day-season-day-30"))
    assert.equal(final.id, 16)
    assert.equal(final.name, "Tempus, the Endless One")
    assert.equal(final.xp, 350)
    assert.equal(final.details.phases.length, 4)
    assert.equal(final.details.resultFields.length, 30)
    assert.equal(final.details.passRules.length, 12)
    assert.equal(final.details.repairMappings.length, 6)
    assert.equal(final.details.blockingRepairPrefixes.length, 7)
    assert.ok(final.details.entryQuestSlugs.some(({ slug }) => slug === "life-shift"))
    assert.ok(final.details.resultFields.some((field) => field.name === "baselineDate" && field.type === "date"))
    assert.ok(final.details.resultFields.some((field) => field.name === "nextSeasonObjective"))
    assert.ok(!mini.details.resultFields.some((field) => field.name === "contrasts"))
    assert.ok(!final.details.resultFields.some((field) => field.name === "contrasts"))

    console.log(JSON.stringify({
      world: { id: world.id, num: world.num, title: world.title, cefr: world.cefr, optionalC2Areas: world.focusAreas.length },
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
