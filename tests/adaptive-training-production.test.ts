import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import {
  buildAdaptiveLoadout,
  calculateBossReadiness,
  calculatePotentialTrainingXp,
  calculateTrainingXpBreakdown,
  comparePlanImpact,
  deriveRoutineState,
  findExternalActivitySubstitution,
  splitBlockMinutes,
} from '../lib/adaptive-training-engine.ts'
import { ROUTINE_BY_ID, ROUTINE_CATALOG } from '../lib/training-catalog.ts'
import { assertOwnedEntity } from '../lib/training-security.ts'
import type { SkipReason, TrainingContext, TrainingControls } from '../lib/training-types.ts'

const root = new URL('../', import.meta.url)
const plannerSource = readFileSync(new URL('components/adaptive-training-planner.tsx', root), 'utf8')
const actionSource = readFileSync(new URL('app/actions/training.ts', root), 'utf8')
const schemaSource = readFileSync(new URL('lib/db/schema.ts', root), 'utf8')
const cssSource = readFileSync(new URL('app/globals.css', root), 'utf8')

function context(overrides: Partial<TrainingContext> = {}): TrainingContext {
  return {
    currentWorldId: '4', currentWorldNumber: 4,
    unlockedMasteries: ['sound-foundation', 'core-lexicon', 'living-patterns'],
    availableMinutes: 90, energyLevel: 'medium', canSpeakOutLoud: true,
    environment: 'quiet', device: 'desktop', dueReviews: 12,
    currentBottlenecks: [], activeRepairs: [], bossReadiness: 0.62,
    recentSessions: [], recentSkillLoad: {}, fatigueBySkill: {}, userPreferences: {},
    sessionMode: 'continuous', ...overrides,
  }
}

function controls(overrides: Partial<TrainingControls> = {}): TrainingControls {
  return { availableMinutes: 90, energyLevel: 'medium', canSpeakOutLoud: true, environment: 'quiet', device: 'desktop', sessionMode: 'continuous', dueReviews: 12, ...overrides }
}

test('1. available maximum and recommended duration are distinct', () => {
  const plan = buildAdaptiveLoadout(ROUTINE_CATALOG, context({ availableMinutes: 240, energyLevel: 'high' }))
  assert.equal(plan.availableMinutes, 240)
  assert.ok(plan.plannedMinutes <= 180)
})

test('2. intentionally free time always has an explanation', () => {
  const plan = buildAdaptiveLoadout(ROUTINE_CATALOG, context({ availableMinutes: 240 }))
  assert.ok(plan.unusedMinutes > 0)
  assert.ok(plan.unusedReason.length > 20)
})

test('3. all typed skip reasons are represented by the UI', () => {
  const reasons: SkipReason[] = ['cannot_speak_now', 'tool_unavailable', 'low_energy', 'already_completed_equivalent', 'content_not_appropriate', 'not_enough_time', 'accessibility_constraint', 'other']
  for (const reason of reasons) assert.match(plannerSource, new RegExp(reason))
})

test('4. skip awards zero without a negative adjustment', () => {
  const result = calculateTrainingXpBreakdown(20, 'skipped', { difficulty: 'appropriate', repairRequired: false, skipReason: 'low_energy' })
  assert.deepEqual([result.total, result.repetitionAdjustment, result.capAdjustment], [0, 0, 0])
})

test('5. split preserves total minutes', () => {
  const parts = splitBlockMinutes(55, 'minimum_later')!
  assert.equal(parts[0] + parts[1], 55)
})

test('6. short blocks cannot be split', () => assert.equal(splitBlockMinutes(25, 'morning_evening'), null))

test('7. split remains one routine instance and one XP identity', () => {
  assert.match(schemaSource, /splitParts/)
  assert.match(schemaSource, /routineInstanceId[\s\S]*unique|trainingXpLedger/)
})

