import "server-only"

import { db } from "@/lib/db"
import {
  achievements,
  attributes,
  bosses,
  evidenceLog,
  player,
  quests,
  routineCompletions,
  routineInstances,
  routines,
  worlds,
} from "@/lib/db/schema"
import { asc, desc, eq, gte, sql } from "drizzle-orm"

export async function getPlayer() {
  const rows = await db.select().from(player).where(eq(player.id, 1))
  return rows[0] ?? { id: 1, name: "Player One", xp: 0, createdAt: new Date() }
}

export async function getAttributes() {
  return db.select().from(attributes).orderBy(asc(attributes.sort))
}

export async function getWorlds() {
  return db.select().from(worlds).orderBy(asc(worlds.num))
}

export async function getWorld(num: number) {
  const rows = await db.select().from(worlds).where(eq(worlds.num, num))
  return rows[0] ?? null
}

export async function getQuestsByWorld(worldId: number) {
  return db
    .select()
    .from(quests)
    .where(eq(quests.worldId, worldId))
    .orderBy(asc(quests.sort), asc(quests.id))
}

export async function getBossesByWorld(worldId: number) {
  return db
    .select()
    .from(bosses)
    .where(eq(bosses.worldId, worldId))
    .orderBy(asc(bosses.id))
}

export async function getAllQuests() {
  return db.select().from(quests).orderBy(asc(quests.id))
}

export async function getAllBosses() {
  return db.select().from(bosses).orderBy(asc(bosses.id))
}

export async function getRoutines() {
  return db.select().from(routines).orderBy(asc(routines.sort))
}

/** ISO date string (YYYY-MM-DD) for today in local server time */
export function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

export async function getCompletionsSince(sinceISO: string) {
  return db
    .select()
    .from(routineCompletions)
    .where(gte(routineCompletions.completedOn, sinceISO))
    .orderBy(desc(routineCompletions.completedOn))
}

export async function getAchievements() {
  return db.select().from(achievements).orderBy(asc(achievements.id))
}

export async function getEvidence() {
  return db.select().from(evidenceLog).orderBy(desc(evidenceLog.createdAt))
}

/** Consecutive-day streak of daily routine completions ending today or yesterday */
export async function getStreak(): Promise<number> {
  const [legacyRows, adaptiveRows] = await Promise.all([
    db
      .select({ day: routineCompletions.completedOn })
      .from(routineCompletions)
      .groupBy(routineCompletions.completedOn)
      .orderBy(desc(routineCompletions.completedOn)),
    db
      .select({ day: routineInstances.scheduledDate })
      .from(routineInstances)
      .where(sql`${routineInstances.status} in ('completed', 'partial')`)
      .groupBy(routineInstances.scheduledDate)
      .orderBy(desc(routineInstances.scheduledDate)),
  ])
  const rows = Array.from(
    new Set([...legacyRows, ...adaptiveRows].map((row) => row.day)),
  )
    .sort((a, b) => b.localeCompare(a))
    .map((day) => ({ day }))

  if (rows.length === 0) return 0

  const days = rows.map((r) => r.day)
  const today = new Date()
  const toISO = (d: Date) => d.toISOString().slice(0, 10)
  const yesterday = new Date(today.getTime() - 86400000)

  let cursor: Date
  if (days[0] === toISO(today)) cursor = today
  else if (days[0] === toISO(yesterday)) cursor = yesterday
  else return 0

  let streak = 0
  for (const day of days) {
    if (day === toISO(cursor)) {
      streak++
      cursor = new Date(cursor.getTime() - 86400000)
    } else {
      break
    }
  }
  return streak
}

export async function getStats() {
  const [questStats] = await db
    .select({
      total: sql<number>`count(*)::int`,
      done: sql<number>`count(*) filter (where ${quests.completed})::int`,
    })
    .from(quests)

  const [bossStats] = await db
    .select({
      total: sql<number>`count(*)::int`,
      done: sql<number>`count(*) filter (where ${bosses.defeated})::int`,
    })
    .from(bosses)

  const [completionStats] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(routineCompletions)

  const [adaptiveCompletionStats] = await db
    .select({
      total: sql<number>`count(*) filter (where ${routineInstances.status} in ('completed', 'partial'))::int`,
    })
    .from(routineInstances)

  const [evidenceStats] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(evidenceLog)

  return {
    quests: questStats,
    bosses: bossStats,
    checkIns: completionStats.total + adaptiveCompletionStats.total,
    evidence: evidenceStats.total,
  }
}
