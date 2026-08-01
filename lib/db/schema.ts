import {
  boolean,
  date,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core"
import type {
  BossDetails,
  BossResultValue,
  QuestDetails,
} from "@/lib/world-content"
import type {
  Bottleneck,
  PriorityWeights,
  RepairQuest,
  RoutineResult,
  TrainingContext,
  TrainingPreferences,
  XpBreakdown,
  SplitPart,
  SkipReason,
} from "@/lib/training-types"

// --- Better Auth tables (managed by Better Auth) ---
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
})

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
})

export const player = pgTable("player", {
  id: integer("id").primaryKey().default(1),
  ownerUserId: text("ownerUserId").references(() => user.id, { onDelete: "restrict" }),
  name: text("name").notNull().default("Player One"),
  xp: integer("xp").notNull().default(0),
  trainingXp: integer("trainingXp").notNull().default(0),
  campaignXp: integer("campaignXp").notNull().default(0),
  createdAt: timestamp("createdAt", { withTimezone: true }).notNull().defaultNow(),
})

export const attributes = pgTable("attributes", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  name: text("name").notNull(),
  value: integer("value").notNull().default(0),
  sort: integer("sort").notNull().default(0),
})

export const worlds = pgTable("worlds", {
  id: serial("id").primaryKey(),
  num: integer("num").notNull(),
  title: text("title").notNull(),
  tagline: text("tagline").notNull(),
  cefr: text("cefr").notNull(),
  story: text("story").notNull(),
  objective: text("objective").notNull(),
  skills: text("skills").array().notNull().default([]),
  targetVariety: text("targetVariety").notNull().default(""),
  varietyNote: text("varietyNote").notNull().default(""),
  rewards: text("rewards").notNull().default(""),
  protocol: text("protocol").array().notNull().default([]),
  protocolNote: text("protocolNote").notNull().default(""),
  pitfalls: text("pitfalls").notNull().default(""),
  resources: text("resources").notNull().default(""),
  focusTitle: text("focusTitle").notNull().default(""),
  focusAreas: text("focusAreas").array().notNull().default([]),
  focusNote: text("focusNote").notNull().default(""),
})

export const quests = pgTable("quests", {
  id: serial("id").primaryKey(),
  worldId: integer("worldId").notNull(),
  slug: text("slug").notNull().default(""),
  kind: text("kind").notNull(), // 'main' | 'side'
  title: text("title").notNull(),
  description: text("description").notNull(),
  evidence: text("evidence").notNull().default(""),
  xp: integer("xp").notNull().default(50),
  attributeKey: text("attributeKey"),
  details: jsonb("details").$type<QuestDetails>().notNull().default({}),
  requiredForCompletion: boolean("requiredForCompletion").notNull().default(true),
  isTemplate: boolean("isTemplate").notNull().default(false),
  sort: integer("sort").notNull().default(0),
  completed: boolean("completed").notNull().default(false),
  completedAt: timestamp("completedAt", { withTimezone: true }),
})

export const bosses = pgTable("bosses", {
  id: serial("id").primaryKey(),
  worldId: integer("worldId").notNull(),
  kind: text("kind").notNull(), // 'mini' | 'final'
  name: text("name").notNull(),
  title: text("title").notNull(),
  evaluates: text("evaluates").notNull(),
  howToDefeat: text("howToDefeat").notNull(),
  details: jsonb("details").$type<BossDetails>().notNull().default({}),
  xp: integer("xp").notNull().default(200),
  resultOutcome: text("resultOutcome"), // 'passed' | 'failed'
  resultNotes: text("resultNotes"),
  resultData: jsonb("resultData")
    .$type<Record<string, BossResultValue>>()
    .notNull()
    .default({}),
  resultRecordedAt: timestamp("resultRecordedAt", { withTimezone: true }),
  defeated: boolean("defeated").notNull().default(false),
  defeatedAt: timestamp("defeatedAt", { withTimezone: true }),
})

export const routines = pgTable("routines", {
  id: serial("id").primaryKey(),
  cadence: text("cadence").notNull(), // 'daily' | 'weekly' | 'monthly'
  name: text("name").notNull(),
  description: text("description").notNull(),
  tool: text("tool").notNull().default(""),
  minutes: integer("minutes").notNull().default(15),
  xp: integer("xp").notNull().default(10),
  attributeKey: text("attributeKey"),
  sort: integer("sort").notNull().default(0),
})

export const routineCompletions = pgTable("routine_completions", {
  id: serial("id").primaryKey(),
  routineId: integer("routineId").notNull(),
  completedOn: date("completedOn").notNull(),
  xp: integer("xp").notNull().default(0),
  createdAt: timestamp("createdAt", { withTimezone: true }).notNull().defaultNow(),
})

