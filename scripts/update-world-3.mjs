import { Client } from "pg"

const client = new Client({ connectionString: process.env.DATABASE_URL })

const quests = [
  {
    slug: "pattern-scan", aliases: ["Pattern Scan"], kind: "main", title: "Pattern Scan", xp: 25, attributeKey: "grammar", sort: 10,
    description: "Diagnose the six A2 pattern families through short sentences before building a personalized study plan.",
    evidence: "Scores by family, frequent errors, and a personalized study plan.",
    details: {
      activity: "A 30–40 item diagnostic using brief sentences",
      steps: [
        "Complete 30–40 short-sentence items.",
        "Classify each family as understood, recognized but not produced, confused, or unknown.",
      ],
      successCriteria: ["Complete the diagnostic. This mission does not grant Mastery."],
      evidence: ["Score by family.", "Frequent errors.", "Personalized study plan."],
    },
  },
  {
    slug: "platzi-a2-foundations", aliases: ["Platzi A2 Foundations"], kind: "main", title: "Platzi A2 Foundations", xp: 70, attributeKey: "grammar", sort: 20,
    description: "Use relevant Platzi A2 instruction for every pattern family, then explain and produce each pattern independently.",
    evidence: "Progress captures, assessment results, original examples, corrections, and second attempts.",
    details: {
      activity: "Relevant A2 lessons from Platzi English Academy; do not invent course names",
      steps: [
        "For each family, complete the relevant A2 lesson and its practice or assessment.",
        "Explain the pattern in your own words.",
        "Create three personal examples and at least one spoken response.",
        "Correct errors and repeat the production.",
      ],
      successCriteria: [
        "Score at least 80% in guided practice.",
        "Produce the pattern correctly in four of five new prompts.",
        "Watching the video or completing the lesson alone does not count as mastery.",
      ],
      evidence: ["Progress capture.", "Assessment result.", "Original examples.", "Corrections and second attempt."],
    },
  },
  {
    slug: "sentence-miner-present-patterns", aliases: ["Sentence Miner I — Present Patterns", "Sentence Miner I"], kind: "main", title: "Sentence Miner I — Present Patterns", xp: 70, attributeKey: "grammar", sort: 30,
    description: "Mine 40–50 comprehensible sentences for basic order, routines, and actions in progress.",
    evidence: "Curated cards with sources plus the independent test result by pattern.",
    details: {
      steps: [
        "Extract 40–50 comprehensible sentences covering basic order, routines, and actions in progress.",
        "Include context and source, plus audio when available.",
        "Make each card test one main pattern only.",
      ],
      successCriteria: [
        "Study the cards for at least seven days.",
        "Score at least 85% on an independent 20-item test.",
        "No tested pattern scores below 80%.",
      ],
    },
  },
  {
    slug: "sentence-miner-past-stories", aliases: ["Sentence Miner II — Past and Stories"], kind: "main", title: "Sentence Miner II — Past and Stories", xp: 70, attributeKey: "grammar", sort: 40,
    description: "Mine 40–50 contextual sentences for past events, sequence, and basic narration.",
    evidence: "Curated cards, new-material result, retelling, and corrected form-and-meaning errors.",
    details: {
      steps: [
        "Extract 40–50 sentences covering past events, sequence, and narration.",
        "Avoid isolated sentences without context.",
        "Reuse vocabulary from World 2.",
      ],
      successCriteria: [
        "Score at least 85% on new material.",
        "Retell a brief story without copying the original.",
        "Repair errors of both form and meaning.",
      ],
    },
  },
  {
    slug: "sentence-miner-plans-questions-negatives", aliases: ["Sentence Miner III — Plans, Questions and Negatives"], kind: "main", title: "Sentence Miner III — Plans, Questions and Negatives", xp: 70, attributeKey: "grammar", sort: 50,
    description: "Mine 40–50 contextual sentences for plans, predictions, questions, negations, and basic connectors.",
    evidence: "Curated cards, result by family, and a brief conversation recording or transcript.",
    details: {
      steps: [
        "Extract 40–50 sentences covering plans, predictions, questions, and negations.",
        "Include different auxiliaries already taught and basic connectors.",
      ],
      successCriteria: [
        "Score at least 85% overall.",
        "No tested family scores below 80%.",
        "Use the patterns correctly in a brief conversation.",
      ],
    },
  },
  {
    slug: "pattern-transformations", aliases: ["Pattern Transformations", "The Three Timelines"], kind: "main", title: "Pattern Transformations", xp: 80, attributeKey: "grammar", sort: 60,
    description: "Transform 30 unseen sentences across polarity, question form, time, person, intention, and personal response.",
    evidence: "Initial attempt, feedback, corrected attempt, and result by transformation category.",
    details: {
      steps: [
        "Transform 30 unseen sentences: affirmative to negative, affirmative to question, present to past, event to plan, first to third person, and statement to personal response.",
        "Correct every error and complete a new equivalent item.",
      ],
      successCriteria: ["Score at least 85% overall.", "No transformation type scores below 80%."],
      evidence: ["Initial attempt.", "Feedback.", "Corrected attempt.", "Result by category."],
    },
  },
  {
    slug: "question-smith", aliases: ["Question Smith", "Question Master"], kind: "main", title: "Question Smith", xp: 60, attributeKey: "speaking", sort: 70,
    description: "Conduct an eight-minute interview using prepared opening questions and spontaneous follow-ups without a complete script.",
    evidence: "Transcript or recording, detected errors, and corrected reformulations.",
    details: {
      activity: "ChatGPT Voice, a tutor, or a conversation partner",
      steps: [
        "Prepare only five opening questions.",
        "Conduct an eight-minute interview and ask spontaneous follow-up questions.",
        "Answer questions you receive as well.",
        "Include questions with be, do, does, did, and other patterns already learned.",
      ],
      successCriteria: [
        "At least 85% correct interrogative word order.",
        "Form spontaneous follow-up questions.",
        "Do not depend on a complete script.",
      ],
      evidence: ["Transcript or recording.", "Detected errors.", "Corrected reformulations."],
    },
  },
  {
    slug: "read-notice-retell", aliases: ["Read, Notice, Retell"], kind: "main", title: "Read, Notice, Retell", xp: 70, attributeKey: "reading", sort: 80,
    description: "Read or listen to three comprehensible A2 stories, notice target patterns, and retell one in your own words.",
    evidence: "Comprehension results, identified patterns, and a recording or text of the retelling.",
    details: {
      activity: "LingQ or equivalent A2 material",
      steps: [
        "Read or listen to three comprehensible stories.",
        "Answer comprehension questions without consulting the text.",
        "Identify target patterns and retell one story in your own words.",
        "Extract only high-value sentences.",
      ],
      successCriteria: [
        "Score at least 80% on comprehension.",
        "Use at least five target patterns correctly in the retelling.",
        "Do not copy complete sentences from the original.",
      ],
      evidence: ["Comprehension results.", "Patterns identified.", "Retelling recording or text."],
    },
  },
  {
    slug: "shifting-timeline", aliases: ["The Shifting Timeline"], kind: "transfer", title: "The Shifting Timeline", xp: 80, attributeKey: "grammar", sort: 90,
    description: "Transfer the pattern families to an unseen story, unexpected questions, a shifted retelling, and a new role-play.",
    evidence: "Initial text or audio, feedback, second production, and result by family.",
    details: {
      steps: [
        "Read a short unseen story and answer questions in an unexpected order.",
        "Retell it from another person or time reference.",
        "Join a role-play on a different topic.",
        "Use World 2 vocabulary in new combinations.",
      ],
      successCriteria: [
        "Score at least 85% overall.",
        "No family scores below 80%.",
        "Make no more than two critical temporal-meaning errors.",
        "Make at least one effective self-correction when an error appears.",
      ],
      evidence: ["Initial text or audio.", "Feedback.", "Second production.", "Result by family."],
    },
  },
  {
    slug: "story-weaver", aliases: ["Story Weaver"], kind: "side", title: "Story Weaver", xp: 50, attributeKey: "writing", sort: 100,
    description: "Write and independently revise a 120–150 word story using mostly known vocabulary and at least four pattern families.",
    evidence: "First draft, feedback, second draft, and a list of understood changes.",
    details: {
      steps: [
        "Write 120–150 words using mostly known vocabulary and at least four pattern families.",
        "Receive feedback and rewrite without directly copying the correction.",
      ],
      evidence: ["First draft.", "Feedback.", "Second draft.", "List of changes understood."],
    },
  },
  {
    slug: "grammar-error-hunt", aliases: ["Grammar Error Hunt", "Grammar Bug Hunt"], kind: "side", title: "Grammar Error Hunt", xp: 30, attributeKey: "grammar", sort: 110,
    description: "Maintain an active repair log for ten recurring errors and retest each pattern after several days.",
    evidence: "Complete error log with delayed-retest results.",
    details: {
      steps: [
        "Record ten recurring errors and classify them by pattern.",
        "Create a correction and two new examples for each.",
        "Retest them several days later.",
      ],
    },
  },
  {
    slug: "personal-pattern-journal", aliases: ["Personal Pattern Journal"], kind: "side", title: "Personal Pattern Journal", xp: 30, attributeKey: "writing", sort: 120,
    description: "Write three brief personal entries across present routine, past event, and future plan, then record one orally.",
    evidence: "Three entries and one oral recording using corrected World 3 patterns.",
    details: {
      steps: [
        "Write one entry about a current routine, one about a past event, and one about a future plan.",
        "Reuse vocabulary from World 2.",
        "Record an oral version of one entry.",
      ],
    },
  },
  {
    slug: "timeline-repair", aliases: ["Timeline Repair"], kind: "repair", title: "Timeline Repair", xp: 20, attributeKey: "grammar", sort: 140, isTemplate: true,
    description: "Repair one family whose temporal meaning and grammatical form do not match.",
    evidence: "Contrast results, explanation, five new sentences, and a different-topic retest.",
    details: {
      trigger: "Activates once per family when temporal meaning and form do not match.",
      steps: ["Compare two examples.", "Explain the difference.", "Complete ten contrasts.", "Produce five new sentences.", "Repeat with another topic."],
    },
  },
  {
    slug: "question-negation-repair", aliases: ["Question and Negation Repair"], kind: "repair", title: "Question and Negation Repair", xp: 20, attributeKey: "grammar", sort: 150, isTemplate: true,
    description: "Repair an auxiliary, word-order, double-marking, negation, or short-answer pattern through corrected production.",
    evidence: "Corrected examples and a new brief conversation.",
    details: {
      trigger: "Activates per pattern for a missing auxiliary, incorrect order, double verbal marking, incorrect negation, or inconsistent short answer.",
      steps: ["Correct the pattern.", "Produce new examples.", "Complete a new brief conversation."],
    },
  },
  {
    slug: "sentence-card-repair", aliases: ["Sentence Card Repair"], kind: "repair", title: "Sentence Card Repair", xp: 10, attributeKey: "grammar", sort: 160, isTemplate: true,
    description: "Repair a batch of unclear or visually memorized sentence cards so each tests one understandable pattern.",
    evidence: "Repaired cards and a delayed retest with reliable prompts.",
    details: {
      trigger: "Activates per batch when a cloze allows several answers, has too many blanks, lacks context, is visually memorized, or does not expose the target pattern.",
      steps: ["Reduce the card to one clear pattern.", "Add sufficient context.", "Remove accidental visual cues.", "Retest after several days."],
    },
  },
  {
    slug: "grammar-translation-dependence-repair", aliases: ["Translation Dependence Repair"], kind: "repair", title: "Translation Dependence Repair", xp: 15, attributeKey: "grammar", sort: 170, isTemplate: true,
    description: "Repair a batch of patterns that are systematically constructed from Spanish rather than retrieved from meaning.",
    evidence: "Revised cues and successful production in a different situation.",
    details: {
      trigger: "Activates per batch when the player systematically constructs the pattern from Spanish.",
      steps: ["Replace the prompt with a scene, intention, or context.", "Retrieve the pattern from meaning.", "Use it in a different situation."],
    },
  },
  {
    slug: "second-awakening", aliases: ["The Second Awakening"], kind: "retention", title: "The Second Awakening", xp: 50, attributeKey: "grammar", sort: 200,
    description: "Retest the A2 pattern families exactly seven days after the final boss without immediately preceding review.",
    evidence: "Overall and family scores, new-prompt productions, critical-error check, and evidence location.",
    details: {
      retentionWindowDays: { min: 7, max: 7 },
      steps: [
        "Wait exactly seven days after the final boss without immediate review.",
        "Complete 20 recognition items, 10 transformations, a brief writing task, and a four-minute conversation.",
        "Use material and topics different from the final boss.",
      ],
      successCriteria: [
        "Score at least 85% overall.",
        "No family scores below 80%.",
        "No repaired critical error reappears.",
      ],
    },
  },
].map((quest) => ({ requiredForCompletion: ["main", "transfer", "retention"].includes(quest.kind), isTemplate: false, ...quest }))

