export interface QuestDetails {
  activity?: string
  trigger?: string
  steps?: string[]
  successCriteria?: string[]
  evidence?: string[]
  notes?: string[]
  retentionWindowDays?: {
    min: number
    max: number
  }
}

export interface BossPhase {
  title: string
  items: string[]
}

export type BossResultValue = string | number | boolean

export interface BossResultField {
  name: string
  label: string
  type: 'text' | 'date' | 'number' | 'textarea' | 'boolean'
  required?: boolean
  placeholder?: string
  help?: string
  min?: number
  max?: number
}

export interface BossPassRule {
  field: string
  label: string
  operator: 'gte' | 'lte' | 'eq' | 'empty'
  value?: BossResultValue
}

export interface BossRepairMapping {
  field: string
  templateSlug: string
  splitItems?: boolean
}

export interface BossDetails {
  entryRequirements?: string[]
  test?: string[]
  victory?: string[]
  failure?: string[]
  phases?: BossPhase[]
  notes?: string[]
  resultFields?: BossResultField[]
  passRules?: BossPassRule[]
  entryQuestSlugs?: Array<{ slug: string; title: string }>
  entryQuestGroup?: {
    slugs: string[]
    minCompleted: number
    label: string
  }
  blockingRepairPrefixes?: string[]
  repairMappings?: BossRepairMapping[]
  failureRepairTemplateSlugs?: string[]
}
