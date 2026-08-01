export type RoutineState =
  | 'locked'
  | 'available'
  | 'core'
  | 'maintenance'
  | 'repair'
  | 'transfer'
  | 'dormant'
  | 'retired'

export type RoutineCategory =
  | 'world_focus'
  | 'maintenance'
  | 'repair'
  | 'transfer'
  | 'administration'
  | 'optional'

export type EnergyLevel = 'low' | 'medium' | 'high'
export type TrainingEnvironment = 'quiet' | 'shared' | 'commuting' | 'public'
export type TrainingDevice = 'desktop' | 'mobile' | 'tablet' | 'any'
export type CognitiveLoad = 'low' | 'medium' | 'high'
export type RoutineStatus =
  | 'planned'
  | 'in_progress'
  | 'completed'
  | 'partial'
  | 'skipped'

export type SkipReason =
  | 'cannot_speak_now'
  | 'tool_unavailable'
  | 'low_energy'
  | 'already_completed_equivalent'
  | 'content_not_appropriate'
  | 'not_enough_time'
  | 'accessibility_constraint'
  | 'other'

export type DataOrigin =
  | 'manual'
  | 'user_estimate'
  | 'internal'
  | 'external_sync'
  | 'imported'

export type ReviewState =
  | 'not_due'
  | 'available'
  | 'due'
  | 'overdue'
  | 'completed'
  | 'changes_pending'

export type PlanChangeChoice = 'keep_current' | 'regenerate_affected' | 'regenerate_whole'

export interface Bottleneck {
  skill: string
  severity: number
  reason: string
  measuredScore?: number
}

export interface RepairQuest {
  id: string
  skill: string
  severity: number
  reason: string
  status: 'active' | 'resolved'
}

export interface SessionSummary {
  date: string
  templateId: string
  skill: string
  tool: string
  category: RoutineCategory
  minutes: number
  status: RoutineStatus
  measuredScore?: number
}

export interface TrainingPreferences {
  preferredSessionLength?: number
  dislikedActivities?: string[]
  preferredTools?: string[]
}

export interface TrainingContext {
  currentWorldId: string
  currentWorldNumber: number
  unlockedMasteries: string[]
  availableMinutes: number
  energyLevel: EnergyLevel
  canSpeakOutLoud: boolean
  environment: TrainingEnvironment
  device: TrainingDevice
  dueReviews: number
  currentBottlenecks: Bottleneck[]
  activeRepairs: RepairQuest[]
  bossReadiness: number
  upcomingDeadline?: string
  recentSessions: SessionSummary[]
  recentSkillLoad: Record<string, number>
  fatigueBySkill: Record<string, number>
  userPreferences: TrainingPreferences
  sessionMode?: 'continuous' | 'split'
}

export interface TrainingControls {
  availableMinutes: number
  energyLevel: EnergyLevel
  canSpeakOutLoud: boolean
  environment: TrainingEnvironment
  device: TrainingDevice
  sessionMode: 'continuous' | 'split'
  dueReviews?: number
}

export interface RoutineTemplate {
  id: string
  lineageId: string
  name: string
  description: string
  tool: string
  skill: string
  category: RoutineCategory
  state: RoutineState
  cadence: 'adaptive' | 'weekly' | 'monthly'
  unlockWorld: number
  retireAfterWorld?: number
  minMinutes: number
  idealMinutes: number
  maxMinutes: number
  minWeeklyFrequency: number
  idealWeeklyFrequency: number
  maxWeeklyFrequency: number
  worldWeights: Record<number, number>
  cognitiveLoad: CognitiveLoad
  speakingRequired: boolean
  compatibleDevices: TrainingDevice[]
  compatibleEnvironments: TrainingEnvironment[]
  compatibleEnergyLevels: EnergyLevel[]
  prerequisites: string[]
  substitutes: string[]
  mutations: string[]
  completionCriterion: string
  evidenceType?: string
  masteryLinks: string[]
  xpBase: number
  dailyXpCap?: number
  cooldownHours?: number
  diminishingReturnsGroup?: string
  requiresComprehendedSource?: boolean
  bossPreparationValue?: number
  transferValue?: number
}

export interface RoutineResult {
  difficulty: 'too_easy' | 'appropriate' | 'too_hard'
  measuredScore?: number
  notes?: string
  primaryError?: string
  evidenceId?: string
  repairRequired: boolean
  xpAwarded: number
  feedbackReceived?: boolean
  retried?: boolean
  evidenceProvided?: boolean
  skipReason?: SkipReason
  skipDetail?: string
  xpBreakdown?: XpBreakdown
}

