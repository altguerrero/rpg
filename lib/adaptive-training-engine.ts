import type {
  AdaptiveLoadout,
  BossReadiness,
  BossReadinessInput,
  CognitiveLoad,
  ExternalActivity,
  ExternalSubstitution,
  PlannedTrainingBlock,
  PriorityWeights,
  RoutineCategory,
  RoutineResult,
  RoutineState,
  RoutineTemplate,
  TrainingContext,
  TrainingControls,
  XpBreakdown,
} from './training-types.ts'

export const ALGORITHM_VERSION = 'adaptive-training-v1.0.0'

export const DEFAULT_PRIORITY_WEIGHTS: PriorityWeights = {
  worldRelevance: 34,
  bottleneckSeverity: 22,
  repairUrgency: 28,
  maintenanceUrgency: 18,
  transferNeed: 16,
  bossPreparationValue: 14,
  userPreference: 8,
  recentRepetition: 10,
  skillFatigue: 18,
  toolFatigue: 7,
  incompatibilityPenalty: 1000,
}

const CATEGORY_ORDER: RoutineCategory[] = [
  'maintenance',
  'world_focus',
  'repair',
  'transfer',
  'optional',
  'administration',
]

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value))
}

function roundMinutes(value: number, administration = false) {
  if (administration) return Math.max(1, Math.round(value))
  return Math.max(5, Math.round(value / 5) * 5)
}

function worldWeight(template: RoutineTemplate, world: number) {
  return clamp(template.worldWeights[world] ?? 0)
}

function matchingBottleneck(context: TrainingContext, skill: string) {
  return context.currentBottlenecks.find((item) => item.skill === skill)
}

function matchingRepair(context: TrainingContext, skill: string) {
  return context.activeRepairs.find(
    (item) => item.status === 'active' && item.skill === skill,
  )
}

function recentFor(template: RoutineTemplate, context: TrainingContext) {
  return context.recentSessions.filter(
    (session) =>
      session.templateId === template.id ||
      session.skill === template.skill ||
      session.tool === template.tool,
  )
}

export function deriveRoutineState(
  template: RoutineTemplate,
  context: TrainingContext,
): RoutineState {
  if (template.state === 'retired') return 'retired'
  if (context.currentWorldNumber < template.unlockWorld) return 'locked'
  if (
    template.retireAfterWorld !== undefined &&
    context.currentWorldNumber > template.retireAfterWorld
  ) {
    return 'retired'
  }
  if (worldWeight(template, context.currentWorldNumber) <= 0) return 'locked'

  const bottleneck = matchingBottleneck(context, template.skill)
  const repair = matchingRepair(context, template.skill)
  if (template.category === 'repair') {
    return repair || (bottleneck?.severity ?? 0) >= 0.65 ? 'repair' : 'dormant'
  }

  if (template.category === 'maintenance') {
    const masteryRelevant = template.masteryLinks.some((mastery) =>
      context.unlockedMasteries.includes(mastery),
    )
    const recentLoad = context.recentSkillLoad[template.skill] ?? 0
    const stable =
      masteryRelevant &&
      !bottleneck &&
      context.dueReviews <= 0 &&
      recentLoad >= template.idealMinutes * Math.max(1, template.minWeeklyFrequency)
    return stable ? 'dormant' : 'maintenance'
  }

  if (template.category === 'world_focus') return 'core'
  if (template.category === 'transfer') return 'transfer'
  return 'available'
}

