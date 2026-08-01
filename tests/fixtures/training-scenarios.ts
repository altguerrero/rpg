import type { TrainingContext } from '../../lib/training-types.ts'

export interface TrainingScenarioFixture {
  id: string
  label: string
  context: Partial<TrainingContext>
  expected: string[]
  uiState?: 'normal' | 'review_overdue' | 'review_unavailable' | 'all_completed' | 'persistence_error'
}

export const TRAINING_SCENARIOS: TrainingScenarioFixture[] = [
  { id: 'w1-240-high-voice', label: 'World 1 · 240m · high energy · voice · no urgency', context: { currentWorldNumber: 1, availableMinutes: 240, energyLevel: 'high', canSpeakOutLoud: true, dueReviews: 0 }, expected: ['intentional_free_time', 'no_low_value_filler'] },
  { id: 'w1-20-no-voice', label: 'World 1 · 20m · voice unavailable', context: { currentWorldNumber: 1, availableMinutes: 20, canSpeakOutLoud: false, environment: 'shared' }, expected: ['silent_substitute', 'within_budget'] },
  { id: 'low-energy', label: 'Low energy day', context: { energyLevel: 'low', availableMinutes: 45 }, expected: ['reduced_load', 'no_xp_penalty'] },
  { id: 'critical-repair', label: 'Critical repair active', context: { activeRepairs: [{ id: 'critical', skill: 'grammar', severity: 0.95, reason: 'Measured transfer failure', status: 'active' }] }, expected: ['repair_selected'] },
  { id: 'maintenance-due', label: 'Maintenance due', context: { dueReviews: 40 }, expected: ['maintenance_bounded'] },
  { id: 'maintenance-dormant', label: 'Maintenance dormant', context: { dueReviews: 0, recentSkillLoad: { vocabulary: 40 } }, expected: ['stable_skill_not_forced'] },
  { id: 'maintenance-reactivated', label: 'Dormant skill reactivated', context: { activeRepairs: [{ id: 'reactivated', skill: 'vocabulary', severity: 0.8, reason: 'Retention fell', status: 'active' }] }, expected: ['targeted_repair'] },
  { id: 'w4-weak-listening', label: 'World 4 · weak listening', context: { currentWorldNumber: 4, currentBottlenecks: [{ skill: 'listening', severity: 0.85, reason: 'Measured detail score 62%', measuredScore: 62 }] }, expected: ['listening_priority'] },
  { id: 'w5-90', label: 'World 5 · 90m', context: { currentWorldNumber: 5, availableMinutes: 90, energyLevel: 'high' }, expected: ['deep_output', 'transfer'] },
  { id: 'w7-boss-prep', label: 'World 7 · boss preparation', context: { currentWorldNumber: 7, bossReadiness: 0.82, energyLevel: 'high' }, expected: ['readiness_work', 'boss_not_scheduled'] },
  { id: 'w8-writing-deterioration', label: 'World 8 · writing deterioration', context: { currentWorldNumber: 8, currentBottlenecks: [{ skill: 'writing', severity: 0.9, reason: 'Portfolio accuracy deteriorated' }] }, expected: ['writing_reactivated'] },
  { id: 'split-180-240', label: '180–240m split session', context: { availableMinutes: 210, energyLevel: 'high', sessionMode: 'split' }, expected: ['multiple_phases', 'single_xp_identity'] },
  { id: 'external-equivalent', label: 'Equivalent external activity', context: { currentWorldNumber: 5, availableMinutes: 60 }, expected: ['equivalence_decision', 'explanation'] },
  { id: 'manual-anki', label: 'Manual Anki estimate', context: { dueReviews: 240 }, expected: ['manual_origin', 'anki_cap'] },
  { id: 'near-ready', label: 'Near-ready boss state', context: { bossReadiness: 0.72 }, expected: ['almost_ready', 'actions'] },
  { id: 'ready', label: 'Ready boss state', context: { bossReadiness: 0.9 }, expected: ['ready_requires_no_blockers'] },
  { id: 'weekly-overdue', label: 'Weekly review overdue', context: {}, expected: ['overdue', 'xp_once'], uiState: 'review_overdue' },
  { id: 'monthly-unavailable', label: 'Monthly calibration unavailable', context: {}, expected: ['not_due', 'no_xp'], uiState: 'review_unavailable' },
  { id: 'all-completed', label: 'All planned work resolved', context: {}, expected: ['stop_or_optional_expansion'], uiState: 'all_completed' },
  { id: 'persistence-error', label: 'Persistence error', context: {}, expected: ['form_retained', 'retry_available'], uiState: 'persistence_error' },
]
