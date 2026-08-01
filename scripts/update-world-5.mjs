import { Client } from "pg"

const client = new Client({ connectionString: process.env.DATABASE_URL })

const quests = [
  {
    slug: "production-baseline", aliases: ["Production Baseline"], kind: "main", title: "Production Baseline", xp: 25, attributeKey: "speaking", sort: 10,
    description: "Diagnose productive ability through an unprepared monologue, interactive conversation, and independent writing task.",
    evidence: "Recording, 250-word text, dimension scores, and three priority bottlenecks.",
    details: {
      steps: ["Give a three-minute monologue.", "Hold a ten-minute conversation.", "Write a 250-word text.", "Do not prepare complete answers and use one fixed rubric."],
      successCriteria: ["Complete the diagnosis. This mission does not grant Mastery."],
      evidence: ["Recording.", "Text.", "Scores by dimension.", "Three priority bottlenecks."],
    },
  },
  {
    slug: "platzi-b2-communication-lab", aliases: ["Platzi B2 Communication Lab"], kind: "main", title: "Platzi B2 Communication Lab", xp: 70, attributeKey: "speaking", sort: 20,
    description: "Turn relevant Platzi B2 instruction into independent conversational and written production.",
    evidence: "Progress capture, initial and corrected production, and new-task retest result.",
    details: {
      activity: "Relevant Platzi B2 blocks; add exact course or lesson names only after they are provided",
      steps: [
        "Complete the relevant explanation and guided practice.",
        "Retrieve its structures and strategies without consulting the lesson.",
        "Create personal examples, use them in a brief conversation, and apply them to a text.",
        "Correct and produce again.",
      ],
      successCriteria: ["Score at least 80% in guided practice.", "Score at least 85% on a new task.", "Completing a lesson alone does not count."],
    },
  },
  {
    slug: "prosody-gauntlet", aliases: ["The Prosody Gauntlet", "The Shadowing Gauntlet"], kind: "main", title: "The Prosody Gauntlet", xp: 90, attributeKey: "pronunciation", sort: 30,
    description: "Complete 12 targeted sessions across rhythm, stress, linking, reductions, and intonation, then transfer them to a new clip.",
    evidence: "Initial, guided, and corrected recordings plus the unpracticed transfer clip.",
    details: {
      steps: [
        "Complete 12 directed sessions, training rhythm, word and sentence stress, linking, reductions, and intonation separately.",
        "Use multiple speakers and clips.",
        "Record an initial attempt, guided imitation, and corrected attempt.",
        "Finish with a clip never practiced before.",
      ],
      successCriteria: [
        "Show observable improvement in at least four dimensions.",
        "Reach at least 85% intelligibility.",
        "Transfer acceptably to the new clip.",
        "An identical accent is not required.",
      ],
    },
  },
  {
    slug: "conversation-ladder", aliases: ["The Conversation Ladder", "30 Minutes Standing"], kind: "main", title: "The Conversation Ladder", xp: 120, attributeKey: "speaking", sort: 40,
    description: "Climb six progressively longer conversations while varying partner, topic, purpose, and interaction type.",
    evidence: "Six recordings or transcripts, dimension rubrics, feedback, and repaired breakdowns.",
    details: {
      steps: [
        "Complete two 10–15 minute, two 20-minute, and two 30-minute conversations.",
        "Vary the partner or agent, topic, purpose, and interaction type.",
        "Include summary or explanation, opinion, follow-up questions, reformulation, clarification, and personal connection.",
      ],
      successCriteria: [
        "Score at least 85% overall on the final two conversations.",
        "No dimension scores below 80%.",
        "Carry a substantial share of the interaction without a complete script.",
        "Repair breakdowns without abandoning the conversation.",
      ],
    },
  },
  {
    slug: "interaction-arsenal", aliases: ["The Interaction Arsenal"], kind: "main", title: "The Interaction Arsenal", xp: 70, attributeKey: "speaking", sort: 50,
    description: "Build a functional arsenal for clarification, reformulation, turn management, repair, and nuanced agreement.",
    evidence: "Twenty micro-role-plays, five unexpected situations, feedback, and second attempts.",
    details: {
      steps: [
        "Practice natural time-gaining, clarification, comprehension checks, reformulation, self-correction, polite interruption, thread recovery, and partial agreement or disagreement.",
        "Complete 20 micro-role-plays and five unexpected situations.",
        "Repeat after feedback.",
      ],
      successCriteria: ["Produce at least 85% functional responses.", "Repair at least four of five unexpected situations."],
    },
  },
  {
    slug: "writing-forge", aliases: ["The Writing Forge"], kind: "main", title: "The Writing Forge", xp: 140, attributeKey: "writing", sort: 60,
    description: "Write, evaluate, classify, and independently revise six 250–350 word texts across distinct genres.",
    evidence: "Six draft-feedback-revision sets with error classifications and improvement explanations.",
    details: {
      steps: [
        "Write six 250–350 word texts: argued opinion, narrative, comparison, formal or semi-formal email, explanation or report, and response to an unexpected situation.",
        "For each, write an independent first draft, receive rubric feedback, classify errors, rewrite without copying, and explain the improvements.",
      ],
      successCriteria: ["Score at least 85% overall on the final two texts.", "No dimension scores below 80%.", "Previously repaired critical errors do not reappear."],
    },
  },
  {
    slug: "input-to-output", aliases: ["From Input to Output"], kind: "main", title: "From Input to Output", xp: 80, attributeKey: "speaking", sort: 70,
    description: "Transform understood World 4 content into summary, opinion, comparison, conversation, and independent writing.",
    evidence: "Source reference, summary, opinion, ten-minute conversation, and 200–250 word response.",
    details: {
      steps: ["Read or listen to one understood World 4 piece.", "Summarize it, express an opinion, and compare it with another idea.", "Discuss it for ten minutes and write a 200–250 word response."],
      successCriteria: ["Use the content accurately.", "Organize production clearly.", "Answer unexpected questions.", "Do not copy complete expressions from the source."],
    },
  },
  {
    slug: "unscripted-arena", aliases: ["The Unscripted Arena"], kind: "transfer", title: "The Unscripted Arena", xp: 80, attributeKey: "speaking", sort: 80,
    description: "Transfer productive ability to a new partner, unpracticed role-play, unfamiliar topic, collaborative problem, and randomly assigned writing genre.",
    evidence: "Conversation recording, collaborative outcome, rubric, repair strategies, and 250-word text.",
    details: {
      steps: ["Use a different partner or agent for an unknown role-play on a moderately unfamiliar topic.", "Solve a problem collaboratively in a 15-minute conversation.", "Write a 250-word follow-up in a randomly assigned genre."],
      successCriteria: ["Score at least 85% overall.", "No productive dimension scores below 80%.", "Resolve the communicative objective.", "Use at least two repair strategies.", "Do not depend on memorized answers.", "Maintain coherence and appropriate register in writing."],
    },
  },
  {
    slug: "debate-club", aliases: ["Debate Club"], kind: "side", title: "Debate Club", xp: 60, attributeKey: "speaking", sort: 100,
    description: "Defend both sides of four progressive topics, including one new topic without extensive preparation.",
    evidence: "Recording, argument map, and reused expressions.",
    details: { steps: ["For four topics, include a thesis, reasons, examples, counterargument, and response to the counterargument.", "Use one new topic without extensive preparation."] },
  },
  {
    slug: "prosody-mimic", aliases: ["Prosody Mimic", "Accent Mimic"], kind: "side", title: "Prosody Mimic", xp: 40, attributeKey: "pronunciation", sort: 110,
    description: "Imitate the prosodic pattern of a 45–60 second clip and transfer it to your own text.",
    evidence: "Original audio, two attempts, and transferred personal production.",
    details: { steps: ["Choose a 45–60 second clip.", "Imitate rhythm, emphasis, linking, and intonation.", "Compare attempts and apply the same patterns to your own text."] },
  },
  {
    slug: "storytellers-circle", aliases: ["The Storyteller’s Circle", "The Storyteller's Circle"], kind: "side", title: "The Storyteller’s Circle", xp: 40, attributeKey: "speaking", sort: 120,
    description: "Tell a five-minute story, answer unexpected questions, and retell it from another perspective or order.",
    evidence: "Initial story, questions, and transformed retelling recording.",
    details: { steps: ["Tell a five-minute story.", "Answer unexpected questions.", "Retell it from another perspective or in another order."] },
  },
  {
    slug: "fluency-breakdown-repair", aliases: ["Fluency Breakdown Repair"], kind: "repair", title: "Fluency Breakdown Repair", xp: 20, attributeKey: "speaking", sort: 140, isTemplate: true,
    description: "Repair one pattern behind prolonged blocks, very short answers, repeated loss of thread, or excessive fillers.",
    evidence: "Minimal plan, reformulated production, and successful new-topic role-play.",
    details: { trigger: "Activates once per fluency-breakdown pattern.", steps: ["Use minimal planning.", "Reformulate the failed production.", "Complete a new role-play on another topic."] },
  },
  {
    slug: "interaction-repair", aliases: ["Interaction Repair"], kind: "repair", title: "Interaction Repair", xp: 20, attributeKey: "speaking", sort: 150, isTemplate: true,
    description: "Repair one missing function for clarification, follow-up, misunderstanding, turn maintenance, or conversation closing.",
    evidence: "Practiced function and successful use in a different interaction.",
    details: { trigger: "Activates once per failed interaction function.", steps: ["Identify and practice the missing function.", "Use it in a different interaction."] },
  },
  {
    slug: "pronunciation-prosody-repair", aliases: ["Pronunciation and Prosody Repair"], kind: "repair", title: "Pronunciation and Prosody Repair", xp: 20, attributeKey: "pronunciation", sort: 160, isTemplate: true,
    description: "Reactivate World 1 repair protocols for a sound or prosodic pattern that reduces intelligibility or changes meaning.",
    evidence: "Before-and-after recordings plus transfer to different material.",
    details: { trigger: "Activates once per problematic sound, rhythm, stress, linking, or intonation pattern.", steps: ["Reopen the relevant World 1 protocol.", "Practice and record the pattern.", "Transfer it to different material."] },
  },
  {
    slug: "grammar-lexical-repair", aliases: ["Grammar and Lexical Repair"], kind: "repair", title: "Grammar and Lexical Repair", xp: 15, attributeKey: "grammar", sort: 170, isTemplate: true,
    description: "Repair a batch of recurring tense, aspect, order, agreement, collocation, lexical-choice, or literal-translation errors.",
    evidence: "Classified errors, corrected examples, and a new production retest.",
    details: { trigger: "Activates per recurring grammar or lexical batch.", steps: ["Classify and correct the pattern.", "Create new examples.", "Retest it in new production."] },
  },
  {
    slug: "writing-structure-repair", aliases: ["Writing Structure Repair"], kind: "repair", title: "Writing Structure Repair", xp: 20, attributeKey: "writing", sort: 180, isTemplate: true,
    description: "Repair one writing dimension involving organization, cohesion, development, register, task fulfillment, or independent revision.",
    evidence: "Revised section and a new independent writing sample.",
    details: { trigger: "Activates once per failed writing dimension.", steps: ["Diagnose the dimension.", "Revise without copying.", "Demonstrate it in a new writing sample."] },
  },
  {
    slug: "second-bell", aliases: ["The Second Bell"], kind: "retention", title: "The Second Bell", xp: 50, attributeKey: "speaking", sort: 200,
    description: "Retest independent production exactly seven days after the final boss using a new voice, topic, situation, and writing task.",
    evidence: "New 15-minute conversation, 200–250 word text, dimension scores, repair stability, and evidence location.",
    details: {
      retentionWindowDays: { min: 7, max: 7 },
      steps: ["Wait exactly seven days without immediate review.", "Hold a new 15-minute conversation with a different partner or voice and a different topic and situation.", "Write a 200–250 word text on a new task."],
      successCriteria: ["Score at least 85% overall.", "No dimension scores below 80%.", "Previous repairs remain stable.", "Retain interaction and self-correction strategies."],
    },
  },
].map((quest) => ({ requiredForCompletion: ["main", "transfer", "retention"].includes(quest.kind), isTemplate: false, ...quest }))