function isCompatible(template: RoutineTemplate, context: TrainingContext) {
  if (template.speakingRequired && !context.canSpeakOutLoud) {
    return 'Speaking is unavailable in the current conditions.'
  }
  const deviceCompatible =
    context.device === 'any' ||
    template.compatibleDevices.includes('any') ||
    template.compatibleDevices.includes(context.device)
  if (!deviceCompatible) return `Not compatible with ${context.device}.`
  if (!template.compatibleEnvironments.includes(context.environment)) {
    return `Not compatible with a ${context.environment} environment.`
  }
  if (!template.compatibleEnergyLevels.includes(context.energyLevel)) {
    return `Not suitable for ${context.energyLevel} energy.`
  }
  if (template.requiresComprehendedSource) {
    const understoodSource = context.recentSessions.some(
      (session) =>
        ['listening', 'reading'].includes(session.skill) &&
        session.status === 'completed' &&
        (session.measuredScore ?? 0) >= 70,
    )
    if (!understoodSource) return 'Requires a source that was already understood.'
  }
  return null
}

export function scoreRoutine(
  template: RoutineTemplate,
  context: TrainingContext,
  weights: PriorityWeights = DEFAULT_PRIORITY_WEIGHTS,
) {
  const incompatibility = isCompatible(template, context)
  if (incompatibility) return -weights.incompatibilityPenalty

  const bottleneck = matchingBottleneck(context, template.skill)
  const repair = matchingRepair(context, template.skill)
  const recent = recentFor(template, context)
  const exactRepeats = recent.filter((session) => session.templateId === template.id).length
  const toolRepeats = recent.filter((session) => session.tool === template.tool).length
  const maintenanceUrgency =
    template.category === 'maintenance'
      ? clamp(context.dueReviews / 40 + (bottleneck?.severity ?? 0))
      : 0
  const transferNeed =
    template.category === 'transfer'
      ? clamp(0.35 + context.bossReadiness * 0.65)
      : 0
  const preferred = context.userPreferences.preferredTools?.includes(template.tool) ? 1 : 0
  const disliked = context.userPreferences.dislikedActivities?.includes(template.id) ? 1 : 0
  const fatigue = clamp(context.fatigueBySkill[template.skill] ?? 0)

  return (
    worldWeight(template, context.currentWorldNumber) * weights.worldRelevance +
    (bottleneck?.severity ?? 0) * weights.bottleneckSeverity +
    (repair?.severity ?? 0) * weights.repairUrgency +
    maintenanceUrgency * weights.maintenanceUrgency +
    transferNeed * weights.transferNeed +
    (template.bossPreparationValue ?? 0) * context.bossReadiness *
      weights.bossPreparationValue +
    preferred * weights.userPreference -
    disliked * weights.userPreference * 1.5 -
    Math.min(1.5, exactRepeats * 0.45) * weights.recentRepetition -
    fatigue * weights.skillFatigue -
    Math.min(1, toolRepeats * 0.25) * weights.toolFatigue
  )
}

function reasonsFor(
  template: RoutineTemplate,
  context: TrainingContext,
  state: RoutineState,
  plannedMinutes: number,
) {
  const reasons: string[] = []
  const bottleneck = matchingBottleneck(context, template.skill)
  const repair = matchingRepair(context, template.skill)
  if (state === 'core') {
    reasons.push(`World ${context.currentWorldNumber} makes ${template.skill} a current campaign focus.`)
  }
  if (state === 'maintenance') {
    reasons.push(
      context.dueReviews > 0
        ? `${context.dueReviews} due reviews create a bounded maintenance need.`
        : `This preserves an earlier mastery without repeating its full world.`,
    )
  }
  if (bottleneck) {
    reasons.push(
      `${template.skill} is a current bottleneck (${Math.round(bottleneck.severity * 100)}% severity): ${bottleneck.reason}`,
    )
  }
  if (repair) reasons.push(`An active repair requires a measured retry: ${repair.reason}`)
  if (state === 'transfer') {
    reasons.push('Transfer is needed to prove the skill works in unfamiliar material or situations.')
  }
  if (context.bossReadiness >= 0.65 && (template.bossPreparationValue ?? 0) > 0) {
    reasons.push('Boss Readiness is close enough that simulation and evidence have extra value.')
  }
  if (context.energyLevel === 'low') {
    reasons.push('The duration and cognitive load were reduced for low energy without an XP penalty.')
  }
  if (context.dueReviews >= 100 && template.tool === 'Anki') {
    reasons.push('The review queue is excessive, so this block is capped and should trigger a load audit.')
  }
  reasons.push(
    `${plannedMinutes} minutes fits the block’s ${template.minMinutes}–${template.maxMinutes} minute useful range.`,
  )
  return reasons.slice(0, 4)
}

