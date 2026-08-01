import { mkdir, writeFile } from 'node:fs/promises'
import { buildAdaptiveLoadout } from '../lib/adaptive-training-engine.ts'
import { ROUTINE_CATALOG } from '../lib/training-catalog.ts'
import { TRAINING_SCENARIOS } from '../tests/fixtures/training-scenarios.ts'

const baseContext = {
  currentWorldId: 'world-4', currentWorldNumber: 4,
  unlockedMasteries: ['sound-foundation', 'core-lexicon', 'living-patterns'],
  availableMinutes: 60, energyLevel: 'medium', canSpeakOutLoud: true,
  environment: 'quiet', device: 'desktop', dueReviews: 0,
  currentBottlenecks: [], activeRepairs: [], bossReadiness: 0.55,
  recentSessions: [], recentSkillLoad: {}, fatigueBySkill: {}, userPreferences: {},
  sessionMode: 'continuous',
}

const captures = TRAINING_SCENARIOS.map((fixture) => {
  const context = { ...baseContext, ...fixture.context, currentWorldId: `world-${fixture.context.currentWorldNumber ?? baseContext.currentWorldNumber}` }
  const plan = buildAdaptiveLoadout(ROUTINE_CATALOG, context)
  return {
    id: fixture.id,
    label: fixture.label,
    expected: fixture.expected,
    uiState: fixture.uiState ?? 'normal',
    result: {
      availableMinutes: plan.availableMinutes,
      recommendedMinutes: plan.plannedMinutes,
      intentionallyFreeMinutes: plan.unusedMinutes,
      unusedReason: plan.unusedReason,
      learningBlocks: plan.learningBlockCount,
      administrationBlocks: plan.administrationBlockCount,
      isSplit: plan.isSplit,
      blocks: plan.blocks.map((block) => ({ templateId: block.templateId, category: block.category, minutes: block.selectedMinutes, phase: block.phase, potentialXp: block.potentialXp })),
    },
  }
})

await mkdir(new URL('../docs/fixtures/', import.meta.url), { recursive: true })
await writeFile(new URL('../docs/fixtures/adaptive-training-scenarios.json', import.meta.url), `${JSON.stringify(captures, null, 2)}\n`)
console.log(`Captured ${captures.length} adaptive-training scenarios.`)
