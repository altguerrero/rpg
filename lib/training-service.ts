import 'server-only'

import { and, asc, desc, eq, gte, inArray, ne, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import {
  adaptationReviews,
  attributes,
  bosses,
  masteries,
  player,
  quests,
  routineInstances,
  routineTemplates,
  trainingProfiles,
  trainingSessions,
  trainingXpLedger,
  worlds,
} from '@/lib/db/schema'
import {
  ALGORITHM_VERSION,
  buildAdaptiveLoadout,
  calculateBossReadiness,
} from '@/lib/adaptive-training-engine'
import { ROUTINE_BY_ID, ROUTINE_CATALOG } from '@/lib/training-catalog'
import { requireOwnedPlayer } from '@/lib/training-ownership'
import type {
  BossReadiness,
  RoutineResult,
  SessionSummary,
  TrainingContext,
  TrainingControls,
  TrainingOverview,
} from '@/lib/training-types'

const MASTERY_BY_WORLD: Record<number, { key: string; skill: string; label: string }> = {
  1: { key: 'sound-foundation', skill: 'pronunciation', label: 'Sound Foundation' },
  2: { key: 'core-lexicon', skill: 'vocabulary', label: 'Core Lexicon I' },
  3: { key: 'living-patterns', skill: 'grammar', label: 'Living Patterns I' },
  4: { key: 'comprehensible-immersion', skill: 'listening', label: 'Comprehensible Immersion I' },
  5: { key: 'independent-production', skill: 'speaking', label: 'Independent Production I' },
  6: { key: 'adaptive-fluency', skill: 'communication', label: 'Adaptive Fluency I' },
  7: { key: 'precision-register', skill: 'communication', label: 'Precision and Register I' },
  8: { key: 'sustainable-mastery', skill: 'communication', label: 'Sustainable Mastery I' },
}

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

function daysAgoISO(days: number) {
  return new Date(Date.now() - days * 86400000).toISOString().slice(0, 10)
}

function adaptationState(
  type: 'weekly' | 'monthly',
  lastCompletedAt: Date | undefined,
  playerCreatedAt: Date,
) {
  const cycleDays = type === 'weekly' ? 7 : 28
  const reference = lastCompletedAt ?? playerCreatedAt
  const elapsedDays = Math.floor((Date.now() - reference.getTime()) / 86400000)
  const nextDueAt = new Date(reference.getTime() + cycleDays * 86400000)
  if (lastCompletedAt && elapsedDays < cycleDays) return { state: 'completed' as const, nextDueAt }
  if (elapsedDays < Math.max(1, cycleDays - 2)) return { state: 'not_due' as const, nextDueAt }
  if (elapsedDays < cycleDays) return { state: 'available' as const, nextDueAt }
  if (elapsedDays >= cycleDays + Math.ceil(cycleDays / 2)) return { state: 'overdue' as const, nextDueAt }
  return { state: 'due' as const, nextDueAt }
}

function safeControls(
  stored: typeof trainingProfiles.$inferSelect | undefined,
  overrides?: Partial<TrainingControls>,
): TrainingControls {
  const energy = overrides?.energyLevel ?? stored?.energyLevel ?? 'medium'
  const environment = overrides?.environment ?? stored?.environment ?? 'quiet'
  const device = overrides?.device ?? stored?.device ?? 'desktop'
  const sessionMode = overrides?.sessionMode ?? stored?.sessionMode ?? 'continuous'
  return {
    availableMinutes: Math.min(
      240,
      Math.max(10, Math.round((overrides?.availableMinutes ?? stored?.availableMinutes ?? 30) / 5) * 5),
    ),
    energyLevel: ['low', 'medium', 'high'].includes(energy)
      ? (energy as TrainingControls['energyLevel'])
      : 'medium',
    canSpeakOutLoud: overrides?.canSpeakOutLoud ?? stored?.canSpeakOutLoud ?? true,
    environment: ['quiet', 'shared', 'commuting', 'public'].includes(environment)
      ? (environment as TrainingControls['environment'])
      : 'quiet',
    device: ['desktop', 'mobile', 'tablet', 'any'].includes(device)
      ? (device as TrainingControls['device'])
      : 'desktop',
    sessionMode: ['continuous', 'split'].includes(sessionMode)
      ? (sessionMode as TrainingControls['sessionMode'])
      : 'continuous',
    dueReviews: Math.min(999, Math.max(0, overrides?.dueReviews ?? stored?.dueReviews ?? 0)),
  }
}

function currentWorldNumber(
  worldRows: Array<typeof worlds.$inferSelect>,
  questRows: Array<typeof quests.$inferSelect>,
  bossRows: Array<typeof bosses.$inferSelect>,
) {
  for (const world of worldRows) {
    const required = questRows.filter(
      (quest) =>
        quest.worldId === world.id && quest.requiredForCompletion && !quest.isTemplate,
    )
    const worldBosses = bossRows.filter((boss) => boss.worldId === world.id)
    const complete =
      required.length > 0 &&
      required.every((quest) => quest.completed) &&
      worldBosses.length > 0 &&
      worldBosses.every((boss) => boss.defeated)
    if (!complete) return world.num
  }
  return 8
}

function measuredScores(results: Array<RoutineResult | null>) {
  return results
    .map((result) => result?.measuredScore)
    .filter((score): score is number => typeof score === 'number' && Number.isFinite(score))
    .slice(0, 8)
}

export async function getTrainingOverview(
  controlOverrides?: Partial<TrainingControls>,
  includePersistedPlan = true,
): Promise<TrainingOverview> {
  const { id: playerId } = await requireOwnedPlayer()
  const [worldRows, questRows, bossRows, attributeRows, playerRows, profileRows, masteryRows] =
    await Promise.all([
      db.select().from(worlds).orderBy(asc(worlds.num)),
      db.select().from(quests),
      db.select().from(bosses),
      db.select().from(attributes),
      db.select().from(player).where(eq(player.id, playerId)),
      db.select().from(trainingProfiles).where(eq(trainingProfiles.playerId, playerId)),
      db.select().from(masteries).where(eq(masteries.playerId, playerId)),
    ])
  const worldNum = currentWorldNumber(worldRows, questRows, bossRows)
  const world = worldRows.find((row) => row.num === worldNum) ?? worldRows[0]
  if (!world) throw new Error('No campaign world is configured.')
  const controls = safeControls(profileRows[0], controlOverrides)
  const recentRows = await db
    .select({
      instance: routineInstances,
      template: routineTemplates,
    })
    .from(routineInstances)
    .innerJoin(routineTemplates, eq(routineInstances.templateId, routineTemplates.id))
    .innerJoin(trainingSessions, eq(routineInstances.sessionId, trainingSessions.id))
    .where(
      and(
        gte(routineInstances.scheduledDate, daysAgoISO(14)),
        eq(trainingSessions.playerId, playerId),
        ne(trainingSessions.state, 'test'),
      ),
    )
    .orderBy(desc(routineInstances.scheduledDate), desc(routineInstances.id))
  const recentSessions: SessionSummary[] = recentRows.map(({ instance, template }) => ({
    date: instance.scheduledDate,
    templateId: instance.templateId,
    skill: template.skill,
    tool: template.tool,
    category: instance.category as SessionSummary['category'],
    minutes: instance.selectedMinutes,
    status: instance.status as SessionSummary['status'],
    measuredScore: instance.result?.measuredScore,
  }))
  const recentSkillLoad = recentSessions.reduce<Record<string, number>>((load, session) => {
    if (session.status === 'completed' || session.status === 'partial') {
      load[session.skill] = (load[session.skill] ?? 0) + session.minutes
    }
    return load
  }, {})

  const currentQuests = questRows.filter((quest) => quest.worldId === world.id)
  const requiredQuests = currentQuests.filter(
    (quest) => quest.requiredForCompletion && !quest.isTemplate,
  )
  const transferEvidenceCount = currentQuests.filter(
    (quest) => quest.kind === 'transfer' && quest.completed,
  ).length
  const skillValues = new Map(attributeRows.map((attribute) => [attribute.key, attribute.value]))
  const normalizedSkills = world.skills.map((skill) => skill.toLowerCase())
  const skillCoverage =
    normalizedSkills.length === 0
      ? 0
      : normalizedSkills.reduce(
          (sum, skill) => sum + Math.min(1, (skillValues.get(skill) ?? 0) / 100),
          0,
        ) / normalizedSkills.length
  const activeRepairs = profileRows[0]?.activeRepairs ?? []
  const fatigueBySkill = profileRows[0]?.fatigueBySkill ?? {}
  const averageFatigue =
    Object.values(fatigueBySkill).length === 0
      ? 0
      : Object.values(fatigueBySkill).reduce((sum, value) => sum + value, 0) /
        Object.values(fatigueBySkill).length
  const readiness: BossReadiness = calculateBossReadiness({
    requiredQuestsCompleted: requiredQuests.filter((quest) => quest.completed).length,
    requiredQuestsTotal: requiredQuests.length,
    recentMeasuredScores: measuredScores(recentRows.map(({ instance }) => instance.result)),
    criticalRepairs: activeRepairs.filter(
      (repair) => repair.status === 'active' && repair.severity >= 0.7,
    ).length,
    transferEvidenceCount,
    skillCoverage,
    fatigue: averageFatigue,
    missingEvidence: requiredQuests
      .filter((quest) => !quest.completed && quest.evidence.trim().length > 0)
      .slice(0, 3)
      .map((quest) => quest.title),
  })
  const completedWorldMasteries = worldRows
    .filter((row) => row.num < worldNum)
    .map((row) => MASTERY_BY_WORLD[row.num]?.key)
    .filter((key): key is string => Boolean(key))
  const unlockedMasteries = Array.from(
    new Set([
      ...completedWorldMasteries,
      ...masteryRows.filter((mastery) => mastery.status === 'demonstrated').map((mastery) => mastery.key),
    ]),
  )
  const context: TrainingContext = {
    currentWorldId: String(world.id),
    currentWorldNumber: world.num,
    unlockedMasteries,
    availableMinutes: controls.availableMinutes,
    energyLevel: controls.energyLevel,
    canSpeakOutLoud: controls.canSpeakOutLoud,
    environment: controls.environment,
    device: controls.device,
    dueReviews: controls.dueReviews ?? 0,
    currentBottlenecks: profileRows[0]?.currentBottlenecks ?? [],
    activeRepairs,
    bossReadiness: readiness.score / 100,
    recentSessions,
    recentSkillLoad,
    fatigueBySkill,
    userPreferences: profileRows[0]?.userPreferences ?? {},
    sessionMode: controls.sessionMode,
  }
  const loadout = buildAdaptiveLoadout(
    ROUTINE_CATALOG,
    context,
    profileRows[0]?.algorithmWeights ?? undefined,
  )
  let todayHistory: TrainingOverview['todayHistory'] = []
  if (includePersistedPlan) {
    const todayInstances = recentRows.filter(
      ({ instance }) => instance.scheduledDate === todayISO(),
    )
    for (const block of loadout.blocks) {
      const persisted = todayInstances.find(
        ({ instance }) => instance.templateId === block.templateId,
      )?.instance
      if (!persisted) continue
      block.status = persisted.status as typeof block.status
      block.result = persisted.result ?? undefined
      block.selectedMinutes = persisted.selectedMinutes
      block.potentialXp = persisted.potentialXp
    }
    for (const { instance } of todayInstances) {
      if (
        loadout.blocks.some((block) => block.templateId === instance.templateId)
      ) {
        continue
      }
      const template = ROUTINE_BY_ID.get(instance.templateId)
      if (!template) continue
      loadout.blocks.push({
        id: `persisted:${instance.id}`,
        templateId: template.id,
        lineageId: template.lineageId,
        name: template.name,
        description: template.description,
        tool: template.tool,
        skill: template.skill,
        category: instance.category as typeof loadout.blocks[number]['category'],
        state:
          instance.category === 'world_focus'
            ? 'core'
            : instance.category === 'administration' || instance.category === 'optional'
              ? 'available'
              : (instance.category as 'maintenance' | 'repair' | 'transfer'),
        phase: instance.phase as typeof loadout.blocks[number]['phase'],
        selectedMinutes: instance.selectedMinutes,
        priorityScore: instance.priorityScore / 10,
        selectionReasons: instance.selectionReasons,
        completionCriterion: template.completionCriterion,
        evidenceType: template.evidenceType,
        potentialXp: instance.potentialXp,
        cognitiveLoad: template.cognitiveLoad,
        alternatives: template.substitutes,
        status: instance.status as typeof loadout.blocks[number]['status'],
        result: instance.result ?? undefined,
        splitParts: instance.splitParts,
        startedAt: instance.startedAt?.toISOString(),
        flexibility:
          instance.selectedMinutes >= 30
            ? 'Can be split into two parts without changing total time or XP.'
            : 'Keep as one short block; reduce or substitute it if conditions change.',
      })
    }
    todayHistory = loadout.blocks.filter((block) => block.status === 'skipped')
    loadout.blocks = loadout.blocks.filter((block) => block.status !== 'skipped')
    loadout.plannedMinutes = loadout.blocks.reduce(
      (sum, block) => sum + block.selectedMinutes,
      0,
    )
    loadout.unusedMinutes = Math.max(0, loadout.availableMinutes - loadout.plannedMinutes)
    loadout.optionalExpansionMinutes = loadout.unusedMinutes >= 15 ? Math.min(30, loadout.unusedMinutes) : 0
    loadout.learningBlockCount = loadout.blocks.filter((block) => block.category !== 'administration').length
    loadout.administrationBlockCount = loadout.blocks.filter((block) => block.category === 'administration').length
    loadout.explanation =
      loadout.blocks.length === 0
        ? 'No unresolved compatible block remains for today. Review the history or regenerate after conditions change.'
        : `${loadout.blocks.length} unresolved high-value blocks remain for World ${context.currentWorldNumber}; ${loadout.unusedMinutes} minutes remain intentionally unfilled.`
    loadout.categoryAllocation = Array.from(
      loadout.blocks.reduce((categories, block) => {
        categories.set(block.category, (categories.get(block.category) ?? 0) + block.selectedMinutes)
        return categories
      }, new Map<typeof loadout.blocks[number]['category'], number>()),
    ).map(([category, minutes]) => ({
      category,
      minutes,
      percentage:
        loadout.plannedMinutes === 0 ? 0 : Math.round((minutes / loadout.plannedMinutes) * 100),
    }))
  }
  const [dailyXpRows, weeklyRows, monthlyRows] = await Promise.all([
    db
      .select({ total: sql<number>`coalesce(sum(${trainingXpLedger.xp}), 0)::int` })
      .from(trainingXpLedger)
      .where(and(eq(trainingXpLedger.playerId, playerId), eq(trainingXpLedger.awardedOn, todayISO()))),
    db
      .select()
      .from(adaptationReviews)
      .where(
        and(
          eq(adaptationReviews.playerId, playerId),
          eq(adaptationReviews.reviewType, 'weekly'),
        ),
      ).orderBy(desc(adaptationReviews.createdAt)),
    db
      .select()
      .from(adaptationReviews)
      .where(
        and(
          eq(adaptationReviews.playerId, playerId),
          eq(adaptationReviews.reviewType, 'monthly'),
        ),
      ).orderBy(desc(adaptationReviews.createdAt)),
  ])
  const playerRow = playerRows[0]
  const weeklyStatus = adaptationState('weekly', weeklyRows[0]?.completedAt ?? undefined, playerRow?.createdAt ?? new Date())
  const monthlyStatus = adaptationState('monthly', monthlyRows[0]?.completedAt ?? undefined, playerRow?.createdAt ?? new Date())
  return {
    world: {
      id: world.id,
      num: world.num,
      title: world.title,
      masteryLabel: MASTERY_BY_WORLD[world.num]?.label ?? world.title,
    },
    context,
    loadout,
    bossReadiness: readiness,
    trainingXp: playerRow?.trainingXp ?? 0,
    campaignXp: playerRow?.campaignXp ?? playerRow?.xp ?? 0,
    dailyTrainingXp: dailyXpRows[0]?.total ?? 0,
    dailyTrainingXpCap: 60,
    reviews: [
      {
        type: 'weekly',
        label: 'Weekly Review',
        state: weeklyRows[0]?.state === 'changes_pending' ? 'changes_pending' : weeklyStatus.state,
        lastCompletedAt: weeklyRows[0]?.completedAt?.toISOString(),
        nextDueAt: weeklyStatus.nextDueAt.toISOString(),
        estimatedMinutes: 8,
        xpAvailable: ['available', 'due', 'overdue'].includes(weeklyStatus.state),
        pendingChanges: weeklyRows[0]?.state === 'changes_pending' ? 1 : 0,
        explanation: weeklyStatus.state === 'completed' ? 'Completed for this week; early repeats award no XP.' : weeklyStatus.state === 'not_due' ? 'Not due yet; opening it early awards no XP.' : 'Available now to review outcomes and proposed changes.',
      },
      {
        type: 'monthly',
        label: 'Monthly Calibration',
        state: monthlyRows[0]?.state === 'changes_pending' ? 'changes_pending' : monthlyStatus.state,
        lastCompletedAt: monthlyRows[0]?.completedAt?.toISOString(),
        nextDueAt: monthlyStatus.nextDueAt.toISOString(),
        estimatedMinutes: 15,
        xpAvailable: ['available', 'due', 'overdue'].includes(monthlyStatus.state),
        pendingChanges: monthlyRows[0]?.state === 'changes_pending' ? 1 : 0,
        explanation: monthlyStatus.state === 'completed' ? 'Completed for the current four-week cycle.' : monthlyStatus.state === 'not_due' ? 'Not due yet; it becomes available near the four-week mark.' : 'Available for calibration; it is not required today.',
      },
    ],
    dataSources: [
      {
        field: 'dueReviews',
        label: 'Review queue',
        origin: 'user_estimate',
        source: 'Manual entry',
        updatedAt: profileRows[0]?.updatedAt.toISOString() ?? new Date().toISOString(),
        disclosure: 'No live Anki connection. This count is a user-provided estimate.',
      },
      {
        field: 'campaign',
        label: 'Campaign progress',
        origin: 'internal',
        source: 'Quest and boss records',
        updatedAt: new Date().toISOString(),
        disclosure: 'Calculated from records stored by this application.',
      },
    ],
    todayHistory,
  }
}

export async function persistTrainingOverview(
  controls: Partial<TrainingControls>,
): Promise<TrainingOverview> {
  const { id: playerId } = await requireOwnedPlayer()
  const overview = await getTrainingOverview(controls, false)
  const date = todayISO()
  await db.transaction(async (tx) => {
    const profile = {
      playerId,
      currentWorldNumber: overview.world.num,
      availableMinutes: overview.context.availableMinutes,
      energyLevel: overview.context.energyLevel,
      canSpeakOutLoud: overview.context.canSpeakOutLoud,
      environment: overview.context.environment,
      device: overview.context.device,
      sessionMode: overview.context.sessionMode ?? 'continuous',
      dueReviews: overview.context.dueReviews,
      updatedAt: new Date(),
    }
    await tx
      .insert(trainingProfiles)
      .values(profile)
      .onConflictDoUpdate({ target: trainingProfiles.playerId, set: profile })
    const [existingSession] = await tx
      .select()
      .from(trainingSessions)
      .where(
        and(
          eq(trainingSessions.playerId, playerId),
          eq(trainingSessions.scheduledDate, date),
          eq(trainingSessions.algorithmVersion, ALGORITHM_VERSION),
        ),
      )
    const sessionValues = {
      playerId,
      scheduledDate: date,
      context: overview.context,
      algorithmVersion: ALGORITHM_VERSION,
      availableMinutes: overview.loadout.availableMinutes,
      plannedMinutes: overview.loadout.plannedMinutes,
      state: 'planned',
      updatedAt: new Date(),
    }
    let sessionId = existingSession?.id
    if (sessionId) {
      await tx.update(trainingSessions).set(sessionValues).where(eq(trainingSessions.id, sessionId))
    } else {
      const [created] = await tx.insert(trainingSessions).values(sessionValues).returning()
      sessionId = created.id
    }
    const selectedTemplateIds = overview.loadout.blocks.map((block) => block.templateId)
    const existingInstances = await tx
      .select()
      .from(routineInstances)
      .where(eq(routineInstances.sessionId, sessionId))
    const removableIds = existingInstances
      .filter(
        (instance) =>
          instance.status === 'planned' && !selectedTemplateIds.includes(instance.templateId),
      )
      .map((instance) => instance.id)
    if (removableIds.length > 0) {
      await tx.delete(routineInstances).where(inArray(routineInstances.id, removableIds))
    }
    for (const block of overview.loadout.blocks) {
      const existing = existingInstances.find(
        (instance) => instance.templateId === block.templateId,
      )
      const values = {
        sessionId,
        templateId: block.templateId,
        scheduledDate: date,
        category: block.category,
        phase: block.phase,
        selectedMinutes: block.selectedMinutes,
        priorityScore: Math.round(block.priorityScore * 10),
        selectionReasons: block.selectionReasons,
        potentialXp: block.potentialXp,
        updatedAt: new Date(),
      }
      if (existing) {
        if (existing.status === 'planned') {
          await tx.update(routineInstances).set(values).where(eq(routineInstances.id, existing.id))
        }
      } else {
        await tx.insert(routineInstances).values({ ...values, status: 'planned' })
      }
    }
  })
  return getTrainingOverview(controls)
}