function maxBlocksFor(minutes: number) {
  if (minutes <= 10) return 2
  if (minutes <= 20) return 3
  if (minutes <= 45) return 4
  if (minutes <= 90) return 6
  if (minutes <= 120) return 7
  if (minutes <= 180) return 8
  return 9
}

function usefulBudget(context: TrainingContext) {
  const budget = clamp(Math.round(context.availableMinutes), 10, 240)
  if (budget <= 120) return budget
  const cap = context.energyLevel === 'low' ? 90 : context.energyLevel === 'medium' ? 150 : 180
  return Math.min(budget, cap)
}

function categoryAllocationWeight(category: RoutineCategory, hasRepair: boolean) {
  if (category === 'world_focus') return hasRepair ? 0.48 : 0.57
  if (category === 'maintenance') return 0.16
  if (category === 'repair') return hasRepair ? 0.18 : 0
  if (category === 'transfer') return 0.22
  if (category === 'administration') return 0.03
  return 0.08
}

function selectCandidates(
  candidates: Array<{ template: RoutineTemplate; state: RoutineState; score: number }>,
  context: TrainingContext,
) {
  const selected: typeof candidates = []
  const maxBlocks = maxBlocksFor(context.availableMinutes)
  const add = (candidate: (typeof candidates)[number] | undefined) => {
    if (!candidate || selected.some((item) => item.template.id === candidate.template.id)) return
    selected.push(candidate)
  }
  const best = (category: RoutineCategory) =>
    candidates
      .filter((candidate) => candidate.template.category === category)
      .sort((a, b) => b.score - a.score)[0]

  const urgentMaintenance = candidates
    .filter((candidate) => candidate.template.category === 'maintenance')
    .sort((a, b) => b.score - a.score)[0]
  if (urgentMaintenance && (context.dueReviews > 0 || context.availableMinutes >= 30)) {
    add(urgentMaintenance)
  }
  add(best('world_focus'))
  if (context.activeRepairs.some((repair) => repair.status === 'active')) add(best('repair'))
  add(best('transfer'))

  const sorted = [...candidates].sort((a, b) => b.score - a.score)
  const reserveAdministrationSlot =
    context.availableMinutes >= 30 && candidates.some((candidate) => candidate.template.category === 'administration')
  const contentBlockLimit = reserveAdministrationSlot ? Math.max(1, maxBlocks - 1) : maxBlocks
  for (const candidate of sorted) {
    if (selected.length >= contentBlockLimit) break
    if (candidate.template.category === 'administration') continue
    const lineageRepeats = selected.filter(
      (item) => item.template.lineageId === candidate.template.lineageId,
    ).length
    const toolRepeats = selected.filter((item) => item.template.tool === candidate.template.tool).length
    if (lineageRepeats >= 1 || toolRepeats >= 2) continue
    if (candidate.score < 3) continue
    add(candidate)
  }

  if (reserveAdministrationSlot && selected.length < maxBlocks) add(best('administration'))
  return selected.slice(0, maxBlocks)
}