const sharedIssueFields = [
  { name: "criticalTemporalMeaningErrors", label: "Critical temporal-meaning errors", type: "number", required: true, min: 0 },
  { name: "temporalMeaningErrors", label: "Temporal-meaning errors", type: "textarea", placeholder: "List the family and error." },
  { name: "questionNegationErrors", label: "Question and negation errors", type: "textarea", placeholder: "List missing auxiliaries, order, negation, or short-answer errors." },
  { name: "wordOrderAuxiliaryErrors", label: "Word-order and auxiliary errors", type: "textarea" },
  { name: "patternsBelowMinimum", label: "Patterns below minimum", type: "textarea", placeholder: "Leave empty only when every required pattern passed." },
  { name: "selfCorrections", label: "Effective self-corrections", type: "textarea", placeholder: "Record what was corrected and how." },
  { name: "translationDependency", label: "Systematic translation dependency detected?", type: "boolean", required: true },
  { name: "itemBankUsed", label: "Prompt bank used", type: "text", required: true },
  { name: "evidenceLocation", label: "Evidence location", type: "text", required: true },
]

const grammarRepairMappings = [
  { field: "criticalTemporalMeaningErrors", templateSlug: "timeline-repair" },
  { field: "patternsBelowMinimum", templateSlug: "timeline-repair", splitItems: true },
  { field: "questionNegationErrors", templateSlug: "question-negation-repair" },
  { field: "wordOrderAuxiliaryErrors", templateSlug: "question-negation-repair" },
  { field: "translationDependency", templateSlug: "grammar-translation-dependence-repair" },
]

