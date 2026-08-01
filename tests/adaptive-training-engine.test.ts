import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildAdaptiveLoadout,
  calculatePotentialTrainingXp,
  deriveRoutineState,
  findExternalActivitySubstitution,
  hasMoreThanTwoHighLoadBlocksInARow,
  isWorldUnlockedByCampaignEvidence,
  scoreRoutine,
} from '../lib/adaptive-training-engine.ts'
import { ROUTINE_BY_ID, ROUTINE_CATALOG } from '../lib/training-catalog.ts'
import type { RoutineTemplate, TrainingContext } from '../lib/training-types.ts'

const MASTERIES_BY_WORLD: Record<number, string[]> = {
  1: [],
  2: ['sound-foundation'],
  3: ['sound-foundation', 'core-lexicon'],
  4: ['sound-foundation', 'core-lexicon', 'living-patterns'],
  5: ['sound-foundation', 'core-lexicon', 'living-patterns', 'comprehensible-immersion'],
  6: ['sound-foundation', 'core-lexicon', 'living-patterns', 'comprehensible-immersion', 'independent-production'],
  7: ['sound-foundation', 'core-lexicon', 'living-patterns', 'comprehensible-immersion', 'independent-production', 'adaptive-fluency'],
  8: ['sound-foundation', 'core-lexicon', 'living-patterns', 'comprehensible-immersion', 'independent-production', 'adaptive-fluency', 'precision-register'],
}

function context(world: number, overrides: Partial<TrainingContext> = {}): TrainingContext {
  return {
    currentWorldId: `world-${world}`,
    currentWorldNumber: world,
    unlockedMasteries: MASTERIES_BY_WORLD[world] ?? [],
    availableMinutes: 30,
    energyLevel: 'medium',
    canSpeakOutLoud: true,
    environment: 'quiet',
    device: 'desktop',
    dueReviews: 0,
    currentBottlenecks: [],
    activeRepairs: [],
    bossReadiness: 0.3,
    recentSessions: [],
    recentSkillLoad: {},
    fatigueBySkill: {},
    userPreferences: {},
    sessionMode: 'continuous',
    ...overrides,
  }
}

test('1. World 1 with 20 minutes and speaking creates a focused sound loadout', () => {
  const plan = buildAdaptiveLoadout(ROUTINE_CATALOG, context(1, { availableMinutes: 20 }))
  assert.ok(plan.blocks.length >= 1 && plan.blocks.length <= 3)
  assert.ok(plan.blocks.some((block) => ['pronunciation', 'listening'].includes(block.skill)))
  assert.ok(plan.plannedMinutes <= 20)
})

test('2. World 1 without speaking replaces speaking-required work', () => {
  const plan = buildAdaptiveLoadout(
    ROUTINE_CATALOG,
    context(1, { availableMinutes: 20, canSpeakOutLoud: false, environment: 'shared' }),
  )
  assert.ok(plan.blocks.length > 0)
  assert.ok(
    plan.blocks.every((block) => !ROUTINE_BY_ID.get(block.templateId)?.speakingRequired),
  )
  assert.ok(plan.blocks.some((block) => block.templateId === 'silent-sound-mapping'))
})

test('3. World 3 activates a pending grammar repair', () => {
  const plan = buildAdaptiveLoadout(
    ROUTINE_CATALOG,
    context(3, {
      availableMinutes: 45,
      currentBottlenecks: [{ skill: 'grammar', severity: 0.9, reason: 'question formation failed' }],
      activeRepairs: [
        { id: 'repair-grammar', skill: 'grammar', severity: 0.9, reason: 'question formation failed', status: 'active' },
      ],
    }),
  )
  assert.ok(plan.blocks.some((block) => block.templateId === 'targeted-grammar-repair'))
})

test('4. World 4 weak listening increases listening priority', () => {
  const plan = buildAdaptiveLoadout(
    ROUTINE_CATALOG,
    context(4, {
      currentBottlenecks: [{ skill: 'listening', severity: 0.85, reason: 'detail score fell to 62%', measuredScore: 62 }],
    }),
  )
  assert.equal(plan.blocks[0]?.skill === 'listening' || plan.blocks[1]?.skill === 'listening', true)
  assert.ok(plan.blocks.some((block) => block.templateId === 'comprehensible-immersion'))
})

