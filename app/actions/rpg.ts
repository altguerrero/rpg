"use server"

import { db } from "@/lib/db"
import {
  achievements,
  attributes,
  bosses,
  evidenceLog,
  player,
  quests,
  routineCompletions,
  routines,
} from "@/lib/db/schema"
import { and, desc, eq, isNull, sql } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import type {
  BossPassRule,
  BossResultField,
  BossResultValue,
} from "@/lib/world-content"
import { requireOwnerSession } from "@/lib/auth"

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

function parseBossResultValue(field: BossResultField, rawValue: FormDataEntryValue | null) {
  const raw = String(rawValue ?? "").trim()
  if (field.type === "number") {
    if (raw === "") return { value: "" as const }
    const value = Number(raw)
    if (!Number.isFinite(value)) return { error: `${field.label} must be a number.` }
    if (field.min !== undefined && value < field.min) {
      return { error: `${field.label} must be at least ${field.min}.` }
    }
    if (field.max !== undefined && value > field.max) {
      return { error: `${field.label} must be at most ${field.max}.` }
    }
    return { value }
  }
  if (field.type === "boolean") {
    if (raw === "yes") return { value: true }
    if (raw === "no") return { value: false }
    return { value: "" as const }
  }
  if (raw.length > 2000) return { error: `${field.label} is too long.` }
  return { value: raw }
}

function passesBossRule(rule: BossPassRule, value: BossResultValue | undefined) {
  if (rule.operator === "empty") return String(value ?? "").trim() === ""
  if (rule.operator === "eq") return value === rule.value
  if (typeof value !== "number" || typeof rule.value !== "number") return false
  if (rule.operator === "gte") return value >= rule.value
  return value <= rule.value
}

function splitResultItems(value: BossResultValue | undefined) {
  return String(value ?? "")
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 20)
}

async function addXp(amount: number) {
  await db
    .update(player)
    .set({
      xp: sql`greatest(${player.xp} + ${amount}, 0)`,
      campaignXp: sql`greatest(${player.campaignXp} + ${amount}, 0)`,
    })
    .where(eq(player.id, 1))
}

async function bumpAttribute(key: string | null, points: number) {
  if (!key) return
  await db
    .update(attributes)
    .set({ value: sql`greatest(${attributes.value} + ${points}, 0)` })
    .where(eq(attributes.key, key))
}

async function unlockAchievement(title: string) {
  const rows = await db
    .select()
    .from(achievements)
    .where(and(eq(achievements.title, title), isNull(achievements.unlockedAt)))
  if (rows.length === 0) return
  await db
    .update(achievements)
    .set({ unlockedAt: new Date() })
    .where(eq(achievements.id, rows[0].id))
  await addXp(rows[0].xp)
}

async function currentStreak(): Promise<number> {
  const rows = await db
    .select({ day: routineCompletions.completedOn })
    .from(routineCompletions)
    .groupBy(routineCompletions.completedOn)
    .orderBy(desc(routineCompletions.completedOn))
  if (rows.length === 0) return 0
  const toISO = (d: Date) => d.toISOString().slice(0, 10)
  const today = new Date()
  const yesterday = new Date(today.getTime() - 86400000)
  let cursor: Date
  if (rows[0].day === toISO(today)) cursor = today
  else if (rows[0].day === toISO(yesterday)) cursor = yesterday
  else return 0
  let streak = 0
  for (const row of rows) {
    if (row.day === toISO(cursor)) {
      streak++
      cursor = new Date(cursor.getTime() - 86400000)
    } else break
  }
  return streak
}