const repairPrefixes = [
  "timeline-repair-instance-",
  "question-negation-repair-instance-",
  "sentence-card-repair-instance-",
  "grammar-translation-dependence-repair-instance-",
]

const bosses = [
  {
    kind: "mini", name: "The Tense Specter", aliases: ["The Tense Specter", "The Tense Wraith"], title: "Three-Phase Timeline Trial", xp: 150,
    evaluates: "Temporal reference and meaning across unexpected prompts, unscripted narration, and spontaneous follow-up questions.",
    howToDefeat: "Pass all three timelines without allowing a strong average to hide a weak time reference.",
    details: {
      phases: [
        { title: "Phase 1 — Timeline Cards", items: ["12 unexpected prompts: four present, four past, and four plans or predictions."] },
        { title: "Phase 2 — Yesterday, Today, Tomorrow", items: ["Give a five-minute oral narrative without a script.", "Keywords are allowed; complete prepared sentences are not."] },
        { title: "Phase 3 — Follow-up Ambush", items: ["Answer six follow-up questions that were not known in advance."] },
      ],
      victory: [
        "At least 85% overall.",
        "No timeline below 80%.",
        "No more than two critical errors that change temporal meaning.",
        "Minor errors may be self-corrected.",
      ],
      failure: ["Generate a repair mission for each weak family.", "Use different questions and topics on the next attempt."],
      blockingRepairPrefixes: repairPrefixes,
      resultFields: [
        { name: "overallScore", label: "Overall score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "presentTimelineScore", label: "Present timeline score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "pastTimelineScore", label: "Past timeline score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "plansTimelineScore", label: "Plans and predictions score (%)", type: "number", required: true, min: 0, max: 100 },
        ...sharedIssueFields,
      ],
      passRules: [
        { field: "overallScore", label: "overall score ≥ 85%", operator: "gte", value: 85 },
        { field: "presentTimelineScore", label: "present timeline ≥ 80%", operator: "gte", value: 80 },
        { field: "pastTimelineScore", label: "past timeline ≥ 80%", operator: "gte", value: 80 },
        { field: "plansTimelineScore", label: "plans and predictions ≥ 80%", operator: "gte", value: 80 },
        { field: "criticalTemporalMeaningErrors", label: "no more than two critical temporal errors", operator: "lte", value: 2 },
        { field: "patternsBelowMinimum", label: "no pattern below minimum", operator: "empty" },
      ],
      repairMappings: grammarRepairMappings,
    },
  },
  {
    kind: "final", name: "Syntax, the Pattern Weaver", aliases: ["Syntax, the Pattern Weaver", "Syntaxis, the Pattern Weaver"], title: "Four-Phase Living Patterns Trial", xp: 300,
    evaluates: "Recognition, transformation, personal writing, and spontaneous speech across all six A2 pattern families.",
    howToDefeat: "Complete all four phases with at least 85% overall, every family and rubric dimension at 80% or higher, and all mandatory repairs closed.",
    details: {
      phases: [
        { title: "Phase 1 — Pattern Recognition", items: ["30 new sentences.", "Choose or explain the form that fits the context.", "Pass with at least 85%."] },
        { title: "Phase 2 — Transformation Forge", items: ["Complete 24 question, negation, time-reference, and person transformations.", "Pass with at least 85% overall and no transformation type below 80%."] },
        { title: "Phase 3 — Written Pattern Trial", items: ["Write 120–150 words on an unexpected topic using at least four families.", "Submit a first draft and a reasoned revision."] },
        { title: "Phase 4 — Spoken Pattern Trial", items: ["Hold an eight-minute conversation with unknown questions.", "Include description, narration, and plans without a complete script."] },
      ],
      notes: [
        "Use a fixed prompt and rubric covering meaning fit, word order, questions and negations, agreement and auxiliaries, comprehensibility, variety, self-correction, and translation dependence.",
        "ChatGPT may administer or review the exam, but the result, transcript, and corrections must be saved manually.",
      ],
      victory: ["At least 85% overall.", "No family or rubric dimension below 80%.", "No critical pattern ignored.", "All mandatory repairs closed."],
      failure: ["Record every weak family and error type.", "Activate repairs and use a different prompt bank on the next attempt."],
      blockingRepairPrefixes: repairPrefixes,
      resultFields: [
        { name: "overallScore", label: "Overall score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "recognitionScore", label: "Pattern Recognition score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "transformationScore", label: "Transformation Forge score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "lowestTransformationTypeScore", label: "Lowest transformation type (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "writtenTrialCompleted", label: "Written Pattern Trial completed with a reasoned revision?", type: "boolean", required: true },
        { name: "spokenTrialCompleted", label: "Eight-minute Spoken Pattern Trial completed without a full script?", type: "boolean", required: true },
        { name: "basicOrderBeHaveScore", label: "Basic order, be, have and existence (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "presentRoutinesScore", label: "Present routines and facts (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "progressContrastScore", label: "Actions in progress vs routines (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "pastNarrativeScore", label: "Past events and narration (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "plansPredictionsScore", label: "Plans, intentions and predictions (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "questionsNegationsConnectorsScore", label: "Questions, negations and A2 connectors (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "meaningFitScore", label: "Meaning fit rubric (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "wordOrderScore", label: "Word order rubric (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "questionNegationScore", label: "Questions and negations rubric (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "agreementAuxiliariesScore", label: "Agreement and auxiliaries rubric (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "comprehensibilityScore", label: "Comprehensibility rubric (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "varietyScore", label: "Variety rubric (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "selfCorrectionScore", label: "Self-correction rubric (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "translationIndependenceScore", label: "Translation independence rubric (%)", type: "number", required: true, min: 0, max: 100 },
        ...sharedIssueFields,
      ],
      passRules: [
        { field: "overallScore", label: "overall score ≥ 85%", operator: "gte", value: 85 },
        { field: "recognitionScore", label: "Pattern Recognition ≥ 85%", operator: "gte", value: 85 },
        { field: "transformationScore", label: "Transformation Forge ≥ 85%", operator: "gte", value: 85 },
        { field: "lowestTransformationTypeScore", label: "every transformation type ≥ 80%", operator: "gte", value: 80 },
        { field: "writtenTrialCompleted", label: "Written Pattern Trial completed", operator: "eq", value: true },
        { field: "spokenTrialCompleted", label: "Spoken Pattern Trial completed", operator: "eq", value: true },
        ...["basicOrderBeHaveScore", "presentRoutinesScore", "progressContrastScore", "pastNarrativeScore", "plansPredictionsScore", "questionsNegationsConnectorsScore"].map((field) => ({ field, label: `${field} ≥ 80%`, operator: "gte", value: 80 })),
        ...["meaningFitScore", "wordOrderScore", "questionNegationScore", "agreementAuxiliariesScore", "comprehensibilityScore", "varietyScore", "selfCorrectionScore", "translationIndependenceScore"].map((field) => ({ field, label: `${field} ≥ 80%`, operator: "gte", value: 80 })),
        { field: "patternsBelowMinimum", label: "no pattern below minimum", operator: "empty" },
        { field: "translationDependency", label: "no systematic translation dependency", operator: "eq", value: false },
      ],
      repairMappings: grammarRepairMappings,
    },
  },
]

async function upsertQuest(worldId, quest) {
  const candidates = [...new Set([quest.title, ...quest.aliases])]
  const existing = await client.query(
    `select id from quests where "worldId" = $1 and (slug = $2 or title = any($3::text[]))
     order by case when slug = $2 then 0 else 1 end, id limit 1`,
    [worldId, quest.slug, candidates],
  )
  const values = [quest.slug, quest.kind, quest.title, quest.description, quest.evidence, quest.xp, quest.attributeKey, quest.details, quest.requiredForCompletion, quest.isTemplate, quest.sort]
  if (existing.rows[0]) {
    await client.query(
      `update quests set slug=$1, kind=$2, title=$3, description=$4, evidence=$5, xp=$6,
       "attributeKey"=$7, details=$8, "requiredForCompletion"=$9, "isTemplate"=$10, sort=$11 where id=$12`,
      [...values, existing.rows[0].id],
    )
    return existing.rows[0].id
  }
  const inserted = await client.query(
    `insert into quests ("worldId",slug,kind,title,description,evidence,xp,"attributeKey",details,"requiredForCompletion","isTemplate",sort)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) returning id`,
    [worldId, ...values],
  )
  return inserted.rows[0].id
}

async function upsertBoss(worldId, boss) {
  const candidates = [...new Set([boss.name, ...boss.aliases])]
  const existing = await client.query(
    `select id from bosses where "worldId"=$1 and (name=any($2::text[]) or kind=$3)
     order by case when name=any($2::text[]) then 0 else 1 end, id limit 1`,
    [worldId, candidates, boss.kind],
  )
  if (existing.rows[0]) {
    await client.query(
      `update bosses set kind=$1,name=$2,title=$3,evaluates=$4,"howToDefeat"=$5,xp=$6,details=$7 where id=$8`,
      [boss.kind, boss.name, boss.title, boss.evaluates, boss.howToDefeat, boss.xp, boss.details, existing.rows[0].id],
    )
    return existing.rows[0].id
  }
  const inserted = await client.query(
    `insert into bosses ("worldId",kind,name,title,evaluates,"howToDefeat",xp,details)
     values ($1,$2,$3,$4,$5,$6,$7,$8) returning id`,
    [worldId, boss.kind, boss.name, boss.title, boss.evaluates, boss.howToDefeat, boss.xp, boss.details],
  )
  return inserted.rows[0].id
}

async function main() {
  await client.connect()
  try {
    await client.query("begin")
    await client.query(`alter table worlds add column if not exists "targetVariety" text not null default ''`)
    await client.query(`alter table worlds add column if not exists "varietyNote" text not null default ''`)
    await client.query(`alter table worlds add column if not exists protocol text[] not null default '{}'`)
    await client.query(`alter table worlds add column if not exists "protocolNote" text not null default ''`)
    await client.query(`alter table worlds add column if not exists "focusTitle" text not null default ''`)
    await client.query(`alter table worlds add column if not exists "focusAreas" text[] not null default '{}'`)
    await client.query(`alter table worlds add column if not exists "focusNote" text not null default ''`)
    await client.query(`alter table quests add column if not exists slug text not null default ''`)
    await client.query(`alter table quests add column if not exists details jsonb not null default '{}'::jsonb`)
    await client.query(`alter table quests add column if not exists "requiredForCompletion" boolean not null default true`)
    await client.query(`alter table quests add column if not exists "isTemplate" boolean not null default false`)
    await client.query(`alter table quests add column if not exists sort integer not null default 0`)
    await client.query(`alter table bosses add column if not exists details jsonb not null default '{}'::jsonb`)
    await client.query(`alter table bosses add column if not exists "resultOutcome" text`)
    await client.query(`alter table bosses add column if not exists "resultNotes" text`)
    await client.query(`alter table bosses add column if not exists "resultData" jsonb not null default '{}'::jsonb`)
    await client.query(`alter table bosses add column if not exists "resultRecordedAt" timestamptz`)

    const worldRow = (await client.query(`select id from worlds where num=3 limit 1`)).rows[0]
    if (!worldRow) throw new Error("World 3 does not exist")
    const worldId = worldRow.id
    await client.query(
      `update worlds set title=$1,tagline=$2,cefr=$3,story=$4,objective=$5,skills=$6,
       "targetVariety"=$7,"varietyNote"=$8,rewards=$9,protocol=$10,"protocolNote"=$11,
       pitfalls=$12,resources=$13,"focusTitle"=$14,"focusAreas"=$15,"focusNote"=$16 where id=$17`,
      [
        "The Grammar Awakens",
        "Discover patterns in real sentences, then use them in new situations",
        "A2",
        "Your words are ready to combine into meaning. In this world, grammar is not a collection of isolated rules but a set of patterns discovered through understandable sentences, stories and conversations. Study each pattern with guided instruction, notice it in real material, retrieve it from memory, and then use it in situations you have not rehearsed.",
        "Understand and produce the core A2 pattern families in unfamiliar sentences, personal writing and spontaneous speech; achieve at least 85% overall with no pattern family below 80%; build and retain a curated bank of 120–150 contextual sentence cards; and demonstrate the same patterns again seven days later with new prompts.",
        ["grammar", "reading", "writing", "speaking"],
        "",
        "",
        "Available on entry: Guided LingQ Mode.\nOn completion: Unlock World 4.\nUnlock Open LingQ Immersion Mode.\nUnlock the first writing campaigns.\nGrant Mastery: Living Patterns I.\nB1 content remains locked except for optional extensions.",
        [],
        "",
        "Do not study rules in isolation, collect context-free sentences, overload cloze cards, let averages hide weak families, depend on Spanish construction, or use a complete script as spontaneous production.",
        "Relevant Platzi English Academy A2 instruction without invented course names; LingQ or equivalent comprehensible A2 material; Anki for a curated 120–150-card sentence bank; ChatGPT Voice, a tutor, or a partner for interaction; Obsidian for evidence, errors, and revisions.",
        "Core A2 pattern families",
        [
          "Basic order, be, have, and existence.",
          "Present routines and facts.",
          "Actions in progress and contrast with routines.",
          "Past events and basic narration.",
          "Plans, intentions, and predictions.",
          "Questions, negations, and A2 connectors.",
        ],
        "Grammar, reading, writing, and speaking are primary. Vocabulary and pronunciation continue as secondary maintenance. The final lesson mapping must follow real Platzi content.",
        worldId,
      ],
    )

    const questIds = []
    for (const quest of quests) questIds.push(await upsertQuest(worldId, quest))
    const bossIds = []
    for (const boss of bosses) bossIds.push(await upsertBoss(worldId, boss))
    await client.query("commit")
    console.log(`Updated World 3 with ${questIds.length} quest definitions and ${bossIds.length} bosses.`)
  } catch (error) {
    await client.query("rollback")
    throw error
  } finally {
    await client.end()
  }
}

main().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