test('5. World 5 with high energy and 90 minutes includes deep output and transfer', () => {
  const plan = buildAdaptiveLoadout(
    ROUTINE_CATALOG,
    context(5, { availableMinutes: 90, energyLevel: 'high', bossReadiness: 0.7 }),
  )
  assert.ok(plan.blocks.some((block) => block.skill === 'speaking'))
  assert.ok(plan.blocks.some((block) => block.category === 'transfer'))
  assert.ok(plan.plannedMinutes <= 90)
  assert.equal(hasMoreThanTwoHighLoadBlocksInARow(plan.blocks), false)
})

test('6. World 5 with low energy and 20 minutes stays short without penalizing XP', () => {
  const plan = buildAdaptiveLoadout(
    ROUTINE_CATALOG,
    context(5, { availableMinutes: 20, energyLevel: 'low' }),
  )
  assert.ok(plan.plannedMinutes <= 20)
  assert.ok(plan.blocks.every((block) => block.selectedMinutes <= 20))
  assert.ok(plan.blocks.every((block) => block.potentialXp >= 0))
})

test('7. World 7 near a Boss Fight prioritizes readiness work', () => {
  const plan = buildAdaptiveLoadout(
    ROUTINE_CATALOG,
    context(7, { availableMinutes: 90, energyLevel: 'high', bossReadiness: 0.82 }),
  )
  assert.ok(
    plan.blocks.some((block) =>
      ['professional-delivery', 'source-synthesis', 'register-transfer'].includes(block.templateId),
    ),
  )
  assert.ok(plan.blocks.some((block) => block.selectionReasons.some((reason) => reason.includes('Boss Readiness'))))
})

test('8. World 8 writing deterioration reactivates writing maintenance', () => {
  const plan = buildAdaptiveLoadout(
    ROUTINE_CATALOG,
    context(8, {
      currentBottlenecks: [{ skill: 'writing', severity: 0.9, reason: 'portfolio accuracy deteriorated' }],
    }),
  )
  assert.ok(plan.blocks.some((block) => block.templateId === 'writing-maintenance'))
})

test('9. Excessive Anki queue is capped and explained', () => {
  const plan = buildAdaptiveLoadout(
    ROUTINE_CATALOG,
    context(3, { availableMinutes: 60, dueReviews: 240 }),
  )
  const anki = plan.blocks.find((block) => block.tool === 'Anki')
  assert.ok(anki)
  assert.ok(anki.selectedMinutes <= 20)
  assert.ok(anki.selectionReasons.some((reason) => reason.includes('excessive')))
})

test('10. Repetition lowers priority and potential XP', () => {
  const template = ROUTINE_BY_ID.get('comprehensible-immersion')!
  const freshContext = context(4)
  const repeatedContext = context(4, {
    recentSessions: Array.from({ length: 3 }, (_, index) => ({
      date: `2026-08-0${index + 1}`,
      templateId: template.id,
      skill: template.skill,
      tool: template.tool,
      category: template.category,
      minutes: 25,
      status: 'completed' as const,
      measuredScore: 80,
    })),
  })
  assert.ok(scoreRoutine(template, repeatedContext) < scoreRoutine(template, freshContext))
  assert.ok(
    calculatePotentialTrainingXp(template, 25, 3) <
      calculatePotentialTrainingXp(template, 25, 0),
  )
})

test('11. A session over 120 minutes is split into multiple phases', () => {
  const plan = buildAdaptiveLoadout(
    ROUTINE_CATALOG,
    context(6, { availableMinutes: 180, energyLevel: 'high', sessionMode: 'split' }),
  )
  assert.equal(plan.isSplit, true)
  assert.ok(new Set(plan.blocks.map((block) => block.phase)).size >= 2)
  assert.ok(plan.blocks.every((block) => block.selectedMinutes <= 90))
})

test('12. No compatible block yields an explicit empty state', () => {
  const incompatible: RoutineTemplate[] = [
    {
      ...ROUTINE_BY_ID.get('professional-delivery')!,
      unlockWorld: 1,
      retireAfterWorld: 1,
      worldWeights: { 1: 1 },
    },
  ]
  const plan = buildAdaptiveLoadout(
    incompatible,
    context(1, {
      availableMinutes: 10,
      canSpeakOutLoud: false,
      environment: 'public',
      device: 'mobile',
    }),
  )
  assert.equal(plan.blocks.length, 0)
  assert.match(plan.explanation, /No compatible/)
})

