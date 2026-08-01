export type RoutineBlock =
  | 'review'
  | 'pronunciation'
  | 'listening'
  | 'speaking'
  | 'reading'
  | 'vocabulary'
  | 'writing'
  | 'grammar'
  | 'reflection'

export interface PlannerRoutine {
  id: number
  name: string
  description: string
  tool: string
  minutes: number
  xp: number
  completedToday: boolean
  attributeKey?: string | null
  attributeValue?: number
}

export interface PlannedRoutine extends PlannerRoutine {
  block: RoutineBlock
  plannedMinutes: number
  included: boolean
  priority: number
  reason: string
}

export interface DailyPlan {
  availableMinutes: number
  plannedMinutes: number
  routines: PlannedRoutine[]
  plannedCount: number
  headline: string
}

const BLOCK_WEIGHTS: Record<RoutineBlock, number> = {
  review: 1.55,
  pronunciation: 1.35,
  speaking: 1.2,
  listening: 1.1,
  vocabulary: 1,
  reading: 0.95,
  grammar: 0.9,
  writing: 0.85,
  reflection: 0.45,
}

const BLOCK_LABELS: Record<RoutineBlock, string> = {
  review: 'active recall',
  pronunciation: 'sound training',
  listening: 'comprehensible input',
  speaking: 'real output',
  reading: 'meaningful input',
  vocabulary: 'high-frequency words',
  writing: 'written production',
  grammar: 'grammar in context',
  reflection: 'feedback loop',
}

const BLOCK_ORDER: RoutineBlock[] = [
  'review',
  'pronunciation',
  'listening',
  'speaking',
  'reading',
  'vocabulary',
  'grammar',
  'writing',
  'reflection',
]

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

/**
 * Classifies existing database routines without requiring a schema migration.
 * New routines can still be added later with an explicit block field.
 */
export function classifyRoutine(routine: PlannerRoutine): RoutineBlock {
  const text = normalize(`${routine.name} ${routine.description} ${routine.tool}`)

  if (/anki|review|flashcard|recall|spaced/.test(text)) return 'review'
  if (/pronunciation|shadowing|shadow/.test(text)) return 'pronunciation'
  if (/listening|immersion|podcast|audio/.test(text)) return 'listening'
  if (/speaking|conversation|speak|voice/.test(text)) return 'speaking'
  if (/reading|read/.test(text)) return 'reading'
  if (/sentence|vocabulary|vocab|word|phrase|mining/.test(text)) return 'vocabulary'
  if (/writing|write|production|essay/.test(text)) return 'writing'
  if (/grammar|syntax|audit|structure|conjugation/.test(text)) return 'grammar'
  if (/quest|log|evidence|reflect|review progress/.test(text)) return 'reflection'

  return routine.attributeKey === 'speaking' ? 'speaking' : 'listening'
}

function roundToFive(value: number) {
  return Math.max(5, Math.round(value / 5) * 5)
}

function maxTasksFor(minutes: number, candidateCount: number) {
  const max =
    minutes <= 10
      ? 1
      : minutes <= 20
        ? 3
        : minutes <= 35
          ? 4
          : minutes <= 50
            ? 5
            : 7
  return Math.min(candidateCount, max)
}

function preferredBlocksFor(minutes: number): RoutineBlock[] {
  if (minutes <= 10) return ['review', 'pronunciation']
  if (minutes <= 20) return ['review', 'pronunciation', 'listening']
  if (minutes <= 35) return ['review', 'pronunciation', 'listening', 'speaking']
  if (minutes <= 50) {
    return ['review', 'pronunciation', 'listening', 'speaking', 'reading', 'vocabulary']
  }
  return BLOCK_ORDER
}

function priorityFor(routine: PlannerRoutine, block: RoutineBlock) {
  const weaknessBoost =
    routine.attributeValue !== undefined && routine.attributeValue < 35 ? 1.2 : 1
  const xpBoost = Math.min(1.12, 0.94 + routine.xp / 1000)
  return BLOCK_WEIGHTS[block] * weaknessBoost * xpBoost
}