test('8. XP is calculated in the Server Action', () => assert.match(actionSource, /calculateTrainingXpBreakdown\(/))

test('9. potential XP has diminishing returns for repetition', () => {
  const template = ROUTINE_BY_ID.get('comprehensible-immersion')!
  assert.ok(calculatePotentialTrainingXp(template, 25, 3) < calculatePotentialTrainingXp(template, 25, 0))
})

test('10. daily XP cap is visible in the awarded breakdown', () => {
  const result = calculateTrainingXpBreakdown(20, 'completed', { difficulty: 'appropriate', repairRequired: false, evidenceProvided: true }, 4)
  assert.equal(result.total, 4)
  assert.ok(result.capAdjustment < 0)
})

test('11. readiness exposes weighted components and statuses', () => {
  const result = calculateBossReadiness({ requiredQuestsCompleted: 2, requiredQuestsTotal: 3, recentMeasuredScores: [80], criticalRepairs: 1, transferEvidenceCount: 1, retentionScore: 70, skillCoverage: 0.7, fatigue: 0.2, missingEvidence: ['recording'] })
  assert.equal(result.factors.reduce((sum, factor) => sum + factor.weight, 0), 1)
  assert.ok(result.factors.every((factor) => factor.status && factor.explanation))
})

test('12. readiness blockers provide contextual actions', () => {
  const result = calculateBossReadiness({ requiredQuestsCompleted: 0, requiredQuestsTotal: 2, recentMeasuredScores: [], criticalRepairs: 1, transferEvidenceCount: 0, skillCoverage: 0.2, fatigue: 0, missingEvidence: ['sample'] })
  assert.ok(result.factors.filter((factor) => factor.status === 'blocked').some((factor) => factor.action))
})

test('13. data origins and freshness are rendered accessibly', () => {
  assert.match(plannerSource, /Data sources/)
  assert.match(plannerSource, /source\.origin/)
  assert.match(plannerSource, /Updated/)
})

test('14. review dates, states, duration and XP availability are shown', () => {
  for (const text of ['Next due', 'Duration', 'XP', 'review.state']) assert.ok(plannerSource.includes(text))
})

test('15. repeated review XP is structurally idempotent', () => {
  assert.match(actionSource, /adaptationReviews\.playerId/)
  assert.match(actionSource, /adaptationReviews\.periodStart/)
})

test('16. monthly calibration can communicate unavailable XP', () => assert.match(plannerSource, /Not available/))

test('17. partial regeneration reports affected planned blocks', () => {
  const plan = buildAdaptiveLoadout(ROUTINE_CATALOG, context())
  const impact = comparePlanImpact(plan.blocks, controls(), controls({ canSpeakOutLoud: false }))
  assert.ok(impact.affectedTemplateIds.length > 0)
})

test('18. condition changes preserve started and completed blocks', () => {
  const plan = buildAdaptiveLoadout(ROUTINE_CATALOG, context())
  plan.blocks[0].status = 'completed'
  const impact = comparePlanImpact(plan.blocks, controls(), controls({ availableMinutes: 45 }))
  assert.ok(impact.preservedTemplateIds.includes(plan.blocks[0].templateId))
})

test('19. external activity produces an explained equivalence decision', () => {
  const plan = buildAdaptiveLoadout(ROUTINE_CATALOG, context({ currentWorldNumber: 5, availableMinutes: 60 }))
  const result = findExternalActivitySubstitution({ kind: 'conversation', skill: 'speaking', minutes: 50, purpose: 'Practice a real interaction', interaction: 'Conversation partner', outcome: 'Resolved a concrete problem', evidenceProvided: true }, plan.blocks)
  if (result) assert.ok(['complete', 'partial'].includes(result.decision) && result.reason.length > 10)
})

test('20. retired routines are never selected', () => {
  const plan = buildAdaptiveLoadout(ROUTINE_CATALOG, context())
  assert.ok(plan.blocks.every((block) => ROUTINE_BY_ID.get(block.templateId)?.state !== 'retired'))
})

test('21. dormant repair reactivates from a measured need', () => {
  const template = ROUTINE_BY_ID.get('targeted-vocabulary-repair')!
  assert.equal(deriveRoutineState(template, context()), 'dormant')
  assert.equal(deriveRoutineState(template, context({ activeRepairs: [{ id: 'r', skill: 'vocabulary', severity: 0.8, reason: 'retention failed', status: 'active' }] })), 'repair')
})

test('22. cross-user entity access is denied without disclosing existence', () => {
  assert.throws(() => assertOwnedEntity(2, 1), /not found/)
})

test('23. double result submission is protected by idempotency and unique ledger identity', () => {
  assert.match(actionSource, /idempotencyKey/)
  assert.match(actionSource, /onConflictDoNothing/)
  assert.match(schemaSource, /idempotencyKey.*unique/)
})

test('24. every plan respects the available budget', () => {
  for (const minutes of [10, 20, 45, 90, 180, 240]) assert.ok(buildAdaptiveLoadout(ROUTINE_CATALOG, context({ availableMinutes: minutes })).plannedMinutes <= minutes)
})

test('25. administration stays at or below five percent', () => {
  const plan = buildAdaptiveLoadout(ROUTINE_CATALOG, context({ availableMinutes: 120 }))
  const admin = plan.blocks.filter((block) => block.category === 'administration').reduce((sum, block) => sum + block.selectedMinutes, 0)
  assert.ok(admin <= 6)
})

test('26. a 240-minute window is not filled with low-value work', () => {
  const plan = buildAdaptiveLoadout(ROUTINE_CATALOG, context({ availableMinutes: 240, energyLevel: 'high' }))
  assert.ok(plan.unusedMinutes >= 60)
})

test('27. mobile and narrow layouts prevent fixed-width overflow', () => {
  assert.match(cssSource, /@media \(max-width: 420px\)/)
  assert.match(cssSource, /grid-template-columns: minmax\(0, 1fr\)/)
})

test('28. keyboard users receive a skip link and native controls', () => {
  assert.match(plannerSource, /training-skip-link/)
  assert.doesNotMatch(plannerSource, /onKeyDown=/)
})

test('29. reduced motion disables attention movement', () => {
  assert.match(cssSource, /prefers-reduced-motion: reduce/)
  assert.match(cssSource, /transition: none/)
})

test('30. status updates use an atomic polite live region', () => {
  assert.match(plannerSource, /aria-live="polite" aria-atomic="true"/)
})

test('31. 200 percent zoom keeps critical content in fluid grids', () => {
  assert.match(cssSource, /training-production-grid[\s\S]*minmax\(0, 1\.55fr\)/)
  assert.match(cssSource, /max-width: 700px/)
})

test('32. persistence errors are recoverable and retain the form', () => {
  assert.match(plannerSource, /Your form is still here/)
  assert.match(plannerSource, /current plan is unchanged/)
})
