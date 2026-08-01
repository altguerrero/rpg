import { Client } from "pg"

const client = new Client({ connectionString: process.env.DATABASE_URL })

const quests = [
  {
    slug: "c1-precision-baseline", aliases: ["C1 Precision Baseline"], kind: "main", title: "C1 Precision Baseline", xp: 25, attributeKey: "writing", sort: 10,
    description: "Diagnose C1 writing, presentation, defense, and audience adaptation before training begins.",
    evidence: "500-word argument, five-minute presentation, ten-minute defense, two audience adaptations, and dimension scores.",
    details: {
      steps: [
        "Write a 500-word argumentative text.",
        "Give a five-minute presentation and complete a ten-minute conversation or defense.",
        "Adapt one message for two audiences.",
        "Evaluate task achievement, organization, grammar, lexis and collocations, register, argumentation, pronunciation and prosody, interaction, and dependence on assistance.",
      ],
      successCriteria: ["Complete the diagnosis. This mission does not grant Mastery."],
    },
  },
  {
    slug: "platzi-c1-precision-lab", aliases: ["Platzi C1 Precision Lab"], kind: "main", title: "Platzi C1 Precision Lab", xp: 70, attributeKey: "writing", sort: 20,
    description: "Convert relevant guided Platzi instruction into independent performance in a new genre or for a new audience.",
    evidence: "Guided result, recalled strategies, independent task, feedback, correction, and transfer task.",
    details: {
      activity: "Relevant Platzi C1 content; add real course or lesson names only after they are provided",
      steps: [
        "Complete the relevant instruction and guided practice.",
        "Retrieve the strategies without consulting the lesson and apply them in an external task.",
        "Receive feedback, correct the work, and transfer the strategy to another genre or audience.",
      ],
      successCriteria: ["Score at least 80% in guided practice.", "Score at least 85% on the independent task.", "No dimension scores below 80%."],
    },
  },
  {
    slug: "essay-crucible", aliases: ["The Essay Crucible"], kind: "main", title: "The Essay Crucible", xp: 140, attributeKey: "writing", sort: 30,
    description: "Produce four 500–700 word texts across argument, source synthesis, proposal or report, and critical analysis.",
    evidence: "Four independent drafts, rubrics, decision logs, revisions, focal second rounds, and new-topic transfer pieces.",
    details: {
      steps: [
        "Write an argumentative essay, a source synthesis, a proposal or report, and a critical analysis.",
        "For each text, produce an independent draft, receive rubric feedback, and log the decisions made.",
        "Revise independently, complete a focused second round, and produce a shorter follow-up on a different topic.",
      ],
      successCriteria: ["Score at least 85% on the final two texts.", "No dimension scores below 80%.", "Transfer corrections to new tasks.", "ChatGPT does not write the drafts."],
    },
  },
  {
    slug: "source-synthesis-lab", aliases: ["Source Synthesis Lab"], kind: "main", title: "Source Synthesis Lab", xp: 90, attributeKey: "reading", sort: 40,
    description: "Synthesize three sets of two to four articles, interviews, reports, videos, or podcasts without misattribution or textual dependence.",
    evidence: "Three source maps, balanced syntheses, attribution checks, and oral explanations of source relationships.",
    details: {
      steps: [
        "Identify each source's thesis and evidence, compare perspectives, and detect disagreements.",
        "Paraphrase and produce a balanced synthesis.",
        "Distinguish facts, opinions, and inferences and explain the relationships between sources orally.",
      ],
      successCriteria: ["Score at least 85% overall.", "Make no incorrect attributions.", "Show no plagiarism or dependence on the original wording.", "Explain source relationships orally."],
    },
  },
  {
    slug: "register-shapeshifter", aliases: ["Register Shapeshifter"], kind: "main", title: "Register Shapeshifter", xp: 70, attributeKey: "pragmatics", sort: 50,
    description: "Adapt three messages by audience, purpose, relationship, channel, and formality—not merely by changing vocabulary.",
    evidence: "Three multi-audience message sets with appropriateness scores and changes to structure, detail, politeness, and tone.",
    details: {
      steps: [
        "Adapt three different messages by audience, purpose, relationship, channel, and formality.",
        "Change structure, level of detail, politeness, and tone as well as vocabulary.",
      ],
      successCriteria: ["Score at least 85% for appropriateness.", "No scenario scores below 80%.", "Make substantive adaptations beyond greetings or isolated words."],
    },
  },
  {
    slug: "abstract-arena", aliases: ["The Abstract Arena"], kind: "main", title: "The Abstract Arena", xp: 100, attributeKey: "speaking", sort: 60,
    description: "Complete six 15–20 minute debates, including unfamiliar and minimally prepared topics, with defensible arguments and live repair.",
    evidence: "Six debate recordings or transcripts, argument maps, unexpected-question responses, feedback, and improved arguments.",
    details: {
      steps: [
        "Debate two familiar, two moderately unfamiliar, and two minimally prepared topics.",
        "State a thesis, use evidence or an example, address a counterargument, concede or qualify, and close with a summary.",
        "Answer unexpected questions and improve one argument after feedback.",
      ],
      successCriteria: ["Score at least 85% on the final two debates.", "No dimension scores below 80%.", "Respond functionally to unexpected questions."],
    },
  },
  {
    slug: "domain-specialist", aliases: ["Domain Specialist"], kind: "main", title: "Domain Specialist", xp: 100, attributeKey: "speaking", sort: 70,
    description: "Build and use 40–60 professional expressions, collocations, and functions across technical and non-technical communication.",
    evidence: "Contextual glossary, technical explanation, executive summary, 8–10 minute presentation, and 5–10 minute Q&A.",
    details: {
      steps: [
        "Select 40–60 expressions, collocations, and communicative functions from your professional domain.",
        "Produce a contextual glossary, technical explanation, executive summary, and 8–10 minute presentation.",
        "Complete a 5–10 minute Q&A and explain the same idea to technical and non-technical audiences.",
      ],
      successCriteria: ["Score at least 85% overall.", "Use appropriate register and precise terminology.", "Explain the same idea effectively to technical and non-technical audiences."],
    },
  },
  {
    slug: "presentation-under-fire", aliases: ["Presentation Under Fire"], kind: "main", title: "Presentation Under Fire", xp: 90, attributeKey: "speaking", sort: 80,
    description: "Deliver informative, persuasive, and professional or technical presentations under unexpected questioning.",
    evidence: "Three presentations, question logs, rubric feedback, and second versions of weak sections.",
    details: {
      steps: [
        "Deliver one informative, one persuasive, and one professional or technical presentation.",
        "Include a clear opening, organization, evidence or examples, discourse signposting, and a conclusion.",
        "Answer unexpected questions, receive feedback, and redo one weak section.",
      ],
      successCriteria: ["Score at least 85% overall.", "No dimension scores below 80%.", "Respond functionally to unprepared questions."],
    },
  },
  {
    slug: "shifting-audience", aliases: ["The Shifting Audience"], kind: "transfer", title: "The Shifting Audience", xp: 80, attributeKey: "pragmatics", sort: 90,
    description: "Transfer one unpracticed topic across general, expert, executive, and informal audiences while handling difficult questions.",
    evidence: "General explanation, expert presentation, executive summary, informal message, unexpected Q&A, and repair evidence.",
    details: {
      steps: [
        "Use a topic or problem not practiced previously.",
        "Produce a general-audience explanation, expert presentation, executive summary, and informal message.",
        "Answer unexpected questions and repair the response to one difficult question.",
      ],
      successCriteria: ["Score at least 85% overall.", "No register scores below 80%.", "Keep essential content consistent while adapting form, depth, and tone.", "Do not rely on a memorized template."],
    },
  },
  {
    slug: "the-critic", aliases: ["The Critic"], kind: "side", title: "The Critic", xp: 50, attributeKey: "writing", sort: 100,
    description: "Produce two precise critical reviews, one for a general audience and one for a specialist audience.",
    evidence: "Two audience-adapted reviews evaluating thesis, technique, evidence, or impact.",
    details: { steps: ["Evaluate thesis, technique, evidence, or impact.", "Use precise vocabulary without artificial complexity.", "Adapt one review for a general audience and the other for a specialist audience."] },
  },
  {
    slug: "mentors-lens", aliases: ["Mentor’s Lens", "Mentor's Lens"], kind: "side", title: "Mentor’s Lens", xp: 40, attributeKey: "speaking", sort: 110,
    description: "Explain one complex concept to a beginner, a peer, and an expert.",
    evidence: "Three explanations with adapted examples, terminology, and depth.",
    details: { steps: ["Explain the same complex concept to a beginner, a peer, and an expert.", "Adjust examples, terminology, and depth for each audience."] },
  },
  {
    slug: "concision-trial", aliases: ["The Concision Trial"], kind: "side", title: "The Concision Trial", xp: 30, attributeKey: "writing", sort: 120,
    description: "Reduce three long texts by 30–40% while preserving their essential ideas.",
    evidence: "Three before-and-after text pairs with reduction percentages and preserved-idea checks.",
    details: { steps: ["Reduce three long texts by 30–40%.", "Preserve essential ideas and remove redundancy and empty language."] },
  },
  {
    slug: "register-mismatch-repair", aliases: ["Register Mismatch Repair"], kind: "repair", title: "Register Mismatch Repair", xp: 20, attributeKey: "pragmatics", sort: 140, isTemplate: true,
    description: "Repair one function that is correct but inappropriate for its audience, hierarchy, channel, formality, or purpose.",
    evidence: "Mismatch diagnosis, revised versions, and successful transfer to a new situation.",
    details: { trigger: "Activates once per failed register function.", steps: ["Identify the mismatch in audience, hierarchy, channel, formality, or purpose.", "Revise structure, detail, politeness, and tone and retest in a new situation."] },
  },
  {
    slug: "collocation-precision-repair", aliases: ["Collocation Precision Repair"], kind: "repair", title: "Collocation Precision Repair", xp: 15, attributeKey: "vocabulary", sort: 150, isTemplate: true,
    description: "Repair one batch of unnatural combinations, literal translations, imprecise verbs, or falsely sophisticated wording.",
    evidence: "Corrected collocation batch, contextual justification, and new-task retest.",
    details: { trigger: "Activates once per collocation batch.", steps: ["Classify the collocation problem and replace it with contextual alternatives.", "Retest the repaired batch in a new task."] },
  },
  {
    slug: "argument-structure-repair", aliases: ["Argument Structure Repair"], kind: "repair", title: "Argument Structure Repair", xp: 20, attributeKey: "writing", sort: 160, isTemplate: true,
    description: "Repair one dimension involving a vague thesis, unsupported reasons, ignored counterarguments, unsupported conclusions, or generalizations.",
    evidence: "Before-and-after argument map, revised passage, and new-topic transfer.",
    details: { trigger: "Activates once per argument dimension.", steps: ["Locate the structural failure.", "Rebuild the claim, evidence, counterargument, qualification, and conclusion as needed.", "Transfer the repair to a new topic."] },
  },
  {
    slug: "cohesion-clarity-repair", aliases: ["Cohesion and Clarity Repair"], kind: "repair", title: "Cohesion and Clarity Repair", xp: 20, attributeKey: "writing", sort: 170, isTemplate: true,
    description: "Repair disconnected paragraphs, ambiguous references, artificial transitions, excessive length, or difficult organization.",
    evidence: "Annotated original, revised structure, clarity rationale, and new-task transfer.",
    details: { trigger: "Activates once per cohesion or clarity dimension.", steps: ["Identify the cohesion or clarity failure.", "Revise organization, reference, transitions, or concision.", "Verify that a new reader can follow the result."] },
  },
  {
    slug: "fossilized-accuracy-repair", aliases: ["Fossilized Accuracy Repair"], kind: "repair", title: "Fossilized Accuracy Repair", xp: 20, attributeKey: "grammar", sort: 180, isTemplate: true,
    description: "Reactivate a Worlds 1–3 repair for a recurring grammar, pronunciation, prosody, or lexical-selection pattern.",
    evidence: "Pattern diagnosis, relevant earlier-world protocol, controlled retest, and new C1 transfer.",
    details: { trigger: "Activates once per fossilized pattern.", steps: ["Identify the recurring pattern and reuse the relevant Worlds 1–3 repair.", "Retest it in controlled practice and a new C1 task."] },
  },
  {
    slug: "ai-dependence-repair", aliases: ["AI Dependence Repair"], kind: "repair", title: "AI Dependence Repair", xp: 15, attributeKey: "writing", sort: 190, isTemplate: true,
    description: "Repair one task when feedback cannot be explained, a rewrite was copied, unaided quality collapses, or feedback does not transfer.",
    evidence: "Explanation of corrections and a new task completed without automatic editing.",
    details: { trigger: "Activates once per AI-dependent task.", steps: ["Explain the relevant corrections and decisions without consulting the generated rewrite.", "Complete a new task without automatic editing and demonstrate transfer."] },
  },
  {
    slug: "summit-echo", aliases: ["The Summit Echo"], kind: "retention", title: "The Summit Echo", xp: 50, attributeKey: "writing", sort: 210,
    description: "Demonstrate retained C1 precision 7–10 days later with a different topic, two new sources, new questions, and another audience.",
    evidence: "400–500 word text, five-minute presentation, unexpected Q&A, final audience adaptation, scores, and repair-stability record.",
    details: {
      retentionWindowDays: { min: 7, max: 10 },
      steps: ["Wait 7–10 days after defeating the final boss without immediately reviewing its answers.", "Use a different topic and two new sources to write 400–500 words.", "Give a five-minute presentation, answer unexpected questions, and adapt the message to another audience."],
      successCriteria: ["Score at least 85% overall.", "No dimension scores below 80%.", "Keep previous repairs stable.", "Maintain precision without depending on an AI editor."],
    },
  },
].map((quest) => ({ requiredForCompletion: ["main", "transfer", "retention"].includes(quest.kind), isTemplate: false, ...quest }))