function reasonFor(
  block: RoutineBlock,
  routine: PlannerRoutine,
  plannedMinutes: number,
) {
  if (routine.attributeValue !== undefined && routine.attributeValue < 35) {
    return `Extra focus: your linked attribute is still developing.`
  }
  if (block === 'review') {
    return 'Daily anchor: effortful recall protects long-term memory.'
  }
  if (block === 'pronunciation') {
    return 'Foundation block: train the sound map before adding more input.'
  }
  if (plannedMinutes > routine.minutes) {
    return `Expanded block: ${BLOCK_LABELS[block]} has room in today’s budget.`
  }
  return `Balanced mix: ${BLOCK_LABELS[block]}.`
}

/**
 * Builds a time-boxed daily plan. It protects a small core first, then spends
 * remaining five-minute chunks according to learning priority and weakness.
 */
export function buildDailyPlan(
  routines: PlannerRoutine[],
  requestedMinutes: number,
): DailyPlan {
  const safeMinutes = Number.isFinite(requestedMinutes) ? requestedMinutes : 30
  const availableMinutes = Math.min(240, Math.max(5, roundToFive(safeMinutes)))
  const candidates = routines
    .filter((routine) => !routine.completedToday)
    .map((routine) => {
      const block = classifyRoutine(routine)
      return {
        routine,
        block,
        priority: priorityFor(routine, block),
      }
    })
    .sort((a, b) => b.priority - a.priority || a.routine.id - b.routine.id)

  const maxTasks = maxTasksFor(availableMinutes, candidates.length)
  const preferredBlocks = preferredBlocksFor(availableMinutes)
  const selected: typeof candidates = []
  const selectedIds = new Set<number>()

  for (const block of preferredBlocks) {
    const candidate = candidates.find(
      (item) => item.block === block && !selectedIds.has(item.routine.id),
    )
    if (!candidate) continue
    selected.push(candidate)
    selectedIds.add(candidate.routine.id)
    if (selected.length >= maxTasks) break
  }

  for (const candidate of candidates) {
    if (selected.length >= maxTasks) break
    if (selectedIds.has(candidate.routine.id)) continue
    selected.push(candidate)
    selectedIds.add(candidate.routine.id)
  }

  const planned = new Map(selected.map((item) => [item.routine.id, 5]))
  let remaining = availableMinutes - selected.length * 5

  const capacityFor = (routine: PlannerRoutine) =>
    Math.max(5, roundToFive(Math.max(routine.minutes, routine.minutes * 1.5)))

  while (remaining >= 5 && selected.length > 0) {
    const targetWeight = selected.reduce((sum, item) => sum + item.priority, 0)
    const next = selected
      .filter((item) => (planned.get(item.routine.id) ?? 0) < capacityFor(item.routine))
      .sort((a, b) => {
        const aTarget = (availableMinutes * a.priority) / targetWeight
        const bTarget = (availableMinutes * b.priority) / targetWeight
        const aGap = aTarget - (planned.get(a.routine.id) ?? 0)
        const bGap = bTarget - (planned.get(b.routine.id) ?? 0)
        return bGap - aGap || b.priority - a.priority
      })[0]

    if (!next) break
    planned.set(next.routine.id, (planned.get(next.routine.id) ?? 0) + 5)
    remaining -= 5
  }

  const plannedRoutines = routines.map((routine) => {
    const block = classifyRoutine(routine)
    const plannedMinutes = routine.completedToday ? 0 : planned.get(routine.id) ?? 0
    const selectedRoutine = selected.find((item) => item.routine.id === routine.id)
    const priority = selectedRoutine?.priority ?? priorityFor(routine, block)

    return {
      ...routine,
      block,
      plannedMinutes,
      included: plannedMinutes > 0,
      priority,
      reason: routine.completedToday
        ? 'Complete: keep the block in maintenance mode.'
        : plannedMinutes > 0
          ? reasonFor(block, routine, plannedMinutes)
          : 'Reserve block: use it when you have extra time or energy.',
    }
  })

  const plannedMinutes = plannedRoutines.reduce((sum, routine) => sum + routine.plannedMinutes, 0)
  const plannedCount = plannedRoutines.filter((routine) => routine.included).length
  const headline =
    candidates.length === 0
      ? 'All daily anchors are complete.'
      : `${plannedCount} blocks selected for a ${plannedMinutes}-minute run.`

  return {
    availableMinutes,
    plannedMinutes,
    routines: plannedRoutines.sort(
      (a, b) => Number(b.included) - Number(a.included) || b.priority - a.priority,
    ),
    plannedCount,
    headline,
  }
}