export const trainingProfiles = pgTable("training_profiles", {
  playerId: integer("playerId")
    .primaryKey()
    .references(() => player.id, { onDelete: "cascade" }),
  currentWorldNumber: integer("currentWorldNumber").notNull().default(1),
  availableMinutes: integer("availableMinutes").notNull().default(30),
  energyLevel: text("energyLevel").notNull().default("medium"),
  canSpeakOutLoud: boolean("canSpeakOutLoud").notNull().default(true),
  environment: text("environment").notNull().default("quiet"),
  device: text("device").notNull().default("desktop"),
  sessionMode: text("sessionMode").notNull().default("continuous"),
  dueReviews: integer("dueReviews").notNull().default(0),
  currentBottlenecks: jsonb("currentBottlenecks")
    .$type<Bottleneck[]>()
    .notNull()
    .default([]),
  activeRepairs: jsonb("activeRepairs")
    .$type<RepairQuest[]>()
    .notNull()
    .default([]),
  fatigueBySkill: jsonb("fatigueBySkill")
    .$type<Record<string, number>>()
    .notNull()
    .default({}),
  userPreferences: jsonb("userPreferences")
    .$type<TrainingPreferences>()
    .notNull()
    .default({}),
  algorithmWeights: jsonb("algorithmWeights")
    .$type<PriorityWeights | null>()
    .default(null),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).notNull().defaultNow(),
})