const issueFields = [
  { name: "selfCorrections", label: "Self-corrections", type: "textarea", placeholder: "Record effective and missed corrections." },
  { name: "communicationBreakdowns", label: "Communication breakdowns", type: "textarea", placeholder: "Record major blocks and whether they were repaired." },
  { name: "supportPreparationUsed", label: "Support or preparation used", type: "textarea", required: true },
  { name: "partnerAgent", label: "Partner or agent", type: "text", required: true },
  { name: "topicTaskBank", label: "Topic and task bank", type: "text", required: true },
  { name: "evidenceLocation", label: "Evidence location", type: "text", required: true },
  { name: "fluencyBreakdownPatterns", label: "Fluency breakdown patterns requiring repair", type: "textarea" },
  { name: "interactionFailures", label: "Interaction functions requiring repair", type: "textarea" },
  { name: "pronunciationProsodyPatterns", label: "Pronunciation or prosody patterns requiring repair", type: "textarea" },
  { name: "grammarLexicalErrors", label: "Recurring grammar or lexical errors", type: "textarea" },
  { name: "writingStructureFailures", label: "Writing dimensions requiring repair", type: "textarea" },
]

const repairMappings = [
  { field: "fluencyBreakdownPatterns", templateSlug: "fluency-breakdown-repair", splitItems: true },
  { field: "interactionFailures", templateSlug: "interaction-repair", splitItems: true },
  { field: "pronunciationProsodyPatterns", templateSlug: "pronunciation-prosody-repair", splitItems: true },
  { field: "grammarLexicalErrors", templateSlug: "grammar-lexical-repair" },
  { field: "writingStructureFailures", templateSlug: "writing-structure-repair", splitItems: true },
]