test('13. A real external activity substitutes an equivalent routine', () => {
  const plan = buildAdaptiveLoadout(
    ROUTINE_CATALOG,
    context(5, { availableMinutes: 60, energyLevel: 'high' }),
  )
  const substitution = findExternalActivitySubstitution(
    {
      kind: 'conversation',
      skill: 'speaking',
      minutes: 40,
      purpose: 'Resolve a real scheduling problem',
      interaction: 'Live conversation with a colleague',
      outcome: 'Resolved a real scheduling problem in English.',
      evidenceProvided: true,
    },
    plan.blocks,
  )
  assert.equal(substitution?.equivalent, true)
})

test('14. A routine mutates when the world changes', () => {
  const foundation = ROUTINE_BY_ID.get('pronunciation-foundation')!
  const wordPronunciation = ROUTINE_BY_ID.get('word-pronunciation')!
  assert.equal(deriveRoutineState(foundation, context(1)), 'core')
  assert.equal(deriveRoutineState(foundation, context(2)), 'retired')
  assert.equal(deriveRoutineState(wordPronunciation, context(2)), 'maintenance')
  assert.equal(foundation.lineageId, wordPronunciation.lineageId)
})

test('15. Stable mastery moves maintenance to dormant', () => {
  const template = ROUTINE_BY_ID.get('vocabulary-maintenance')!
  assert.equal(
    deriveRoutineState(
      template,
      context(4, { recentSkillLoad: { vocabulary: 20 }, dueReviews: 0 }),
    ),
    'dormant',
  )
})

test('16. A later failure reactivates a dormant skill as repair', () => {
  const repair = ROUTINE_BY_ID.get('targeted-vocabulary-repair')!
  assert.equal(deriveRoutineState(repair, context(4)), 'dormant')
  assert.equal(
    deriveRoutineState(
      repair,
      context(4, {
        activeRepairs: [
          { id: 'repair-vocab', skill: 'vocabulary', severity: 0.8, reason: 'retention failed', status: 'active' },
        ],
      }),
    ),
    'repair',
  )
})

test('17. A Boss Fight is never scheduled by the routine engine', () => {
  const plan = buildAdaptiveLoadout(
    ROUTINE_CATALOG,
    context(7, { availableMinutes: 120, energyLevel: 'high', bossReadiness: 1 }),
  )
  assert.ok(plan.blocks.every((block) => !/boss fight/i.test(block.name)))
})

test('18. Training XP cannot unlock a world', () => {
  assert.equal(
    isWorldUnlockedByCampaignEvidence(
      2,
      { requiredQuestsComplete: false, bossesDefeated: false },
      1_000_000,
    ),
    false,
  )
  assert.equal(
    isWorldUnlockedByCampaignEvidence(
      2,
      { requiredQuestsComplete: true, bossesDefeated: true },
      0,
    ),
    true,
  )
})

test('19. Administration never exceeds five percent of the available budget', () => {
  for (const minutes of [30, 45, 60, 90, 120, 240]) {
    const plan = buildAdaptiveLoadout(ROUTINE_CATALOG, context(4, { availableMinutes: minutes }))
    const administration = plan.blocks
      .filter((block) => block.category === 'administration')
      .reduce((sum, block) => sum + block.selectedMinutes, 0)
    assert.ok(administration <= Math.floor(minutes * 0.05))
  }
})

test('20. Planned time never exceeds the available budget', () => {
  for (let world = 1; world <= 8; world += 1) {
    for (const minutes of [10, 20, 30, 45, 60, 90, 120, 180, 240]) {
      const plan = buildAdaptiveLoadout(
        ROUTINE_CATALOG,
        context(world, { availableMinutes: minutes, energyLevel: 'high' }),
      )
      assert.ok(plan.plannedMinutes <= minutes, `World ${world}, ${minutes} minutes`)
      assert.ok(plan.unusedMinutes >= 0)
    }
  }
})
