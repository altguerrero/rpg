'use server'

import { and, eq, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import {
  player,
  adaptationReviews,
  externalActivities,
  routineInstances,
  trainingProfiles,
  trainingSessions,
  trainingXpLedger,
  trainingAuditEvents,
} from '@/lib/db/schema'
import {
  ALGORITHM_VERSION,
  calculatePotentialTrainingXp,
  calculateTrainingXpBreakdown,
  findExternalActivitySubstitution,
  splitBlockMinutes,
} from '@/lib/adaptive-training-engine'
import { ROUTINE_BY_ID } from '@/lib/training-catalog'
import { requireOwnedPlayer } from '@/lib/training-ownership'
import { getTrainingOverview, persistTrainingOverview } from '@/lib/training-service'
import type {
  ExternalActivity,
  RoutineResult,
  TrainingControls,
  TrainingOverview,
  SkipReason,
} from '@/lib/training-types'

const SKIP_REASONS: SkipReason[] = [
  'cannot_speak_now',
  'tool_unavailable',
  'low_energy',
  'already_completed_equivalent',
  'content_not_appropriate',
  'not_enough_time',
  'accessibility_constraint',
  'other',
]

export interface TrainingResultInput {
  templateId: string
  status: 'completed' | 'partial' | 'skipped'
  difficulty: 'too_easy' | 'appropriate' | 'too_hard'
  measuredScore?: number
  notes?: string
  primaryError?: string
  repairRequired: boolean
  selectedMinutes: number
  feedbackReceived?: boolean
  retried?: boolean
  evidenceProvided?: boolean
  skipReason?: SkipReason
  skipDetail?: string
  idempotencyKey: string
}

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

function validateResult(input: TrainingResultInput) {
  if (!['completed', 'partial', 'skipped'].includes(input.status)) {
    throw new Error('Choose a valid training result.')
  }
  if (!['too_easy', 'appropriate', 'too_hard'].includes(input.difficulty)) {
    throw new Error('Choose a valid difficulty.')
  }
  if (input.measuredScore !== undefined && (input.measuredScore < 0 || input.measuredScore > 100)) {
    throw new Error('Measured score must be between 0 and 100.')
  }
  if ((input.notes?.length ?? 0) > 1000 || (input.primaryError?.length ?? 0) > 300) {
    throw new Error('Training notes are too long.')
  }
  if (input.status === 'skipped' && (!input.skipReason || !SKIP_REASONS.includes(input.skipReason))) {
    throw new Error('Choose why this block is being skipped.')
  }
  if (input.skipReason === 'other' && !input.skipDetail?.trim()) {
    throw new Error('Add a short explanation for the other skip reason.')
  }
  if (!/^[a-zA-Z0-9_-]{8,80}$/.test(input.idempotencyKey)) {
    throw new Error('The result request is missing a valid idempotency key.')
  }
}

export async function regenerateTrainingPlan(
  controls: TrainingControls,
  scope: 'affected' | 'whole' = 'whole',
): Promise<TrainingOverview> {
  const { id: playerId } = await requireOwnedPlayer()
  const overview = await persistTrainingOverview(controls)
  await db.insert(trainingAuditEvents).values({
    playerId,
    eventType: scope === 'affected' ? 'plan_regenerated_affected' : 'plan_regenerated_whole',
    entityType: 'training_session',
    entityId: todayISO(),
    metadata: { controls },
  })
  revalidatePath('/routines')
  revalidatePath('/')
  return overview
}

export async function startTrainingBlock(
  controls: TrainingControls,
  templateId: string,
): Promise<TrainingOverview> {
  const { id: playerId } = await requireOwnedPlayer()
  await persistTrainingOverview(controls)
  const [session] = await db.select().from(trainingSessions).where(and(
    eq(trainingSessions.playerId, playerId),
    eq(trainingSessions.scheduledDate, todayISO()),
    eq(trainingSessions.algorithmVersion, ALGORITHM_VERSION),
  ))
  if (!session) throw new Error('Training session not found.')
  const [instance] = await db.select().from(routineInstances).where(and(
    eq(routineInstances.sessionId, session.id),
    eq(routineInstances.templateId, templateId),
  ))
  if (!instance) throw new Error('Training block not found.')
  if (instance.status !== 'planned') return getTrainingOverview(controls)
  await db.transaction(async (tx) => {
    await tx.update(routineInstances).set({ status: 'in_progress', startedAt: new Date(), updatedAt: new Date() }).where(eq(routineInstances.id, instance.id))
    await tx.insert(trainingAuditEvents).values({ playerId, eventType: 'routine_started', entityType: 'routine_instance', entityId: String(instance.id) })
  })
  revalidatePath('/routines')
  return getTrainingOverview(controls)
}

export async function splitTrainingBlock(
  controls: TrainingControls,
  templateId: string,
  mode: 'minimum_later' | 'morning_evening',
): Promise<TrainingOverview> {
  const { id: playerId } = await requireOwnedPlayer()
  await persistTrainingOverview(controls)
  const [session] = await db.select().from(trainingSessions).where(and(
    eq(trainingSessions.playerId, playerId),
    eq(trainingSessions.scheduledDate, todayISO()),
    eq(trainingSessions.algorithmVersion, ALGORITHM_VERSION),
  ))
  if (!session) throw new Error('Training session not found.')
  const [instance] = await db.select().from(routineInstances).where(and(
    eq(routineInstances.sessionId, session.id),
    eq(routineInstances.templateId, templateId),
  ))
  if (!instance || instance.status !== 'planned') throw new Error('Only an unstarted block can be split.')
  const minutes = splitBlockMinutes(instance.selectedMinutes, mode)
  if (!minutes) throw new Error('This block is already short enough to keep as one session.')
  const labels = mode === 'minimum_later' ? ['Minimum now', 'Finish later'] : ['Morning', 'Evening']
  const splitParts = minutes.map((partMinutes, index) => ({
    id: `${instance.id}:${index + 1}`,
    label: labels[index],
    minutes: partMinutes,
    status: 'planned' as const,
  }))
  await db.transaction(async (tx) => {
    await tx.update(routineInstances).set({ splitParts, updatedAt: new Date() }).where(eq(routineInstances.id, instance.id))
    await tx.insert(trainingAuditEvents).values({
      playerId,
      eventType: 'routine_split',
      entityType: 'routine_instance',
      entityId: String(instance.id),
      metadata: { mode, totalMinutes: instance.selectedMinutes, parts: minutes },
    })
  })
  revalidatePath('/routines')
  return getTrainingOverview(controls)
}

export async function recordTrainingResult(
  controls: TrainingControls,
  input: TrainingResultInput,
): Promise<TrainingOverview> {
  const { id: playerId } = await requireOwnedPlayer()
  validateResult(input)
  await persistTrainingOverview(controls)
  const date = todayISO()
  await db.transaction(async (tx) => {
    const [session] = await tx
      .select()
      .from(trainingSessions)
      .where(
        and(
          eq(trainingSessions.playerId, playerId),
          eq(trainingSessions.scheduledDate, date),
          eq(trainingSessions.algorithmVersion, ALGORITHM_VERSION),
        ),
      )
    if (!session) throw new Error('The adaptive session could not be created.')
    const [instance] = await tx
      .select()
      .from(routineInstances)
      .where(
        and(
          eq(routineInstances.sessionId, session.id),
          eq(routineInstances.templateId, input.templateId),
        ),
      )
    if (!instance) throw new Error('This block is not part of the saved loadout.')
    const [existingAward] = await tx
      .select()
      .from(trainingXpLedger)
      .where(eq(trainingXpLedger.routineInstanceId, instance.id))
    const [dailyAward] = await tx
      .select({ total: sql<number>`coalesce(sum(${trainingXpLedger.xp}), 0)::int` })
      .from(trainingXpLedger)
      .where(and(eq(trainingXpLedger.playerId, playerId), eq(trainingXpLedger.awardedOn, date)))
    const remainingDailyXp = Math.max(0, 60 - (dailyAward?.total ?? 0))
    if (instance.status === 'completed' && existingAward) return
    if (!['planned', 'in_progress', 'partial'].includes(instance.status)) {
      throw new Error('This block cannot accept another result without an explicit correction.')
    }
    const breakdown = calculateTrainingXpBreakdown(instance.potentialXp, input.status, {
      difficulty: input.difficulty,
      measuredScore: input.measuredScore,
      notes: input.notes,
      primaryError: input.primaryError,
      repairRequired: input.repairRequired,
      feedbackReceived: input.feedbackReceived,
      retried: input.retried,
      evidenceProvided: input.evidenceProvided,
      skipReason: input.skipReason,
      skipDetail: input.skipDetail,
    }, remainingDailyXp)
    const xpAwarded = existingAward?.xp ?? breakdown.total
    const result: RoutineResult = {
      difficulty: input.difficulty,
      measuredScore: input.measuredScore,
      notes: input.notes?.trim() || undefined,
      primaryError: input.primaryError?.trim() || undefined,
      repairRequired: input.repairRequired,
      xpAwarded,
      feedbackReceived: input.feedbackReceived,
      retried: input.retried,
      evidenceProvided: input.evidenceProvided,
      skipReason: input.skipReason,
      skipDetail: input.skipDetail?.trim() || undefined,
      xpBreakdown: { ...breakdown, total: xpAwarded },
    }
    await tx
      .update(routineInstances)
      .set({
        status: input.status,
        selectedMinutes: Math.min(
          instance.selectedMinutes,
          Math.max(1, Math.round(input.selectedMinutes)),
        ),
        result,
        skipReason: input.status === 'skipped' ? input.skipReason : null,
        skipDetail: input.status === 'skipped' ? input.skipDetail?.trim() || null : null,
        updatedAt: new Date(),
      })
      .where(eq(routineInstances.id, instance.id))
    if (!existingAward && xpAwarded > 0) {
      const insertedAwards = await tx.insert(trainingXpLedger).values({
        playerId,
        routineInstanceId: instance.id,
        xp: xpAwarded,
        reason: `${input.status} adaptive training block`,
        breakdown: result.xpBreakdown,
        idempotencyKey: input.idempotencyKey,
        awardedOn: date,
      }).onConflictDoNothing().returning({ id: trainingXpLedger.id })
      if (insertedAwards.length > 0) {
        await tx
          .update(player)
          .set({
            xp: sql`${player.xp} + ${xpAwarded}`,
            trainingXp: sql`${player.trainingXp} + ${xpAwarded}`,
          })
          .where(eq(player.id, playerId))
      }
    }
    if (input.repairRequired && input.primaryError?.trim()) {
      const [profile] = await tx
        .select()
        .from(trainingProfiles)
        .where(eq(trainingProfiles.playerId, playerId))
      const activeRepairs = profile?.activeRepairs ?? []
      const repairSkill = input.templateId.includes('writing')
        ? 'writing'
        : input.templateId.includes('listening')
          ? 'listening'
          : input.templateId.includes('grammar') || input.templateId.includes('pattern')
            ? 'grammar'
            : input.templateId.includes('vocab') || input.templateId.includes('lexicon')
              ? 'vocabulary'
              : input.templateId.includes('pronunciation') || input.templateId.includes('sound')
                ? 'pronunciation'
                : 'speaking'
      if (!activeRepairs.some((repair) => repair.skill === repairSkill && repair.status === 'active')) {
        await tx
          .update(trainingProfiles)
          .set({
            activeRepairs: [
              ...activeRepairs,
              {
                id: `routine-${instance.id}-repair`,
                skill: repairSkill,
                severity: input.difficulty === 'too_hard' ? 0.85 : 0.7,
                reason: input.primaryError.trim(),
                status: 'active' as const,
              },
            ],
            updatedAt: new Date(),
          })
          .where(eq(trainingProfiles.playerId, playerId))
      }
    }
    await tx.insert(trainingAuditEvents).values({
      playerId,
      eventType: input.status === 'skipped' ? 'routine_skipped' : 'routine_result_recorded',
      entityType: 'routine_instance',
      entityId: String(instance.id),
      metadata: { status: input.status, skipReason: input.skipReason, xpAwarded },
    })
  })
  revalidatePath('/routines')
  revalidatePath('/')
  return persistTrainingOverview(controls)
}

export async function moveTrainingBlock(
  controls: TrainingControls,
  templateId: string,
  movedToISO: string,
) {
  const { id: playerId } = await requireOwnedPlayer()
  await persistTrainingOverview(controls)
  const movedTo = new Date(movedToISO)
  if (Number.isNaN(movedTo.getTime())) throw new Error('Choose a valid time.')
  const [session] = await db
    .select()
    .from(trainingSessions)
    .where(
      and(
        eq(trainingSessions.playerId, playerId),
        eq(trainingSessions.scheduledDate, todayISO()),
        eq(trainingSessions.algorithmVersion, ALGORITHM_VERSION),
      ),
    )
  if (!session) throw new Error('Training session not found.')
  await db
    .update(routineInstances)
    .set({ movedTo, updatedAt: new Date() })
    .where(
      and(
        eq(routineInstances.sessionId, session.id),
        eq(routineInstances.templateId, templateId),
      ),
    )
  revalidatePath('/routines')
  return { ok: true }
}

export async function adjustTrainingBlock(
  controls: TrainingControls,
  templateId: string,
  selectedMinutes: number,
): Promise<TrainingOverview> {
  const { id: playerId } = await requireOwnedPlayer()
  const overview = await persistTrainingOverview(controls)
  const block = overview.loadout.blocks.find((item) => item.templateId === templateId)
  const template = ROUTINE_BY_ID.get(templateId)
  if (!block || !template) throw new Error('Training block not found.')
  const minutes = Math.min(
    block.selectedMinutes,
    Math.max(template.minMinutes, Math.round(selectedMinutes)),
  )
  const [session] = await db
    .select()
    .from(trainingSessions)
    .where(
      and(
        eq(trainingSessions.playerId, playerId),
        eq(trainingSessions.scheduledDate, todayISO()),
        eq(trainingSessions.algorithmVersion, ALGORITHM_VERSION),
      ),
    )
  if (!session) throw new Error('Training session not found.')
  await db
    .update(routineInstances)
    .set({
      selectedMinutes: minutes,
      potentialXp: calculatePotentialTrainingXp(template, minutes),
      selectionReasons: [
        ...block.selectionReasons.filter((reason) => !reason.includes('minute')),
        `${minutes} minutes selected by the player to fit today’s constraints.`,
      ],
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(routineInstances.sessionId, session.id),
        eq(routineInstances.templateId, templateId),
      ),
    )
  revalidatePath('/routines')
  return getTrainingOverview(controls)
}

export async function substituteTrainingBlock(
  controls: TrainingControls,
  templateId: string,
  substituteId: string,
): Promise<TrainingOverview> {
  const { id: playerId } = await requireOwnedPlayer()
  const overview = await persistTrainingOverview(controls)
  const block = overview.loadout.blocks.find((item) => item.templateId === templateId)
  const template = ROUTINE_BY_ID.get(templateId)
  const substitute = ROUTINE_BY_ID.get(substituteId)
  if (!block || !template || !substitute || !template.substitutes.includes(substituteId)) {
    throw new Error('That substitution is not equivalent to the selected block.')
  }
  const compatibilityPlan = await persistTrainingOverview(controls)
  const explicitlyExcluded = compatibilityPlan.loadout.excluded.find(
    (item) => item.templateId === substituteId && !item.reason.startsWith('Lifecycle state: available'),
  )
  if (explicitlyExcluded?.reason.includes('unavailable') || explicitlyExcluded?.reason.includes('compatible')) {
    throw new Error(explicitlyExcluded.reason)
  }
  const [session] = await db
    .select()
    .from(trainingSessions)
    .where(
      and(
        eq(trainingSessions.playerId, playerId),
        eq(trainingSessions.scheduledDate, todayISO()),
        eq(trainingSessions.algorithmVersion, ALGORITHM_VERSION),
      ),
    )
  if (!session) throw new Error('Training session not found.')
  const minutes = Math.min(substitute.maxMinutes, Math.max(substitute.minMinutes, block.selectedMinutes))
  await db.transaction(async (tx) => {
    await tx
      .update(routineInstances)
      .set({
        status: 'skipped',
        result: {
          difficulty: 'appropriate',
          notes: `Substituted with ${substitute.name}.`,
          repairRequired: false,
          xpAwarded: 0,
        },
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(routineInstances.sessionId, session.id),
          eq(routineInstances.templateId, templateId),
        ),
      )
    const [existing] = await tx
      .select()
      .from(routineInstances)
      .where(
        and(
          eq(routineInstances.sessionId, session.id),
          eq(routineInstances.templateId, substituteId),
        ),
      )
    const values = {
      sessionId: session.id,
      templateId: substitute.id,
      scheduledDate: todayISO(),
      category: substitute.category,
      phase: block.phase,
      selectedMinutes: minutes,
      priorityScore: Math.round(block.priorityScore * 10),
      selectionReasons: [`Player-selected equivalent for ${template.name}.`],
      potentialXp: calculatePotentialTrainingXp(substitute, minutes),
      status: 'planned',
      updatedAt: new Date(),
    }
    if (existing) {
      await tx.update(routineInstances).set(values).where(eq(routineInstances.id, existing.id))
    } else {
      await tx.insert(routineInstances).values(values)
    }
  })
  revalidatePath('/routines')
  return getTrainingOverview(controls)
}

export async function recordExternalTrainingActivity(
  controls: TrainingControls,
  activity: ExternalActivity,
): Promise<TrainingOverview> {
  const { id: playerId } = await requireOwnedPlayer()
  if (
    activity.minutes < 5 ||
    activity.minutes > 240 ||
    activity.outcome.trim().length < 5 ||
    activity.purpose.trim().length < 3 ||
    activity.interaction.trim().length < 3
  ) {
    throw new Error('Record at least five useful minutes and a concrete outcome.')
  }
  const overview = await persistTrainingOverview(controls)
  const substitution = findExternalActivitySubstitution(activity, overview.loadout.blocks)
  const [session] = await db
    .select()
    .from(trainingSessions)
    .where(
      and(
        eq(trainingSessions.playerId, playerId),
        eq(trainingSessions.scheduledDate, todayISO()),
        eq(trainingSessions.algorithmVersion, ALGORITHM_VERSION),
      ),
    )
  if (!session) throw new Error('Training session not found.')
  const instance = substitution
    ? await db
        .select()
        .from(routineInstances)
        .where(
          and(
            eq(routineInstances.sessionId, session.id),
            eq(routineInstances.templateId, substitution.templateId),
          ),
        )
        .then((rows) => rows[0])
    : undefined
  await db.transaction(async (tx) => {
    const [external] = await tx
      .insert(externalActivities)
      .values({
        playerId,
        occurredOn: todayISO(),
        kind: activity.kind,
        skill: activity.skill,
        minutes: activity.minutes,
        outcome: activity.outcome.trim(),
        purpose: activity.purpose.trim(),
        interaction: activity.interaction.trim(),
        evidenceDescription: activity.evidenceDescription?.trim() || undefined,
        equivalenceDecision: substitution?.decision ?? 'not_equivalent',
        substitutedRoutineInstanceId: instance?.id,
      })
      .returning()
    if (instance && substitution) {
      const [dailyAward] = await tx
        .select({ total: sql<number>`coalesce(sum(${trainingXpLedger.xp}), 0)::int` })
        .from(trainingXpLedger)
        .where(
          and(
            eq(trainingXpLedger.playerId, playerId),
            eq(trainingXpLedger.awardedOn, todayISO()),
          ),
        )
      const xpAwarded = Math.min(instance.potentialXp, 20, Math.max(0, 60 - (dailyAward?.total ?? 0)))
      await tx
        .update(routineInstances)
        .set({
          status: 'completed',
          substitutedByExternalActivityId: external.id,
          result: {
            difficulty: 'appropriate',
            measuredScore: activity.measuredScore,
            notes: substitution.reason,
            repairRequired: false,
            xpAwarded,
          },
          updatedAt: new Date(),
        })
        .where(eq(routineInstances.id, instance.id))
      const [existingAward] = await tx
        .select()
        .from(trainingXpLedger)
        .where(eq(trainingXpLedger.routineInstanceId, instance.id))
      if (!existingAward && xpAwarded > 0) {
        await tx.insert(trainingXpLedger).values({
          playerId,
          routineInstanceId: instance.id,
          xp: xpAwarded,
          reason: 'Equivalent external activity with outcome',
          awardedOn: todayISO(),
        })
        await tx
          .update(player)
          .set({
            xp: sql`${player.xp} + ${xpAwarded}`,
            trainingXp: sql`${player.trainingXp} + ${xpAwarded}`,
          })
          .where(eq(player.id, playerId))
      }
    }
  })
  revalidatePath('/routines')
  revalidatePath('/')
  return getTrainingOverview(controls)
}

export async function acceptAdaptationReview(
  controls: TrainingControls,
  reviewType: 'weekly' | 'monthly',
): Promise<TrainingOverview> {
  const { id: playerId } = await requireOwnedPlayer()
  const overview = await persistTrainingOverview(controls)
  const reviewStatus = overview.reviews.find((review) => review.type === reviewType)
  if (!reviewStatus || !['available', 'due', 'overdue', 'changes_pending'].includes(reviewStatus.state)) {
    throw new Error('This review is not available yet; early repeats award no XP.')
  }
  const now = new Date()
  const periodStart =
    reviewType === 'weekly'
      ? new Date(now.getTime() - ((now.getDay() === 0 ? 7 : now.getDay()) - 1) * 86400000)
          .toISOString()
          .slice(0, 10)
      : new Date(now.getTime() - 27 * 86400000).toISOString().slice(0, 10)
  const summary = {
    world: overview.world.num,
    bottlenecks: overview.context.currentBottlenecks,
    activeRepairs: overview.context.activeRepairs,
    recentSkillLoad: overview.context.recentSkillLoad,
    bossReadiness: overview.bossReadiness,
    proposedFocus: overview.loadout.blocks.slice(0, 3).map((block) => block.templateId),
    decision: 'accepted',
  }
  const [existing] = await db
    .select()
    .from(adaptationReviews)
    .where(
      and(
        eq(adaptationReviews.playerId, playerId),
        eq(adaptationReviews.reviewType, reviewType),
        eq(adaptationReviews.periodStart, periodStart),
      ),
    )
  if (existing) {
    await db
      .update(adaptationReviews)
      .set({ summary, accepted: true, state: 'completed', completedAt: new Date() })
      .where(eq(adaptationReviews.id, existing.id))
  } else {
    const [createdReview] = await db.insert(adaptationReviews).values({
      playerId,
      reviewType,
      periodStart,
      summary,
      accepted: true,
      state: 'completed',
      completedAt: new Date(),
    }).returning({ id: adaptationReviews.id })
    const [dailyAward] = await db
      .select({ total: sql<number>`coalesce(sum(${trainingXpLedger.xp}), 0)::int` })
      .from(trainingXpLedger)
      .where(and(eq(trainingXpLedger.playerId, playerId), eq(trainingXpLedger.awardedOn, todayISO())))
    const xpAwarded = Math.min(reviewType === 'weekly' ? 2 : 3, Math.max(0, 60 - (dailyAward?.total ?? 0)))
    if (xpAwarded > 0) {
      const inserted = await db.insert(trainingXpLedger).values({
        playerId,
        xp: xpAwarded,
        reason: `${reviewType} adaptation review`,
        idempotencyKey: `review:${playerId}:${reviewType}:${periodStart}`,
        awardedOn: todayISO(),
      }).onConflictDoNothing().returning({ id: trainingXpLedger.id })
      if (inserted.length > 0) {
        await db.update(player).set({ xp: sql`${player.xp} + ${xpAwarded}`, trainingXp: sql`${player.trainingXp} + ${xpAwarded}` }).where(eq(player.id, playerId))
        await db.update(adaptationReviews).set({ xpAwarded }).where(eq(adaptationReviews.id, createdReview.id))
      }
    }
  }
  revalidatePath('/routines')
  return getTrainingOverview(controls)
}