async function checkAchievements() {
  const [checkIns] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(routineCompletions)
  if (checkIns.total >= 1) await unlockAchievement("First Steps")
  if (checkIns.total >= 100) await unlockAchievement("Century Cards")

  const streak = await currentStreak()
  if (streak >= 7) await unlockAchievement("Seven Day Spark")
  if (streak >= 30) await unlockAchievement("Thirty Day Flame")
  if (streak >= 100) await unlockAchievement("Hundred Day Inferno")

  const [questDone] = await db
    .select({ total: sql<number>`count(*) filter (where ${quests.completed})::int` })
    .from(quests)
  if (questDone.total >= 1) await unlockAchievement("Quest Novice")

  const [bossDone] = await db
    .select({ total: sql<number>`count(*) filter (where ${bosses.defeated})::int` })
    .from(bosses)
  if (bossDone.total >= 1) await unlockAchievement("Boss Slayer")
  if (bossDone.total >= 8) await unlockAchievement("Boss Compendium")

  const [evid] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(evidenceLog)
  if (evid.total >= 10) await unlockAchievement("Evidence Keeper")

  // World completion: all quests done and all bosses defeated per world
  const worldsProgress = await db
    .select({
      worldId: quests.worldId,
      total: sql<number>`count(*)::int`,
      done: sql<number>`count(*) filter (where ${quests.completed})::int`,
    })
    .from(quests)
    .where(eq(quests.requiredForCompletion, true))
    .groupBy(quests.worldId)
  const bossProgress = await db
    .select({
      worldId: bosses.worldId,
      total: sql<number>`count(*)::int`,
      done: sql<number>`count(*) filter (where ${bosses.defeated})::int`,
    })
    .from(bosses)
    .groupBy(bosses.worldId)

  const completeWorlds = worldsProgress
    .filter((w) => w.done === w.total)
    .map((w) => w.worldId)
    .filter((id) => {
      const b = bossProgress.find((bp) => bp.worldId === id)
      return b ? b.done === b.total : false
    })

  if (completeWorlds.length >= 1) await unlockAchievement("World Conqueror")
  if ([1, 2, 3, 4].every((id) => completeWorlds.includes(id)))
    await unlockAchievement("Halfway Hero")
  if (completeWorlds.length >= 8) await unlockAchievement("The Endless One")

  // Secret: Night Owl Scholar (00:00 - 04:59 local server time)
  const hour = new Date().getHours()
  if (hour >= 0 && hour < 5) await unlockAchievement("Night Owl Scholar")

  // Secret: The Perfectionist (all daily routines completed today)
  const dailyRoutines = await db
    .select({ id: routines.id })
    .from(routines)
    .where(eq(routines.cadence, "daily"))
  const todayCompletions = await db
    .select({ routineId: routineCompletions.routineId })
    .from(routineCompletions)
    .where(eq(routineCompletions.completedOn, todayISO()))
  const doneToday = new Set(todayCompletions.map((c) => c.routineId))
  if (
    dailyRoutines.length > 0 &&
    dailyRoutines.every((r) => doneToday.has(r.id))
  )
    await unlockAchievement("The Perfectionist")
}

function revalidateAll() {
  revalidatePath("/")
  revalidatePath("/routines")
  revalidatePath("/worlds")
  revalidatePath("/achievements")
  revalidatePath("/evidence")
}

export async function toggleRoutine(routineId: number) {
  await requireOwnerSession()
  void routineId
  return {
    ok: false,
    message: 'Legacy checklist completion is retired. Record an adaptive training result instead.',
  }
}

export async function toggleQuest(questId: number) {
  await requireOwnerSession()
  const [quest] = await db.select().from(quests).where(eq(quests.id, questId))
  if (!quest) return { ok: false, message: "Quest not found." }
  if (quest.isTemplate) {
    return { ok: false, message: "This is a protocol template, not a completable quest." }
  }

  const retentionWindow =
    quest.details.retentionWindowDays ??
    (quest.slug === "cooling-forge" ? { min: 3, max: 7 } : null)

  if (!quest.completed && retentionWindow) {
    const [finalBoss] = await db
      .select({ defeatedAt: bosses.defeatedAt })
      .from(bosses)
      .where(and(eq(bosses.worldId, quest.worldId), eq(bosses.kind, "final")))

    if (!finalBoss?.defeatedAt) {
      return { ok: false, message: "Defeat the final boss before taking the retention test." }
    }

    const elapsedDays = Math.floor(
      (Date.now() - finalBoss.defeatedAt.getTime()) / 86400000,
    )
    if (elapsedDays < retentionWindow.min) {
      const remainingDays = retentionWindow.min - elapsedDays
      return {
        ok: false,
        message: `The retention test opens in ${remainingDays} day${remainingDays === 1 ? "" : "s"}. Do not review immediately beforehand.`,
      }
    }
    if (elapsedDays > retentionWindow.max) {
      return {
        ok: false,
        message: `The day ${retentionWindow.min === retentionWindow.max ? retentionWindow.min : `${retentionWindow.min}–${retentionWindow.max}`} retention window has passed. Record a new final-boss attempt before retesting.`,
      }
    }
  }

  if (quest.completed) {
    await db
      .update(quests)
      .set({ completed: false, completedAt: null })
      .where(eq(quests.id, questId))
    await addXp(-quest.xp)
    await bumpAttribute(quest.attributeKey, -Math.max(1, Math.round(quest.xp / 25)))
  } else {
    await db
      .update(quests)
      .set({ completed: true, completedAt: new Date() })
      .where(eq(quests.id, questId))
    await addXp(quest.xp)
    await bumpAttribute(quest.attributeKey, Math.max(1, Math.round(quest.xp / 25)))
    await checkAchievements()
  }
  revalidateAll()
  return { ok: true, completed: !quest.completed }
}