function allocateMinutes(
  selected: Array<{ template: RoutineTemplate; state: RoutineState; score: number }>,
  context: TrainingContext,
) {
  const target = usefulBudget(context)
  const adminCap = Math.floor(context.availableMinutes * 0.05)
  let working = selected.map((candidate) => ({
    ...candidate,
    minutes:
      candidate.template.category === 'administration'
        ? Math.min(candidate.template.minMinutes, adminCap)
        : candidate.template.minMinutes,
  }))
  working = working.filter((candidate) => candidate.minutes > 0)

  while (working.reduce((sum, item) => sum + item.minutes, 0) > target) {
    const worldFocusCount = working.filter(
      (item) => item.template.category === 'world_focus',
    ).length
    const removable = [...working]
      .filter(
        (item) => item.template.category !== 'world_focus' || worldFocusCount > 1,
      )
      .sort((a, b) => a.score - b.score)[0]
    if (!removable) break
    working = working.filter((item) => item.template.id !== removable.template.id)
  }

  const hasRepair = working.some((item) => item.template.category === 'repair')
  const desired = new Map<string, number>()
  const totalWeight = working.reduce(
    (sum, item) => sum + categoryAllocationWeight(item.template.category, hasRepair),
    0,
  )
  for (const item of working) {
    const admin = item.template.category === 'administration'
    const share = categoryAllocationWeight(item.template.category, hasRepair) / totalWeight
    let minutes = roundMinutes(target * share, admin)
    if (context.energyLevel === 'low' && item.template.cognitiveLoad === 'high') {
      minutes = Math.min(minutes, item.template.minMinutes)
    }
    if (context.dueReviews >= 100 && item.template.tool === 'Anki') {
      minutes = Math.min(minutes, 20)
    }
    const max = admin
      ? Math.min(item.template.maxMinutes, adminCap)
      : item.template.maxMinutes
    desired.set(item.template.id, clamp(minutes, item.template.minMinutes, max))
  }

  for (const item of working) {
    item.minutes = Math.max(item.minutes, desired.get(item.template.id) ?? item.minutes)
  }

  const stepFor = (item: (typeof working)[number]) =>
    item.template.category === 'administration' ? 1 : 5
  while (working.reduce((sum, item) => sum + item.minutes, 0) > target) {
    const reducible = [...working]
      .filter((item) => item.minutes - stepFor(item) >= item.template.minMinutes)
      .sort((a, b) => a.score - b.score)[0]
    if (reducible) {
      reducible.minutes -= stepFor(reducible)
      continue
    }
    const worldFocusCount = working.filter(
      (item) => item.template.category === 'world_focus',
    ).length
    const removable = [...working]
      .filter(
        (item) => item.template.category !== 'world_focus' || worldFocusCount > 1,
      )
      .sort((a, b) => a.score - b.score)[0]
    if (!removable) break
    working = working.filter((item) => item.template.id !== removable.template.id)
  }
  while (working.reduce((sum, item) => sum + item.minutes, 0) < target) {
    const currentTotal = working.reduce((sum, item) => sum + item.minutes, 0)
    const expandable = [...working]
      .filter((item) => {
        const step = stepFor(item)
        const adminMax = Math.min(item.template.maxMinutes, adminCap)
        const max = item.template.category === 'administration' ? adminMax : item.template.maxMinutes
        return item.minutes + step <= max && currentTotal + step <= target
      })
      .sort((a, b) => b.score - a.score)[0]
    if (!expandable) break
    expandable.minutes += stepFor(expandable)
  }
  return working
}

function orderForCognitiveLoad<T extends { template: RoutineTemplate; score: number }>(items: T[]) {
  const categorySorted = [...items].sort((a, b) => {
    const category = CATEGORY_ORDER.indexOf(a.template.category) - CATEGORY_ORDER.indexOf(b.template.category)
    return category || b.score - a.score
  })
  const result: T[] = []
  const remaining = [...categorySorted]
  while (remaining.length > 0) {
    const lastTwoHigh = result.slice(-2).every((item) => item.template.cognitiveLoad === 'high')
    const index = lastTwoHigh
      ? remaining.findIndex((item) => item.template.cognitiveLoad !== 'high')
      : 0
    if (index === -1) break
    result.push(remaining.splice(index, 1)[0])
  }
  return result
}