const rubricFields = [
  { name: "writingScore", label: "Writing score (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "speakingScore", label: "Speaking score (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "taskAchievementScore", label: "Task achievement (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "sourceSynthesisScore", label: "Source synthesis (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "argumentationScore", label: "Argumentation (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "organizationScore", label: "Organization and cohesion (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "registerScore", label: "Register (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "grammarAccuracyScore", label: "Grammar accuracy (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "lexicalPrecisionScore", label: "Lexical precision (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "collocationControlScore", label: "Collocation control (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "concisionScore", label: "Clarity and concision (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "interactionScore", label: "Interaction (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "qaPerformanceScore", label: "Q&A performance (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "pronunciationProsodyScore", label: "Pronunciation and prosody (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "audienceAdaptationScore", label: "Audience adaptation (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "selfCorrectionScore", label: "Self-correction (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "assistanceUsed", label: "Assistance used", type: "textarea", required: true, placeholder: "Record every tool, person, prompt, or reference used and at which stage." },
  { name: "sourceScenarioBank", label: "Source or scenario bank", type: "text", required: true },
  { name: "evidenceLocation", label: "Evidence location", type: "text", required: true },
  { name: "registerMismatchFunctions", label: "Register functions requiring repair", type: "textarea" },
  { name: "collocationPrecisionBatches", label: "Collocation batches requiring repair", type: "textarea" },
  { name: "argumentStructureDimensions", label: "Argument dimensions requiring repair", type: "textarea" },
  { name: "cohesionClarityDimensions", label: "Cohesion or clarity dimensions requiring repair", type: "textarea" },
  { name: "fossilizedAccuracyPatterns", label: "Fossilized accuracy patterns requiring repair", type: "textarea" },
  { name: "aiDependenceTasks", label: "Tasks showing AI dependence", type: "textarea" },
]

const criticalDimensionRules = [
  ["taskAchievementScore", "task achievement"],
  ["sourceSynthesisScore", "source synthesis"],
  ["argumentationScore", "argumentation"],
  ["organizationScore", "organization and cohesion"],
  ["registerScore", "register"],
  ["grammarAccuracyScore", "grammar accuracy"],
  ["lexicalPrecisionScore", "lexical precision"],
  ["collocationControlScore", "collocation control"],
  ["concisionScore", "clarity and concision"],
  ["interactionScore", "interaction"],
  ["qaPerformanceScore", "Q&A performance"],
  ["pronunciationProsodyScore", "pronunciation and prosody"],
  ["audienceAdaptationScore", "audience adaptation"],
  ["selfCorrectionScore", "self-correction"],
].map(([field, label]) => ({ field, label: `${label} ≥ 80%`, operator: "gte", value: 80 }))

const repairMappings = [
  { field: "registerMismatchFunctions", templateSlug: "register-mismatch-repair", splitItems: true },
  { field: "collocationPrecisionBatches", templateSlug: "collocation-precision-repair", splitItems: true },
  { field: "argumentStructureDimensions", templateSlug: "argument-structure-repair", splitItems: true },
  { field: "cohesionClarityDimensions", templateSlug: "cohesion-clarity-repair", splitItems: true },
  { field: "fossilizedAccuracyPatterns", templateSlug: "fossilized-accuracy-repair", splitItems: true },
  { field: "aiDependenceTasks", templateSlug: "ai-dependence-repair", splitItems: true },
]

const repairPrefixes = repairMappings.map(({ templateSlug }) => `${templateSlug}-instance-`)

const bosses = [
  {
    kind: "mini", name: "The Register Chameleon", aliases: ["The Register Chameleon"], title: "Three-Phase Audience Shift Trial", xp: 150,
    evaluates: "Register, tone, detail, politeness, channel adaptation, and control when the audience changes unexpectedly.",
    howToDefeat: "Pass familiar scenarios, a sudden audience shift, and two written-channel versions at 85% overall with no scenario below 80% and no critical relational errors.",
    details: {
      phases: [
        { title: "Phase 1 — Familiar Masks", items: ["Handle a job interview, an informal conversation, and an academic or professional presentation."] },
        { title: "Phase 2 — Sudden Audience Shift", items: ["During a response, shift from expert to beginner, colleague to client, or informal to professional."] },
        { title: "Phase 3 — Written Echo", items: ["Write two versions of the same message for different channels."] },
      ],
      victory: ["Score at least 85% overall.", "No scenario scores below 80%.", "Use appropriate register, tone, detail, and politeness.", "Make zero critical errors that damage the relationship or purpose.", "Adapt more than greetings or isolated words."],
      failure: ["Classify register, collocation, argument, cohesion, fossilized-accuracy, or AI-dependence failures and activate the corresponding repairs.", "Use different scenarios on the next attempt."],
      blockingRepairPrefixes: repairPrefixes,
      resultFields: [
        { name: "overallScore", label: "Overall score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "jobInterviewScore", label: "Job interview scenario (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "informalConversationScore", label: "Informal conversation scenario (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "professionalPresentationScore", label: "Academic or professional presentation (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "audienceShiftScore", label: "Sudden audience shift (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "writtenEchoScore", label: "Written Echo (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "criticalRelationshipErrors", label: "Critical errors damaging relationship or purpose", type: "number", required: true, min: 0 },
        { name: "substantiveAdaptation", label: "Adaptation changed structure, detail, politeness, and tone?", type: "boolean", required: true },
        ...rubricFields,
      ],
      passRules: [
        { field: "overallScore", label: "overall score ≥ 85%", operator: "gte", value: 85 },
        { field: "jobInterviewScore", label: "job interview scenario ≥ 80%", operator: "gte", value: 80 },
        { field: "informalConversationScore", label: "informal conversation scenario ≥ 80%", operator: "gte", value: 80 },
        { field: "professionalPresentationScore", label: "academic or professional presentation ≥ 80%", operator: "gte", value: 80 },
        { field: "audienceShiftScore", label: "audience shift ≥ 80%", operator: "gte", value: 80 },
        { field: "writtenEchoScore", label: "Written Echo ≥ 80%", operator: "gte", value: 80 },
        { field: "registerScore", label: "register ≥ 80%", operator: "gte", value: 80 },
        { field: "audienceAdaptationScore", label: "audience adaptation ≥ 80%", operator: "gte", value: 80 },
        { field: "criticalRelationshipErrors", label: "zero critical relational or purpose errors", operator: "lte", value: 0 },
        { field: "substantiveAdaptation", label: "substantive adaptation", operator: "eq", value: true },
      ],
      repairMappings,
    },
  },
  {
    kind: "final", name: "Erudite, the Precision Judge", aliases: ["Erudite, the Precision Judge"], title: "Four-Phase C1 Mastery Gate", xp: 300,
    evaluates: "Source-based writing, oral defense, professional audience translation, precision repair, and independent C1 control.",
    howToDefeat: "Pass writing and speaking at 85% with every critical dimension at 80% or above, accurate attribution, appropriate register, functional unexpected Q&A, and no open critical repairs.",
    details: {
      phases: [
        { title: "Phase 1 — Source-Based Writing", items: ["Receive three unseen sources and produce a timed 700–900 word synthesis or argumentative essay.", "Integrate and attribute sources correctly without automatic draft generation."] },
        { title: "Phase 2 — Oral Defense", items: ["Present for 8–10 minutes and defend the work for 15 minutes against previously unknown questions.", "Explain, justify, concede, and reformulate."] },
        { title: "Phase 3 — Professional Translation", items: ["Transform the same proposal into a 200–250 word executive summary, a specialist-team message, and a brief general-audience explanation."] },
        { title: "Phase 4 — Precision Repair", items: ["Revise one essay section, identify three weaknesses, reformulate one weak oral answer, and explain what changed and why."] },
      ],
      notes: ["Professional translation means translation between audiences, not between languages.", "Phonetic contrasts remain secondary maintenance evidence, not a primary result field."],
      victory: ["Score at least 85% in writing and speaking.", "No critical dimension scores below 80%.", "Make no serious incorrect attributions.", "Use appropriate register and defend the work functionally under unexpected questions.", "Leave no critical repair open."],
      failure: ["Activate a repair for every failed register function, collocation batch, argument or cohesion dimension, fossilized accuracy pattern, or AI-dependent task.", "Use new sources, questions, and scenarios on the next attempt."],
      blockingRepairPrefixes: repairPrefixes,
      resultFields: [
        { name: "sourceBasedWritingScore", label: "Source-Based Writing phase (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "oralDefenseScore", label: "Oral Defense phase (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "professionalTranslationScore", label: "Professional Translation phase (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "precisionRepairScore", label: "Precision Repair phase (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "seriousMisattributions", label: "Serious incorrect attributions", type: "number", required: true, min: 0 },
        { name: "automaticDraftGenerated", label: "Was the draft generated automatically?", type: "boolean", required: true },
        ...rubricFields,
      ],
      passRules: [
        { field: "writingScore", label: "writing score ≥ 85%", operator: "gte", value: 85 },
        { field: "speakingScore", label: "speaking score ≥ 85%", operator: "gte", value: 85 },
        { field: "sourceBasedWritingScore", label: "Source-Based Writing ≥ 80%", operator: "gte", value: 80 },
        { field: "oralDefenseScore", label: "Oral Defense ≥ 80%", operator: "gte", value: 80 },
        { field: "professionalTranslationScore", label: "Professional Translation ≥ 80%", operator: "gte", value: 80 },
        { field: "precisionRepairScore", label: "Precision Repair ≥ 80%", operator: "gte", value: 80 },
        ...criticalDimensionRules,
        { field: "seriousMisattributions", label: "zero serious incorrect attributions", operator: "lte", value: 0 },
        { field: "automaticDraftGenerated", label: "no automatic draft generation", operator: "eq", value: false },
      ],
      repairMappings,
    },
  },
]

async function upsertQuest(worldId, quest) {
  const candidates = [...new Set([quest.title, ...quest.aliases])]
  const existing = await client.query(
    `select id from quests where "worldId"=$1 and (slug=$2 or title=any($3::text[])) order by case when slug=$2 then 0 else 1 end,id limit 1`,
    [worldId, quest.slug, candidates],
  )
  const values = [quest.slug, quest.kind, quest.title, quest.description, quest.evidence, quest.xp, quest.attributeKey, quest.details, quest.requiredForCompletion, quest.isTemplate, quest.sort]
  if (existing.rows[0]) {
    await client.query(
      `update quests set slug=$1,kind=$2,title=$3,description=$4,evidence=$5,xp=$6,"attributeKey"=$7,details=$8,"requiredForCompletion"=$9,"isTemplate"=$10,sort=$11 where id=$12`,
      [...values, existing.rows[0].id],
    )
    return existing.rows[0].id
  }
  return (await client.query(
    `insert into quests ("worldId",slug,kind,title,description,evidence,xp,"attributeKey",details,"requiredForCompletion","isTemplate",sort) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) returning id`,
    [worldId, ...values],
  )).rows[0].id
}

async function upsertBoss(worldId, boss) {
  const candidates = [...new Set([boss.name, ...boss.aliases])]
  const existing = await client.query(
    `select id from bosses where "worldId"=$1 and (name=any($2::text[]) or kind=$3) order by case when name=any($2::text[]) then 0 else 1 end,id limit 1`,
    [worldId, candidates, boss.kind],
  )
  if (existing.rows[0]) {
    await client.query(
      `update bosses set kind=$1,name=$2,title=$3,evaluates=$4,"howToDefeat"=$5,xp=$6,details=$7 where id=$8`,
      [boss.kind, boss.name, boss.title, boss.evaluates, boss.howToDefeat, boss.xp, boss.details, existing.rows[0].id],
    )
    return existing.rows[0].id
  }
  return (await client.query(
    `insert into bosses ("worldId",kind,name,title,evaluates,"howToDefeat",xp,details) values ($1,$2,$3,$4,$5,$6,$7,$8) returning id`,
    [worldId, boss.kind, boss.name, boss.title, boss.evaluates, boss.howToDefeat, boss.xp, boss.details],
  )).rows[0].id
}

async function main() {
  await client.connect()
  try {
    await client.query("begin")
    const world = (await client.query(`select id from worlds where num=7 limit 1`)).rows[0]
    if (!world) throw new Error("World 7 does not exist")

    await client.query(
      `update worlds set title=$1,tagline=$2,cefr=$3,story=$4,objective=$5,skills=$6,"targetVariety"=$7,"varietyNote"=$8,rewards=$9,protocol=$10,"protocolNote"=$11,pitfalls=$12,resources=$13,"focusTitle"=$14,"focusAreas"=$15,"focusNote"=$16 where id=$17`,
      [
        "Mastery Peaks",
        "Refine precision, register and advanced communication",
        "C1",
        "Near the summit, effective communication depends on more than correctness. You must select precise language, build defensible arguments, synthesize several sources and adapt your message to its audience and purpose. Refine your English through demanding feedback loops, professional tasks, presentations and new challenges that cannot be solved with a memorized template.",
        "Produce clear, well-structured and appropriately registered C1 writing and speech across academic, professional and informal contexts; synthesize multiple sources, defend complex ideas, adapt the same message for different audiences, and respond to unexpected questions; achieve at least 85% overall with no critical dimension below 80%; and demonstrate the skill again 7–10 days later with a different topic and task.",
        ["writing", "speaking", "register", "argumentation & professional communication"],
        "",
        "",
        "Unlock World 8, the final world.\nUnlock C1 certification preparation.\nUnlock C2 extension challenges only after confirming C1 Mastery.\nUnlock the Mentor achievement line.\nGrant Mastery: Precision and Register I.",
        [],
        "",
        "Do not confuse complexity with precision, change only greetings when adapting register, ignore counterarguments, misattribute sources, depend on memorized templates, allow AI to draft independent work, or accept feedback that cannot be explained and transferred.",
        "Relevant Platzi C1 instruction without invented course names; two-to-four-source sets across articles, interviews, reports, video, and podcasts; professional-domain materials; C1 writing and speaking rubrics; conversation or presentation partners; reliable dictionaries and corpora for collocations and register; Obsidian for decision logs, evidence, and repairs; ChatGPT limited to feedback and checking, not draft generation.",
        "C1 mastery scope",
        [
          "Source-based writing and balanced synthesis with accurate attribution.",
          "Defensible argumentation, counterargument, concession, and qualification.",
          "Audience, purpose, relationship, channel, and formality adaptation.",
          "Professional communication across technical and non-technical audiences.",
          "Presentations and oral defense under unexpected questions.",
          "Independent revision, self-correction, and feedback transfer.",
        ],
        "C2 extension challenges unlock only after C1 Mastery is confirmed through the final boss and the 7–10 day retention test.",
        world.id,
      ],
    )

    const questIds = []
    for (const quest of quests) questIds.push(await upsertQuest(world.id, quest))
    const bossIds = []
    for (const boss of bosses) bossIds.push(await upsertBoss(world.id, boss))
    await client.query("commit")
    console.log(`Updated World 7 with ${questIds.length} quest definitions and ${bossIds.length} bosses.`)
  } catch (error) {
    await client.query("rollback")
    throw error
  } finally {
    await client.end()
  }
}

main().catch((error) => {
  console.error(error.stack ?? error.message)
  process.exit(1)
})