export async function toggleBoss(bossId: number) {
  await requireOwnerSession()
  const [boss] = await db.select().from(bosses).where(eq(bosses.id, bossId))
  if (!boss) return { ok: false, message: "Boss not found." }

  if (boss.defeated) {
    await db
      .update(bosses)
      .set({ defeated: false, defeatedAt: null })
      .where(eq(bosses.id, bossId))
    await addXp(-boss.xp)
  } else {
    if (boss.resultOutcome !== "passed" || !boss.resultNotes?.trim()) {
      return {
        ok: false,
        message: "Record a passing result before marking this boss as defeated.",
      }
    }
    await db
      .update(bosses)
      .set({ defeated: true, defeatedAt: new Date() })
      .where(eq(bosses.id, bossId))
    await addXp(boss.xp)
    await checkAchievements()
  }
  revalidateAll()
  return { ok: true, defeated: !boss.defeated }
}

export async function recordBossResult(bossId: number, formData: FormData) {
  await requireOwnerSession()
  const submittedOutcome = String(formData.get("outcome") ?? "")
  const notes = String(formData.get("notes") ?? "").trim()
  const contrasts = String(formData.get("contrasts") ?? "")
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 5)

  if (!['passed', 'failed'].includes(submittedOutcome)) {
    return { ok: false, message: "Choose whether the attempt passed or failed." }
  }
  if (notes.length < 10 || notes.length > 2000) {
    return { ok: false, message: "Record a result summary between 10 and 2,000 characters." }
  }
  if (contrasts.some((contrast) => contrast.length > 80)) {
    return { ok: false, message: "Keep each contrast label under 80 characters." }
  }

  const [boss] = await db.select().from(bosses).where(eq(bosses.id, bossId))
  if (!boss) return { ok: false, message: "Boss not found." }

  const resultData: Record<string, BossResultValue> = {}
  for (const field of boss.details.resultFields ?? []) {
    const parsed = parseBossResultValue(field, formData.get(field.name))
    if (parsed.error) return { ok: false, message: parsed.error }
    const value = parsed.value ?? ""
    if (field.required && value === "") {
      return { ok: false, message: `${field.label} is required.` }
    }
    resultData[field.name] = value
  }

  const failedRules = (boss.details.passRules ?? []).filter(
    (rule) => !passesBossRule(rule, resultData[rule.field]),
  )
  const outcome =
    submittedOutcome === "passed" && failedRules.length === 0
      ? "passed"
      : "failed"

  const requiredEntries =
    boss.details.entryQuestSlugs ??
    (boss.name === "The Whispering Twins"
      ? [
          { slug: "sound-scan", title: "Sound Scan" },
          { slug: "minimal-pair-bootcamp", title: "Minimal Pair Bootcamp" },
        ]
      : [])
  const repairPrefixes =
    boss.details.blockingRepairPrefixes ??
    (boss.name === "The Whispering Twins" ? ["contrast-repair-"] : [])
  const entryGroup = boss.details.entryQuestGroup

  if (requiredEntries.length > 0 || repairPrefixes.length > 0 || entryGroup) {
    const worldQuests = await db
      .select({
        slug: quests.slug,
        kind: quests.kind,
        isTemplate: quests.isTemplate,
        completed: quests.completed,
      })
      .from(quests)
      .where(eq(quests.worldId, boss.worldId))
    const completedSlugs = new Set(
      worldQuests.filter((quest) => quest.completed).map((quest) => quest.slug),
    )
    const missing = requiredEntries.filter(
      ({ slug }) => !completedSlugs.has(slug),
    )
    if (missing.length > 0) {
      return {
        ok: false,
        message: `Complete ${missing.map(({ title }) => title).join(" and ")} before attempting this boss.`,
      }
    }

    if (entryGroup) {
      const completedInGroup = entryGroup.slugs.filter((slug) => completedSlugs.has(slug)).length
      if (completedInGroup < entryGroup.minCompleted) {
        return {
          ok: false,
          message: `Complete at least ${entryGroup.minCompleted} ${entryGroup.label} before attempting this boss (${completedInGroup}/${entryGroup.minCompleted} complete).`,
        }
      }
    }

    const pendingCriticalRepair = worldQuests.some(
      (quest) =>
        repairPrefixes.some((prefix) => quest.slug.startsWith(prefix)) &&
        !quest.isTemplate &&
        !quest.completed,
    )
    if (pendingCriticalRepair) {
      return {
        ok: false,
        message: "Complete every active mandatory repair mission before attempting this boss.",
      }
    }
  }

  const repairsGenerated: string[] = []
  await db.transaction(async (tx) => {
    if (outcome === "failed" && boss.defeated) {
      await tx
        .update(player)
        .set({ xp: sql`greatest(${player.xp} - ${boss.xp}, 0)` })
        .where(eq(player.id, 1))
    }

    if (outcome === "failed" && contrasts.length > 0) {
      const [template] = await tx
        .select()
        .from(quests)
        .where(
          and(
            eq(quests.worldId, boss.worldId),
            eq(quests.slug, "contrast-repair-loop"),
            eq(quests.isTemplate, true),
          ),
        )
      if (template) {
        for (const contrast of contrasts) {
          const title = `Contrast Repair Loop — ${contrast}`
          const [existing] = await tx
            .select({ id: quests.id })
            .from(quests)
            .where(and(eq(quests.worldId, boss.worldId), eq(quests.title, title)))
          repairsGenerated.push(title)
          if (existing) continue

          const slugPart = contrast
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "")
            .slice(0, 48)

          await tx.insert(quests).values({
            worldId: boss.worldId,
            slug: `contrast-repair-${slugPart || Date.now()}`,
            kind: "repair",
            title,
            description: template.description,
            evidence: template.evidence,
            xp: template.xp,
            attributeKey: template.attributeKey,
            details: {
              ...template.details,
              trigger: `Generated after a failed ${boss.name} attempt for ${contrast}.`,
            },
            requiredForCompletion: false,
            isTemplate: false,
            sort: template.sort + 1,
          })
        }
      }
    }

    if (outcome === "failed") {
      const seenRepairs = new Set<string>()
      const attemptLabel =
        String(resultData.itemBankUsed ?? "").trim() ||
        new Date().toISOString().slice(0, 10)

      for (const mapping of boss.details.repairMappings ?? []) {
        const rawValue = resultData[mapping.field]
        const shouldActivate =
          rawValue === true ||
          (typeof rawValue === "number" && rawValue > 0) ||
          (typeof rawValue === "string" && rawValue.trim() !== "")
        if (!shouldActivate) continue

        const [template] = await tx
          .select()
          .from(quests)
          .where(
            and(
              eq(quests.worldId, boss.worldId),
              eq(quests.slug, mapping.templateSlug),
              eq(quests.isTemplate, true),
            ),
          )
        if (!template) continue

        const items = mapping.splitItems
          ? splitResultItems(rawValue)
          : [attemptLabel]
        for (const item of items) {
          const title = `${template.title} — ${item}`
          if (seenRepairs.has(title)) continue
          seenRepairs.add(title)
          repairsGenerated.push(title)

          const [existing] = await tx
            .select({ id: quests.id })
            .from(quests)
            .where(and(eq(quests.worldId, boss.worldId), eq(quests.title, title)))
          if (existing) continue

          const slugPart = item
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "")
            .slice(0, 40)
          await tx.insert(quests).values({
            worldId: boss.worldId,
            slug: `${template.slug}-instance-${slugPart || Date.now()}`,
            kind: "repair",
            title,
            description: template.description,
            evidence: template.evidence,
            xp: template.xp,
            attributeKey: template.attributeKey,
            details: {
              ...template.details,
              trigger: `Generated after a failed ${boss.name} attempt: ${item}.`,
            },
            requiredForCompletion: false,
            isTemplate: false,
            sort: template.sort + 1,
          })
        }
      }

      for (const templateSlug of boss.details.failureRepairTemplateSlugs ?? []) {
        const [template] = await tx
          .select()
          .from(quests)
          .where(
            and(
              eq(quests.worldId, boss.worldId),
              eq(quests.slug, templateSlug),
              eq(quests.isTemplate, true),
            ),
          )
        if (!template) continue

        const title = `${template.title} — ${attemptLabel}`
        if (seenRepairs.has(title)) continue
        seenRepairs.add(title)
        repairsGenerated.push(title)

        const [existing] = await tx
          .select({ id: quests.id })
          .from(quests)
          .where(and(eq(quests.worldId, boss.worldId), eq(quests.title, title)))
        if (existing) continue

        const slugPart = attemptLabel
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
          .slice(0, 40)
        await tx.insert(quests).values({
          worldId: boss.worldId,
          slug: `${template.slug}-instance-${slugPart || Date.now()}`,
          kind: "repair",
          title,
          description: template.description,
          evidence: template.evidence,
          xp: template.xp,
          attributeKey: template.attributeKey,
          details: {
            ...template.details,
            trigger: `Generated automatically after a failed ${boss.name} attempt.`,
          },
          requiredForCompletion: false,
          isTemplate: false,
          sort: template.sort + 1,
        })
      }
    }

    const finalResultData = {
      ...resultData,
      ...(repairsGenerated.length > 0
        ? { repairsGenerated: repairsGenerated.join("\n") }
        : {}),
    }
    await tx
      .update(bosses)
      .set({
        resultOutcome: outcome,
        resultNotes: notes,
        resultData: finalResultData,
        resultRecordedAt: new Date(),
        ...(outcome === "failed" ? { defeated: false, defeatedAt: null } : {}),
      })
      .where(eq(bosses.id, bossId))
  })

  revalidateAll()
  return {
    ok: true,
    message: failedRules.length > 0
      ? `Result saved as failed. Thresholds not met: ${failedRules.map((rule) => rule.label).join(", ")}.${repairsGenerated.length > 0 ? ` Activated ${repairsGenerated.length} repair mission${repairsGenerated.length === 1 ? "" : "s"}.` : ""}`
      : repairsGenerated.length > 0
        ? `Result saved. Activated ${repairsGenerated.length} repair mission${repairsGenerated.length === 1 ? "" : "s"}.`
        : "Result saved.",
    outcome,
    notes,
    resultData: {
      ...resultData,
      ...(repairsGenerated.length > 0
        ? { repairsGenerated: repairsGenerated.join("\n") }
        : {}),
    },
  }
}

export async function addEvidence(formData: FormData) {
  await requireOwnerSession()
  const title = String(formData.get("title") ?? "").trim()
  const notes = String(formData.get("notes") ?? "").trim()
  const category = String(formData.get("category") ?? "general").trim()
  if (!title || title.length > 200 || notes.length > 2000) return

  await db.insert(evidenceLog).values({ title, notes, category })
  await addXp(5)
  await checkAchievements()
  revalidateAll()
}

export async function deleteEvidence(id: number) {
  await requireOwnerSession()
  await db.delete(evidenceLog).where(eq(evidenceLog.id, id))
  revalidateAll()
}

export async function updatePlayerName(formData: FormData) {
  await requireOwnerSession()
  const name = String(formData.get("name") ?? "").trim()
  if (!name || name.length > 60) return
  await db.update(player).set({ name }).where(eq(player.id, 1))
  revalidateAll()
}