function phaseFor(
  totalAvailable: number,
  sessionMode: TrainingContext['sessionMode'],
  elapsed: number,
  blockMinutes: number,
): PlannedTrainingBlock['phase'] {
  if (totalAvailable >= 180) {
    if (elapsed < 70) return 'morning'
    if (elapsed < 145) return 'afternoon'
    return 'closing'
  }
  if (totalAvailable >= 120 || sessionMode === 'split') {
    return elapsed + blockMinutes <= 60 ? 'phase_one' : 'phase_two'
  }
  return 'single'
}

export function calculatePotentialTrainingXp(
  template: RoutineTemplate,
  selectedMinutes: number,
  recentExactRepeats = 0,
) {
  const durationFactor = clamp(Math.sqrt(selectedMinutes / template.idealMinutes), 0.55, 1.3)
  const repetitionFactor = [1, 0.75, 0.5, 0.25][Math.min(3, recentExactRepeats)]
  const administrationCap = template.category === 'administration' ? 3 : Number.POSITIVE_INFINITY
  return Math.max(
    0,
    Math.min(
      template.dailyXpCap ?? 25,
      administrationCap,
      Math.round(template.xpBase * durationFactor * repetitionFactor),
    ),
  )
}

export function calculateAwardedTrainingXp(
  potentialXp: number,
  status: 'completed' | 'partial' | 'skipped',
  result: Omit<RoutineResult, 'xpAwarded'>,
) {
  return calculateTrainingXpBreakdown(potentialXp, status, result).total
}

export function calculateTrainingXpBreakdown(
  potentialXp: number,
  status: 'completed' | 'partial' | 'skipped',
  result: Omit<RoutineResult, 'xpAwarded' | 'xpBreakdown'>,
  remainingDailyXp = Number.POSITIVE_INFINITY,
): XpBreakdown {
  if (status === 'skipped') {
    return {
      completedCore: 0,
      evidenceBonus: 0,
      feedbackRetryBonus: 0,
      repetitionAdjustment: 0,
      capAdjustment: 0,
      total: 0,
      explanation: 'Skipped blocks award no XP and apply no automatic penalty.',
    }
  }
  const completionFactor = status === 'partial' ? 0.5 : 1
  const difficultyFactor =
    result.difficulty === 'too_easy' ? 0.65 : result.difficulty === 'too_hard' ? 0.8 : 1
  const completedCore = Math.max(0, Math.round(potentialXp * completionFactor * difficultyFactor))
  const evidenceBonus = result.evidenceProvided ? Math.min(3, Math.ceil(potentialXp * 0.1)) : 0
  const feedbackRetryBonus =
    result.feedbackReceived && result.retried ? Math.min(3, Math.ceil(potentialXp * 0.12)) : 0
  const preCap = completedCore + evidenceBonus + feedbackRetryBonus
  const capAdjustment = -Math.max(0, preCap - Math.max(0, remainingDailyXp))
  const total = Math.max(0, preCap + capAdjustment)
  return {
    completedCore,
    evidenceBonus,
    feedbackRetryBonus,
    repetitionAdjustment: 0,
    capAdjustment,
    total,
    explanation:
      status === 'partial'
        ? 'Partial completion earns proportional core XP; evidence and verified retry can add bounded value.'
        : 'Awarded XP is recalculated from completion, evidence, verified retry and the daily cap.',
  }
}

export function splitBlockMinutes(totalMinutes: number, mode: 'minimum_later' | 'morning_evening') {
  if (totalMinutes < 30) return null
  const first =
    mode === 'minimum_later'
      ? Math.max(10, Math.min(20, Math.floor(totalMinutes / 3 / 5) * 5))
      : Math.floor(totalMinutes / 2 / 5) * 5
  return [first, totalMinutes - first] as const
}