const repairPrefixes = [
  "fluency-breakdown-repair-instance-",
  "interaction-repair-instance-",
  "pronunciation-prosody-repair-instance-",
  "grammar-lexical-repair-instance-",
  "writing-structure-repair-instance-",
]

const bosses = [
  {
    kind: "mini", name: "The Stammer Shade", aliases: ["The Stammer Shade"], title: "Functional Fluency Trial", xp: 150,
    evaluates: "Functional fluency and interaction repair rather than the complete absence of pauses.",
    howToDefeat: "Handle an unprepared opening, interruption trial, and introduced misunderstanding while remaining clear and engaged.",
    details: {
      phases: [
        { title: "Phase 1 — Unprepared Opening", items: ["Speak for three minutes on a random topic after one minute of keyword-only preparation."] },
        { title: "Phase 2 — Interruption Trial", items: ["Hold an eight-minute conversation while the partner asks questions, changes focus, or requests clarification."] },
        { title: "Phase 3 — Repair Challenge", items: ["Resolve an introduced misunderstanding or unknown word through clarification and reformulation, then continue."] },
      ],
      victory: ["Score at least 85% overall.", "No productive dimension below 80%.", "Allow no more than two major unrepaired blocks.", "Natural pauses are allowed.", "Use clarification and reformulation effectively.", "Do not abandon the interaction because of one unknown word."],
      failure: ["Generate fluency, interaction, grammar, lexical, or pronunciation repairs.", "Use another topic and problem on the next attempt."],
      blockingRepairPrefixes: repairPrefixes.slice(0, 4),
      resultFields: [
        { name: "speakingScore", label: "Speaking score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "writingScore", label: "Writing score (%) — use 0 when not applicable", type: "number", required: true, min: 0, max: 100 },
        { name: "taskAchievementScore", label: "Task achievement (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "fluencyScore", label: "Functional fluency (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "interactionScore", label: "Interaction (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "organizationScore", label: "Organization (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "grammarScore", label: "Grammar (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "vocabularyScore", label: "Vocabulary (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "pronunciationProsodyScore", label: "Pronunciation and prosody (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "selfCorrectionRepairScore", label: "Self-correction and repair (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "writingCohesionScore", label: "Writing cohesion (%) — use 0 when not applicable", type: "number", required: true, min: 0, max: 100 },
        { name: "registerScore", label: "Register (%) — use 0 when not applicable", type: "number", required: true, min: 0, max: 100 },
        { name: "unrepairedMajorBreakdowns", label: "Major breakdowns not repaired", type: "number", required: true, min: 0 },
        { name: "clarificationReformulationEffective", label: "Clarification and reformulation used effectively?", type: "boolean", required: true },
        { name: "abandonedInteraction", label: "Interaction abandoned because of an unknown word?", type: "boolean", required: true },
        ...issueFields,
      ],
      passRules: [
        { field: "speakingScore", label: "speaking score ≥ 85%", operator: "gte", value: 85 },
        ...["taskAchievementScore","fluencyScore","interactionScore","organizationScore","grammarScore","vocabularyScore","pronunciationProsodyScore","selfCorrectionRepairScore"].map((field) => ({ field, label: `${field} ≥ 80%`, operator: "gte", value: 80 })),
        { field: "unrepairedMajorBreakdowns", label: "no more than two unrepaired major blocks", operator: "lte", value: 2 },
        { field: "clarificationReformulationEffective", label: "effective clarification and reformulation", operator: "eq", value: true },
        { field: "abandonedInteraction", label: "interaction not abandoned", operator: "eq", value: false },
      ],
      repairMappings,
    },
  },
  {
    kind: "final", name: "Mutus, the Silence Lord", aliases: ["Mutus, the Silence Lord"], title: "Four-Phase Independent Production Trial", xp: 300,
    evaluates: "Extended conversation, collaborative problem solving, writing under pressure, and independent revision across speaking and writing rubrics.",
    howToDefeat: "Pass speaking and writing at 85% or higher, keep every critical dimension at 80% or higher, and close all mandatory repairs.",
    details: {
      phases: [
        { title: "Phase 1 — Conversation Gate", items: ["Hold a 20–25 minute conversation across two or three unprepared topics.", "Handle follow-ups, perspective shifts, and the expression and defense of opinions."] },
        { title: "Phase 2 — Collaborative Trial", items: ["Complete a ten-minute role-play that solves a problem, negotiates a decision, or compares alternatives.", "Reach a concrete communicative outcome."] },
        { title: "Phase 3 — Writing Under Pressure", items: ["Write 300 words in 35–40 minutes on an unknown genre and topic.", "Do not use automatic correction on the first draft."] },
        { title: "Phase 4 — Revision and Reflection", items: ["Identify the most important errors and correct one section.", "Orally reformulate one weak conversation answer.", "Explain what changed and why."] },
      ],
      notes: ["Do not use a raw count of eight errors as the sole passing condition. Minor errors are acceptable when communication remains clear."],
      victory: ["Score at least 85% in both speaking and writing.", "No critical dimension below 80%.", "Keep communication clear despite minor errors.", "Close every mandatory repair."],
      failure: ["Classify failed speaking and writing dimensions and activate repairs.", "Use a new topic, task bank, and collaborative problem on the next attempt."],
      blockingRepairPrefixes: repairPrefixes,
      resultFields: [
        { name: "speakingScore", label: "Speaking score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "writingScore", label: "Writing score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "speakingTaskAchievementScore", label: "Speaking task achievement (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "comprehensibilityScore", label: "Comprehensibility (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "fluencyScore", label: "Functional fluency (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "interactionScore", label: "Interaction (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "speakingOrganizationScore", label: "Speaking organization (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "speakingVocabularyScore", label: "Speaking lexical range and accuracy (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "speakingGrammarScore", label: "Speaking grammatical range and accuracy (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "pronunciationProsodyScore", label: "Pronunciation and prosody (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "selfCorrectionRepairScore", label: "Self-correction and repair (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "writingTaskAchievementScore", label: "Writing task achievement (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "writingOrganizationScore", label: "Writing organization (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "writingCohesionScore", label: "Writing cohesion (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "writingDevelopmentScore", label: "Writing development (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "registerScore", label: "Register (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "writingVocabularyScore", label: "Writing lexical range (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "writingGrammarScore", label: "Writing grammatical control (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "spellingPunctuationScore", label: "Spelling and punctuation (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "revisionAbilityScore", label: "Independent revision ability (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "collaborativeOutcomeAchieved", label: "Collaborative Trial reached a concrete outcome?", type: "boolean", required: true },
        { name: "writingWordCount", label: "Writing word count", type: "number", required: true, min: 0 },
        { name: "writingCompletedWithin40Minutes", label: "Writing completed within 40 minutes?", type: "boolean", required: true },
        { name: "automaticCorrectionUsedFirstDraft", label: "Automatic correction used on the first draft?", type: "boolean", required: true },
        { name: "revisionReflectionCompleted", label: "Revision and Reflection phase completed?", type: "boolean", required: true },
        ...issueFields,
      ],
      passRules: [
        { field: "speakingScore", label: "speaking score ≥ 85%", operator: "gte", value: 85 },
        { field: "writingScore", label: "writing score ≥ 85%", operator: "gte", value: 85 },
        ...["speakingTaskAchievementScore","comprehensibilityScore","fluencyScore","interactionScore","speakingOrganizationScore","speakingVocabularyScore","speakingGrammarScore","pronunciationProsodyScore","selfCorrectionRepairScore","writingTaskAchievementScore","writingOrganizationScore","writingCohesionScore","writingDevelopmentScore","registerScore","writingVocabularyScore","writingGrammarScore","spellingPunctuationScore","revisionAbilityScore"].map((field) => ({ field, label: `${field} ≥ 80%`, operator: "gte", value: 80 })),
        { field: "collaborativeOutcomeAchieved", label: "concrete collaborative outcome achieved", operator: "eq", value: true },
        { field: "writingWordCount", label: "at least 300 words", operator: "gte", value: 300 },
        { field: "writingCompletedWithin40Minutes", label: "writing completed within 40 minutes", operator: "eq", value: true },
        { field: "automaticCorrectionUsedFirstDraft", label: "no automatic correction on the first draft", operator: "eq", value: false },
        { field: "revisionReflectionCompleted", label: "Revision and Reflection completed", operator: "eq", value: true },
      ],
      repairMappings,
    },
  },
]

async function upsertQuest(worldId, quest) {
  const candidates=[...new Set([quest.title,...quest.aliases])]
  const existing=await client.query(`select id from quests where "worldId"=$1 and (slug=$2 or title=any($3::text[])) order by case when slug=$2 then 0 else 1 end,id limit 1`,[worldId,quest.slug,candidates])
  const values=[quest.slug,quest.kind,quest.title,quest.description,quest.evidence,quest.xp,quest.attributeKey,quest.details,quest.requiredForCompletion,quest.isTemplate,quest.sort]
  if(existing.rows[0]){
    await client.query(`update quests set slug=$1,kind=$2,title=$3,description=$4,evidence=$5,xp=$6,"attributeKey"=$7,details=$8,"requiredForCompletion"=$9,"isTemplate"=$10,sort=$11 where id=$12`,[...values,existing.rows[0].id])
    return existing.rows[0].id
  }
  return (await client.query(`insert into quests ("worldId",slug,kind,title,description,evidence,xp,"attributeKey",details,"requiredForCompletion","isTemplate",sort) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) returning id`,[worldId,...values])).rows[0].id
}

async function upsertBoss(worldId,boss){
  const candidates=[...new Set([boss.name,...boss.aliases])]
  const existing=await client.query(`select id from bosses where "worldId"=$1 and (name=any($2::text[]) or kind=$3) order by case when name=any($2::text[]) then 0 else 1 end,id limit 1`,[worldId,candidates,boss.kind])
  if(existing.rows[0]){
    await client.query(`update bosses set kind=$1,name=$2,title=$3,evaluates=$4,"howToDefeat"=$5,xp=$6,details=$7 where id=$8`,[boss.kind,boss.name,boss.title,boss.evaluates,boss.howToDefeat,boss.xp,boss.details,existing.rows[0].id])
    return existing.rows[0].id
  }
  return (await client.query(`insert into bosses ("worldId",kind,name,title,evaluates,"howToDefeat",xp,details) values ($1,$2,$3,$4,$5,$6,$7,$8) returning id`,[worldId,boss.kind,boss.name,boss.title,boss.evaluates,boss.howToDefeat,boss.xp,boss.details])).rows[0].id
}

async function main(){
  await client.connect()
  try{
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

    const world=(await client.query(`select id from worlds where num=5 limit 1`)).rows[0]
    if(!world) throw new Error("World 5 does not exist")
    await client.query(
      `update worlds set title=$1,tagline=$2,cefr=$3,story=$4,objective=$5,skills=$6,"targetVariety"=$7,"varietyNote"=$8,rewards=$9,protocol=$10,"protocolNote"=$11,pitfalls=$12,resources=$13,"focusTitle"=$14,"focusAreas"=$15,"focusNote"=$16 where id=$17`,
      [
        "The Speaking Trials",
        "Turn understanding into clear, flexible and independent expression",
        "B2",
        "The arena now demands more than understanding. You must explain, narrate, argue, clarify and respond without relying on a memorized script. Train your voice through targeted shadowing, progressive conversations, real feedback and deliberate rewriting. Hesitation is not failure; failing to repair the interaction is the real enemy.",
        "Sustain a 20–30 minute interactive conversation across familiar and moderately unfamiliar topics; explain, narrate, compare, argue, clarify and reformulate; write coherent 250–350 word texts in multiple genres; maintain intelligible pronunciation and prosody; achieve at least 85% overall with no productive dimension below 80%; and demonstrate the skill again seven days later with new topics and an unfamiliar task.",
        ["speaking","interaction","writing","pronunciation & prosody"],
        "",
        "",
        "Unlock World 6.\nUnlock the advanced Debate League.\nUnlock an independent weekly real-conversation ritual.\nGrant Mastery: Independent Production I.\nELSA advanced drills are available during World 5 whenever a mission requires them.",
        [],
        "",
        "Do not avoid speaking from fear, memorize complete scripts, equate natural pauses with failure, abandon interaction after a breakdown, imitate an accent at the expense of intelligibility, copy corrected writing, or let familiar topics hide weak productive dimensions.",
        "ChatGPT Voice, Praktika, a tutor, or conversation partners; relevant Platzi B2 communication instruction; ELSA advanced drills available during this world; varied-speaker shadowing clips from reliable audio or YouGlish; Obsidian for recordings, rubrics, drafts, feedback, and repairs.",
        "",
        [],
        "",
        world.id,
      ],
    )

    const questIds=[]
    for(const quest of quests) questIds.push(await upsertQuest(world.id,quest))
    const bossIds=[]
    for(const boss of bosses) bossIds.push(await upsertBoss(world.id,boss))
    await client.query("commit")
    console.log(`Updated World 5 with ${questIds.length} quest definitions and ${bossIds.length} bosses.`)
  }catch(error){
    await client.query("rollback")
    throw error
  }finally{
    await client.end()
  }
}

main().catch((error)=>{console.error(error.message);process.exit(1)})