export interface XpBreakdown {
  completedCore: number
  evidenceBonus: number
  feedbackRetryBonus: number
  repetitionAdjustment: number
  capAdjustment: number
  total: number
  explanation: string
}

export interface SplitPart {
  id: string
  label: string
  minutes: number
  status: 'planned' | 'in_progress' | 'completed'
}

export interface PlannedTrainingBlock {
  id: string
  templateId: string
  lineageId: string
  name: string
  description: string
  tool: string
  skill: string
  category: RoutineCategory
  state: RoutineState
  phase: 'single' | 'morning' | 'afternoon' | 'closing' | 'phase_one' | 'phase_two'
  selectedMinutes: number
  priorityScore: number
  selectionReasons: string[]
  completionCriterion: string
  evidenceType?: string
  potentialXp: number
  cognitiveLoad: CognitiveLoad
  alternatives: string[]
  status: RoutineStatus
  result?: RoutineResult
  splitParts?: SplitPart[]
  startedAt?: string
  flexibility: string
}

export interface ExcludedRoutine {
  templateId: string
  name: string
  reason: string
}

export interface CategoryAllocation {
  category: RoutineCategory
  minutes: number
  percentage: number
}

export interface AdaptiveLoadout {
  algorithmVersion: string
  generatedAt: string
  availableMinutes: number
  plannedMinutes: number
  unusedMinutes: number
  optionalExpansionMinutes: number
  unusedReason: string
  learningBlockCount: number
  administrationBlockCount: number
  isSplit: boolean
  blocks: PlannedTrainingBlock[]
  excluded: ExcludedRoutine[]
  categoryAllocation: CategoryAllocation[]
  explanation: string
}

export interface BossReadinessInput {
  requiredQuestsCompleted: number
  requiredQuestsTotal: number
  recentMeasuredScores: number[]
  criticalRepairs: number
  transferEvidenceCount: number
  retentionScore?: number
  skillCoverage: number
  fatigue: number
  missingEvidence: string[]
}

export interface BossReadiness {
  score: number
  status: 'not_ready' | 'almost_ready' | 'ready'
  blockers: string[]
  recommendedActions: string[]
  factors: ReadinessComponent[]
  lastCalculatedAt: string
}

export type ReadinessAction =
  | 'view_quests'
  | 'start_transfer'
  | 'review_result'
  | 'activate_repair'
  | 'schedule_retention'
  | 'add_evidence'

export interface ReadinessComponent {
  id: string
  label: string
  value: number
  weight: number
  status: 'blocked' | 'needs_attention' | 'on_track' | 'ready'
  explanation: string
  action?: { type: ReadinessAction; label: string; href: string }
}

export interface ExternalActivity {
  kind:
    | 'meeting'
    | 'conversation'
    | 'presentation'
    | 'class'
    | 'course'
    | 'reading'
    | 'listening'
    | 'document'
    | 'professional_writing'
    | 'interview'
    | 'project'
  skill: string
  minutes: number
  outcome: string
  purpose: string
  interaction: string
  evidenceDescription?: string
  evidenceProvided: boolean
  measuredScore?: number
}

export interface ExternalSubstitution {
  blockId: string
  templateId: string
  equivalent: boolean
  reason: string
  decision: 'complete' | 'partial' | 'not_equivalent' | 'bonus'
}

export interface DataSourceStatus {
  field: string
  label: string
  origin: DataOrigin
  source: string
  updatedAt: string
  disclosure: string
}

export interface AdaptationReviewStatus {
  type: 'weekly' | 'monthly'
  label: string
  state: ReviewState
  lastCompletedAt?: string
  nextDueAt: string
  estimatedMinutes: number
  xpAvailable: boolean
  pendingChanges: number
  explanation: string
}

export interface PlanImpact {
  changed: boolean
  affectedTemplateIds: string[]
  preservedTemplateIds: string[]
  explanation: string
}

export interface PriorityWeights {
  worldRelevance: number
  bottleneckSeverity: number
  repairUrgency: number
  maintenanceUrgency: number
  transferNeed: number
  bossPreparationValue: number
  userPreference: number
  recentRepetition: number
  skillFatigue: number
  toolFatigue: number
  incompatibilityPenalty: number
}

export interface TrainingOverview {
  world: {
    id: number
    num: number
    title: string
    masteryLabel: string
  }
  context: TrainingContext
  loadout: AdaptiveLoadout
  bossReadiness: BossReadiness
  trainingXp: number
  campaignXp: number
  dailyTrainingXp: number
  dailyTrainingXpCap: number
  reviews: AdaptationReviewStatus[]
  dataSources: DataSourceStatus[]
  todayHistory: PlannedTrainingBlock[]
}