export function comparePlanImpact(
  blocks: PlannedTrainingBlock[],
  current: TrainingControls,
  draft: TrainingControls,
) {
  const environmentChanged =
    current.canSpeakOutLoud !== draft.canSpeakOutLoud ||
    current.environment !== draft.environment ||
    current.device !== draft.device ||
    current.energyLevel !== draft.energyLevel
  const timeChanged = current.availableMinutes !== draft.availableMinutes
  const affectedTemplateIds = blocks
    .filter((block) => block.status === 'planned' && (environmentChanged || timeChanged))
    .map((block) => block.templateId)
  return {
    changed: affectedTemplateIds.length > 0,
    affectedTemplateIds,
    preservedTemplateIds: blocks
      .filter((block) => block.status !== 'planned')
      .map((block) => block.templateId),
    explanation:
      affectedTemplateIds.length === 0
        ? 'The draft conditions do not affect unresolved blocks.'
        : `${affectedTemplateIds.length} planned block${affectedTemplateIds.length === 1 ? '' : 's'} may no longer be the best fit. Nothing changes until you choose.`,
  }
}

export function buildAdaptiveLoadout(
  templates: RoutineTemplate[],
  context: TrainingContext,
  weights: PriorityWeights = DEFAULT_PRIORITY_WEIGHTS,
): AdaptiveLoadout {
  const normalizedContext: TrainingContext = {
    ...context,
    availableMinutes: clamp(Math.round(context.availableMinutes), 10, 240),
    bossReadiness: clamp(context.bossReadiness),
  }
  const excluded: AdaptiveLoadout['excluded'] = []
  const candidates: Array<{ template: RoutineTemplate; state: RoutineState; score: number }> = []

  for (const template of templates) {
    if (template.cadence !== 'adaptive') continue
    const state = deriveRoutineState(template, normalizedContext)
    const incompatibility = isCompatible(template, normalizedContext)
    if (['locked', 'retired', 'dormant'].includes(state)) {
      excluded.push({ templateId: template.id, name: template.name, reason: `Lifecycle state: ${state}.` })
      continue
    }
    if (incompatibility) {
      excluded.push({ templateId: template.id, name: template.name, reason: incompatibility })
      continue
    }
    candidates.push({ template, state, score: scoreRoutine(template, normalizedContext, weights) })
  }

  const selected = orderForCognitiveLoad(
    allocateMinutes(selectCandidates(candidates, normalizedContext), normalizedContext),
  )
  let elapsed = 0
  const blocks: PlannedTrainingBlock[] = selected.map((item, index) => {
    const repeatCount = normalizedContext.recentSessions.filter(
      (session) => session.templateId === item.template.id,
    ).length
    const phase = phaseFor(
      normalizedContext.availableMinutes,
      normalizedContext.sessionMode,
      elapsed,
      item.minutes,
    )
    elapsed += item.minutes
    return {
      id: `${ALGORITHM_VERSION}:${item.template.id}:${index}`,
      templateId: item.template.id,
      lineageId: item.template.lineageId,
      name: item.template.name,
      description: item.template.description,
      tool: item.template.tool,
      skill: item.template.skill,
      category: item.template.category,
      state: item.state,
      phase,
      selectedMinutes: item.minutes,
      priorityScore: Math.round(item.score * 10) / 10,
      selectionReasons: reasonsFor(
        item.template,
        normalizedContext,
        item.state,
        item.minutes,
      ),
      completionCriterion: item.template.completionCriterion,
      evidenceType: item.template.evidenceType,
      potentialXp: calculatePotentialTrainingXp(item.template, item.minutes, repeatCount),
      cognitiveLoad: item.template.cognitiveLoad,
      alternatives: item.template.substitutes,
      status: 'planned',
      flexibility:
        item.minutes >= 30
          ? 'Can be split into two parts without changing total time or XP.'
          : 'Keep as one short block; reduce or substitute it if conditions change.',
    }
  })
  const plannedMinutes = blocks.reduce((sum, block) => sum + block.selectedMinutes, 0)
  const unusedMinutes = normalizedContext.availableMinutes - plannedMinutes
  const categoryAllocation = CATEGORY_ORDER.map((category) => {
    const minutes = blocks
      .filter((block) => block.category === category)
      .reduce((sum, block) => sum + block.selectedMinutes, 0)
    return {
      category,
      minutes,
      percentage: plannedMinutes === 0 ? 0 : Math.round((minutes / plannedMinutes) * 100),
    }
  }).filter((allocation) => allocation.minutes > 0)

  return {
    algorithmVersion: ALGORITHM_VERSION,
    generatedAt: new Date().toISOString(),
    availableMinutes: normalizedContext.availableMinutes,
    plannedMinutes,
    unusedMinutes,
    optionalExpansionMinutes: unusedMinutes >= 15 ? Math.min(30, unusedMinutes) : 0,
    unusedReason:
      unusedMinutes <= 0
        ? 'The useful recommendation uses the full available window.'
        : normalizedContext.availableMinutes > 180
          ? 'Recovery margin: more work would exceed today’s useful training ceiling.'
          : 'Extra practice would add little value under the current priority and repetition limits.',
    learningBlockCount: blocks.filter((block) => block.category !== 'administration').length,
    administrationBlockCount: blocks.filter((block) => block.category === 'administration').length,
    isSplit: blocks.some((block) => block.phase !== 'single'),
    blocks,
    excluded: excluded.slice(0, 12),
    categoryAllocation,
    explanation:
      plannedMinutes === 0
        ? 'No compatible high-value block exists for the current constraints. Change a constraint or record an external activity.'
        : `${blocks.length} high-value blocks selected for World ${normalizedContext.currentWorldNumber}; ${normalizedContext.availableMinutes - plannedMinutes} minutes remain intentionally unfilled.`,
  }
}