export const masteries = pgTable("masteries", {
  id: serial("id").primaryKey(),
  playerId: integer("playerId")
    .notNull()
    .references(() => player.id, { onDelete: "cascade" }),
  worldId: integer("worldId").notNull(),
  key: text("key").notNull().unique(),
  skill: text("skill").notNull(),
  status: text("status").notNull().default("demonstrated"),
  evidenceId: integer("evidenceId"),
  demonstratedAt: timestamp("demonstratedAt", { withTimezone: true }).notNull().defaultNow(),
  lastValidatedAt: timestamp("lastValidatedAt", { withTimezone: true }).notNull().defaultNow(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
})

export const routineTemplates = pgTable("routine_templates", {
  id: text("id").primaryKey(),
  legacyRoutineId: integer("legacyRoutineId").unique(),
  lineageId: text("lineageId").notNull(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  tool: text("tool").notNull().default(""),
  skill: text("skill").notNull(),
  category: text("category").notNull(),
  state: text("state").notNull(),
  cadence: text("cadence").notNull().default("adaptive"),
  unlockWorld: integer("unlockWorld").notNull().default(1),
  retireAfterWorld: integer("retireAfterWorld"),
  minMinutes: integer("minMinutes").notNull(),
  idealMinutes: integer("idealMinutes").notNull(),
  maxMinutes: integer("maxMinutes").notNull(),
  minWeeklyFrequency: integer("minWeeklyFrequency").notNull().default(0),
  idealWeeklyFrequency: integer("idealWeeklyFrequency").notNull().default(0),
  maxWeeklyFrequency: integer("maxWeeklyFrequency").notNull().default(0),
  worldWeights: jsonb("worldWeights").$type<Record<number, number>>().notNull().default({}),
  cognitiveLoad: text("cognitiveLoad").notNull().default("medium"),
  speakingRequired: boolean("speakingRequired").notNull().default(false),
  compatibleDevices: text("compatibleDevices").array().notNull().default([]),
  compatibleEnvironments: text("compatibleEnvironments").array().notNull().default([]),
  compatibleEnergyLevels: text("compatibleEnergyLevels").array().notNull().default([]),
  prerequisites: text("prerequisites").array().notNull().default([]),
  substitutes: text("substitutes").array().notNull().default([]),
  mutations: text("mutations").array().notNull().default([]),
  completionCriterion: text("completionCriterion").notNull(),
  evidenceType: text("evidenceType"),
  masteryLinks: text("masteryLinks").array().notNull().default([]),
  xpBase: integer("xpBase").notNull().default(0),
  dailyXpCap: integer("dailyXpCap"),
  cooldownHours: integer("cooldownHours"),
  diminishingReturnsGroup: text("diminishingReturnsGroup"),
  requiresComprehendedSource: boolean("requiresComprehendedSource").notNull().default(false),
  bossPreparationValue: integer("bossPreparationValue").notNull().default(0),
  transferValue: integer("transferValue").notNull().default(0),
  createdAt: timestamp("createdAt", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).notNull().defaultNow(),
})

export const trainingSessions = pgTable("training_sessions", {
  id: serial("id").primaryKey(),
  playerId: integer("playerId")
    .notNull()
    .references(() => player.id, { onDelete: "cascade" }),
  scheduledDate: date("scheduledDate").notNull(),
  context: jsonb("context").$type<TrainingContext>().notNull(),
  algorithmVersion: text("algorithmVersion").notNull(),
  availableMinutes: integer("availableMinutes").notNull(),
  plannedMinutes: integer("plannedMinutes").notNull(),
  state: text("state").notNull().default("planned"),
  createdAt: timestamp("createdAt", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).notNull().defaultNow(),
})

export const routineInstances = pgTable("routine_instances", {
  id: serial("id").primaryKey(),
  sessionId: integer("sessionId")
    .notNull()
    .references(() => trainingSessions.id, { onDelete: "cascade" }),
  templateId: text("templateId")
    .notNull()
    .references(() => routineTemplates.id),
  scheduledDate: date("scheduledDate").notNull(),
  category: text("category").notNull(),
  phase: text("phase").notNull().default("single"),
  selectedMinutes: integer("selectedMinutes").notNull(),
  priorityScore: integer("priorityScore").notNull(),
  selectionReasons: text("selectionReasons").array().notNull().default([]),
  potentialXp: integer("potentialXp").notNull().default(0),
  status: text("status").notNull().default("planned"),
  result: jsonb("result").$type<RoutineResult | null>().default(null),
  splitParts: jsonb("splitParts").$type<SplitPart[]>().notNull().default([]),
  skipReason: text("skipReason").$type<SkipReason>(),
  skipDetail: text("skipDetail"),
  startedAt: timestamp("startedAt", { withTimezone: true }),
  movedTo: timestamp("movedTo", { withTimezone: true }),
  substitutedByExternalActivityId: integer("substitutedByExternalActivityId"),
  createdAt: timestamp("createdAt", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).notNull().defaultNow(),
})

export const trainingXpLedger = pgTable("training_xp_ledger", {
  id: serial("id").primaryKey(),
  playerId: integer("playerId")
    .notNull()
    .references(() => player.id, { onDelete: "cascade" }),
  routineInstanceId: integer("routineInstanceId")
    .references(() => routineInstances.id, { onDelete: "set null" }),
  xp: integer("xp").notNull(),
  reason: text("reason").notNull(),
  breakdown: jsonb("breakdown").$type<XpBreakdown>(),
  idempotencyKey: text("idempotencyKey").unique(),
  awardedOn: date("awardedOn").notNull(),
  createdAt: timestamp("createdAt", { withTimezone: true }).notNull().defaultNow(),
})

export const externalActivities = pgTable("external_activities", {
  id: serial("id").primaryKey(),
  playerId: integer("playerId")
    .notNull()
    .references(() => player.id, { onDelete: "cascade" }),
  occurredOn: date("occurredOn").notNull(),
  kind: text("kind").notNull(),
  skill: text("skill").notNull(),
  minutes: integer("minutes").notNull(),
  outcome: text("outcome").notNull(),
  purpose: text("purpose").notNull().default(""),
  interaction: text("interaction").notNull().default(""),
  evidenceDescription: text("evidenceDescription"),
  equivalenceDecision: text("equivalenceDecision").notNull().default("not_equivalent"),
  evidenceId: integer("evidenceId"),
  substitutedRoutineInstanceId: integer("substitutedRoutineInstanceId")
    .references(() => routineInstances.id, { onDelete: "set null" }),
  createdAt: timestamp("createdAt", { withTimezone: true }).notNull().defaultNow(),
})

export const adaptationReviews = pgTable("adaptation_reviews", {
  id: serial("id").primaryKey(),
  playerId: integer("playerId")
    .notNull()
    .references(() => player.id, { onDelete: "cascade" }),
  reviewType: text("reviewType").notNull(),
  periodStart: date("periodStart").notNull(),
  summary: jsonb("summary").$type<Record<string, unknown>>().notNull().default({}),
  accepted: boolean("accepted").notNull().default(false),
  state: text("state").notNull().default("available"),
  xpAwarded: integer("xpAwarded").notNull().default(0),
  completedAt: timestamp("completedAt", { withTimezone: true }),
  createdAt: timestamp("createdAt", { withTimezone: true }).notNull().defaultNow(),
})

export const trainingAuditEvents = pgTable("training_audit_events", {
  id: serial("id").primaryKey(),
  playerId: integer("playerId")
    .notNull()
    .references(() => player.id, { onDelete: "cascade" }),
  eventType: text("eventType").notNull(),
  entityType: text("entityType").notNull(),
  entityId: text("entityId").notNull(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("createdAt", { withTimezone: true }).notNull().defaultNow(),
})

export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  tier: text("tier").notNull(), // bronze | silver | gold | platinum | secret
  title: text("title").notNull(),
  description: text("description").notNull(),
  xp: integer("xp").notNull().default(100),
  secret: boolean("secret").notNull().default(false),
  unlockedAt: timestamp("unlockedAt", { withTimezone: true }),
})

export const evidenceLog = pgTable("evidence_log", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  notes: text("notes").notNull().default(""),
  category: text("category").notNull().default("general"),
  createdAt: timestamp("createdAt", { withTimezone: true }).notNull().defaultNow(),
})