export function calculateBossReadiness(input: BossReadinessInput): BossReadiness {
  const questCoverage =
    input.requiredQuestsTotal === 0
      ? 0
      : input.requiredQuestsCompleted / input.requiredQuestsTotal
  const recentPerformance =
    input.recentMeasuredScores.length === 0
      ? 0
      : input.recentMeasuredScores.reduce((sum, score) => sum + score, 0) /
        input.recentMeasuredScores.length /
        100
  const repairHealth = clamp(1 - input.criticalRepairs * 0.35)
  const transfer = clamp(input.transferEvidenceCount / 3)
  const retention = clamp((input.retentionScore ?? 0) / 100)
  const coverage = clamp(input.skillCoverage)
  const fatigueHealth = clamp(1 - input.fatigue)
  const evidenceHealth = clamp(1 - input.missingEvidence.length * 0.15)
  const component = (
    id: string,
    label: string,
    value: number,
    weight: number,
    explanation: string,
    action?: BossReadiness['factors'][number]['action'],
  ): BossReadiness['factors'][number] => ({
    id,
    label,
    value,
    weight,
    status: value >= 0.9 ? 'ready' : value >= 0.7 ? 'on_track' : value >= 0.45 ? 'needs_attention' : 'blocked',
    explanation,
    action,
  })
  const factors = [
    component('quests', 'Required quests', questCoverage, 0.25, `${input.requiredQuestsCompleted} of ${input.requiredQuestsTotal} required quests are complete.`, { type: 'view_quests', label: 'View quests', href: '/quests' }),
    component('results', 'Recent measured results', recentPerformance, 0.2, input.recentMeasuredScores.length ? `Recent measured average is ${Math.round(recentPerformance * 100)}%.` : 'No recent measured result is available.', { type: 'review_result', label: 'Review results', href: '/routines#history' }),
    component('repairs', 'Critical repairs resolved', repairHealth, 0.18, input.criticalRepairs ? `${input.criticalRepairs} critical repair${input.criticalRepairs === 1 ? '' : 's'} remain active.` : 'No critical repair is active.', { type: 'activate_repair', label: 'Open repairs', href: '/routines#plan' }),
    component('transfer', 'Transfer evidence', transfer, 0.13, `${input.transferEvidenceCount} transfer evidence item${input.transferEvidenceCount === 1 ? '' : 's'} recorded; target is 3.`, { type: 'start_transfer', label: 'Start transfer', href: '/routines#plan' }),
    component('retention', 'Retention', retention, 0.08, input.retentionScore === undefined ? 'Retention has not been measured yet.' : `Retention score is ${Math.round(retention * 100)}%.`, { type: 'schedule_retention', label: 'Schedule retention', href: '/routines#reviews' }),
    component('coverage', 'Skill coverage', coverage, 0.08, `Current world skill coverage is ${Math.round(coverage * 100)}%.`),
    component('fatigue', 'Fatigue health', fatigueHealth, 0.04, `Fatigue health contributes ${Math.round(fatigueHealth * 100)}%; higher is better.`),
    component('evidence', 'Evidence coverage', evidenceHealth, 0.04, input.missingEvidence.length ? `${input.missingEvidence.length} required evidence item${input.missingEvidence.length === 1 ? '' : 's'} missing.` : 'Required evidence is present.', { type: 'add_evidence', label: 'Add evidence', href: '/evidence' }),
  ]
  const rawScore = factors.reduce((sum, factor) => sum + factor.value * factor.weight, 0)
  const score = Math.round(clamp(rawScore) * 100)
  const blockers: string[] = []
  if (questCoverage < 1) blockers.push('Required main quests are still incomplete.')
  if (input.criticalRepairs > 0) blockers.push('Critical repairs remain active.')
  if (transfer < 0.67) blockers.push('More transfer evidence is required.')
  if (recentPerformance < 0.75) blockers.push('Recent measured performance is below the readiness threshold.')
  blockers.push(...input.missingEvidence.map((item) => `Missing evidence: ${item}`))
  const status = score >= 80 && blockers.length === 0 ? 'ready' : score >= 60 ? 'almost_ready' : 'not_ready'
  const recommendedActions = blockers.length > 0
    ? blockers.map((blocker) => blocker.replace(/\.$/, ''))
    : ['Schedule the Boss Fight when energy and conditions support a valid attempt']
  return { score, status, blockers, recommendedActions, factors, lastCalculatedAt: new Date().toISOString() }
}

export function findExternalActivitySubstitution(
  activity: ExternalActivity,
  blocks: PlannedTrainingBlock[],
): ExternalSubstitution | null {
  const match = [...blocks]
    .filter((block) => block.skill === activity.skill || block.skill === 'communication')
    .sort((a, b) => b.priorityScore - a.priorityScore)
    .find((block) => {
      const enoughPractice = activity.minutes >= Math.max(5, block.selectedMinutes * 0.6)
      const evidenceSatisfied = !block.evidenceType || activity.evidenceProvided
      return enoughPractice && evidenceSatisfied && activity.outcome.trim().length >= 5
    })
  if (!match) return null
  return {
    blockId: match.id,
    templateId: match.templateId,
    equivalent: true,
    decision: activity.minutes >= match.selectedMinutes ? 'complete' : 'partial',
    reason: `The external ${activity.kind} trained ${activity.skill} for ${activity.minutes} minutes with a recorded outcome${activity.evidenceProvided ? ' and evidence' : ''}.`,
  }
}

export function isWorldUnlockedByCampaignEvidence(
  worldNumber: number,
  previousWorld: { requiredQuestsComplete: boolean; bossesDefeated: boolean } | null,
  trainingXp: number,
) {
  void trainingXp
  if (worldNumber <= 1) return true
  return Boolean(previousWorld?.requiredQuestsComplete && previousWorld.bossesDefeated)
}

export function hasMoreThanTwoHighLoadBlocksInARow(
  blocks: Array<{ cognitiveLoad: CognitiveLoad }>,
) {
  return blocks.some(
    (block, index) =>
      index >= 2 &&
      block.cognitiveLoad === 'high' &&
      blocks[index - 1].cognitiveLoad === 'high' &&
      blocks[index - 2].cognitiveLoad === 'high',
  )
}
