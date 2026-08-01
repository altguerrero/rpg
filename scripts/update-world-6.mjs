import { Client } from "pg"

const client = new Client({ connectionString: process.env.DATABASE_URL })

const roman = ["I", "II", "III", "IV"]
const speedExpeditions = roman.map((number, index) => ({
  slug: `native-speed-expedition-${index + 1}`,
  aliases: index === 0 ? ["Native Speed Trials", `Native Speed Expeditions — Expedition ${number}`] : [`Native Speed Expeditions — Expedition ${number}`],
  kind: "main",
  title: `Native Speed Expeditions — Expedition ${number}`,
  description: `Complete five active hours of natural-speed comprehension in expedition ${number}, with unsupported first listening, repair, and transfer.`,
  evidence: "Five-hour log, first and second results, support used, source diversity, and summary or discussion.",
  xp: 30,
  attributeKey: "listening",
  sort: 30 + index,
  details: {
    activity: `Expedition ${number} of four — five active hours`,
    steps: [
      "Use at least two sources, two speakers, and a different genre.",
      "Listen first without subtitles or transcript and complete a comprehension test.",
      "Repair with support, then listen again without support.",
      "Finish with a summary or discussion.",
      "Passive hours do not count.",
    ],
    successCriteria: [
      "Reach at least 80% final comprehension.",
      "Identify the main ideas correctly.",
      "Document improvement between the first and second attempts.",
      "Do not depend entirely on one series or creator.",
    ],
  },
}))

const quests = [
  {
    slug: "frontier-baseline", aliases: ["Frontier Baseline"], kind: "main", title: "Frontier Baseline", xp: 25, attributeKey: "listening", sort: 10,
    description: "Diagnose comprehension and response across unseen interview, narrative or drama, explanation or documentary, and multiple accent varieties.",
    evidence: "Results by genre, variety, and dimension.",
    details: {
      steps: [
        "Use unseen interview, narrative or drama, and explanation or documentary samples across two or three accent varieties.",
        "Evaluate gist, details, inference, speaker stance, support required, and ability to summarize and comment.",
      ],
      successCriteria: ["Complete the diagnosis. This mission does not grant Mastery."],
    },
  },
  {
    slug: "platzi-upper-b2-bridge", aliases: ["Platzi Upper-B2 Bridge"], kind: "main", title: "Platzi Upper-B2 Bridge", xp: 70, attributeKey: "pragmatics", sort: 20,
    description: "Turn relevant guided Upper-B2 instruction into independent recognition, spoken use, and register adaptation.",
    evidence: "Guided result, external example, spoken response, register adaptation, feedback, and second attempt.",
    details: {
      activity: "Relevant Platzi Upper-B2 content; add real course or lesson names only after they are provided",
      steps: [
        "Complete the relevant guided instruction.",
        "Retrieve strategies and expressions without consulting it.",
        "Identify the pattern in external content and use it in a spoken response.",
        "Adapt it to another register, correct errors, and repeat.",
      ],
      successCriteria: ["Score at least 80% in guided practice.", "Score at least 85% on an independent task.", "No dimension scores below 80%."],
    },
  },
  ...speedExpeditions,
  {
    slug: "pragmatics-lab", aliases: ["Beyond the Words: Pragmatics Lab"], kind: "main", title: "Beyond the Words: Pragmatics Lab", xp: 80, attributeKey: "pragmatics", sort: 40,
    description: "Interpret and respond to 30–40 short fragments involving implication, attitude, politeness, turn-taking, and accessible indirect meaning.",
    evidence: "Initial interpretations, signal-based justifications, verified context, responses, and new-example retests.",
    details: {
      steps: [
        "Work with 30–40 fragments involving implication, accessible sarcasm, hedging, partial agreement, indirect disagreement, politeness, turn shifts, and speaker attitude.",
        "Interpret without consulting, justify the interpretation, verify it with context or transcript, and choose an appropriate response.",
        "Repeat with a new example.",
      ],
      successCriteria: ["Score at least 85% overall.", "No category scores below 80%.", "Explain which signals produced the interpretation."],
    },
  },
  {
    slug: "idiom-collocation-arsenal", aliases: ["Idiom and Collocation Arsenal", "Idiom Hunter"], kind: "main", title: "Idiom and Collocation Arsenal", xp: 70, attributeKey: "vocabulary", sort: 50,
    description: "Curate 40–60 high-value multiword expressions with contextual meaning, source, register, region, collocations, and personal use.",
    evidence: "Recognition and active-use banks, contextual test, and 20 appropriate active uses.",
    details: {
      steps: [
        "Select 40–60 high-value phrasal verbs, collocations, discourse markers, conversational formulas, and a few frequent idioms.",
        "Record contextual meaning, source, register, region when relevant, collocations, and a personal example.",
        "Separate recognition items from active-use items.",
      ],
      successCriteria: ["Score at least 85% on a new-example contextual test.", "Use 20 active expressions appropriately.", "Do not use regional or informal expressions outside their register."],
    },
  },
  {
    slug: "register-shifter", aliases: ["Register Shifter"], kind: "main", title: "Register Shifter", xp: 70, attributeKey: "pragmatics", sort: 60,
    description: "Express the same communicative intention in casual, neutral, and professional or semi-formal registers.",
    evidence: "Three-register productions, appropriateness scores, and explanations of suitable and unsuitable choices.",
    details: {
      steps: ["Practice requests, disagreement, suggestions, refusal, problem explanation, clarification, and feedback in three registers.", "Explain why each choice is appropriate or inappropriate."],
      successCriteria: ["Reach at least 85% appropriateness.", "No critical situation scores below 80%."],
    },
  },
  {
    slug: "english-first-response-drills", aliases: ["English-First Response Drills", "The Inner Switch"], kind: "main", title: "English-First Response Drills", xp: 60, attributeKey: "speaking", sort: 70,
    description: "Replace claims about thinking in English with measurable description, paraphrase, latency, and message-preservation behavior.",
    evidence: "Thirty prompt results, five simulated blocks, reformulations, and latency comparison with baseline.",
    details: {
      steps: [
        "Respond to 30 prompts without preparing a written translation.",
        "Describe unknown words and reformulate when an expression is missing.",
        "Complete tasks within a reasonable response limit and change wording without abandoning the message.",
      ],
      successCriteria: ["Respond functionally to at least 85% of prompts.", "Reformulate effectively in four of five simulated blocks.", "Show observable latency reduction from baseline."],
    },
  },
  {
    slug: "frontier-conversations", aliases: ["Frontier Conversations"], kind: "main", title: "Frontier Conversations", xp: 80, attributeKey: "speaking", sort: 80,
    description: "Complete four 15–20 minute conversations across partners, topics, purposes, and at least one unfamiliar voice or variety.",
    evidence: "Four recordings or transcripts, dimension rubrics, misunderstanding repairs, and register shifts.",
    details: {
      steps: [
        "Use two different partners or agents, three topics, and two communicative purposes.",
        "Include at least one conversation with an unfamiliar voice or variety.",
        "Summarize, opine, infer, clarify, reformulate, shift register, and ask follow-up questions.",
      ],
      successCriteria: ["Score at least 85% overall.", "No dimension scores below 80%.", "Recover from a misunderstanding.", "Do not use a complete script."],
    },
  },
  {
    slug: "beyond-familiar", aliases: ["Beyond the Familiar"], kind: "transfer", title: "Beyond the Familiar", xp: 80, attributeKey: "listening", sort: 90,
    description: "Transfer adaptive fluency to a new accent variety, genre, topic, partner, and live register shift.",
    evidence: "Comprehension results, contextual-expression explanation, summary, discussion, register shifts, and repair evidence.",
    details: {
      steps: [
        "Use unpracticed audio from a new variety, a different-genre video, an unusual topic, and another partner or agent.",
        "Identify gist, details, stance, and implication and explain one expression from context.",
        "Summarize, discuss for 12–15 minutes, and reformulate one idea for professional and casual contexts.",
      ],
      successCriteria: ["Score at least 85% overall.", "No dimension scores below 80%.", "Interpret the main intention correctly.", "Use register appropriately.", "Make at least two effective communication repairs."],
    },
  },
  {
    slug: "humor-decoder", aliases: ["Humor Decoder"], kind: "side", title: "Humor Decoder", xp: 50, attributeKey: "pragmatics", sort: 100,
    description: "Interpret six humor fragments before checking explanations, then analyze expectation, turn, wordplay, cultural reference, and tone.",
    evidence: "Initial hypothesis, verification, and corrected explanation for six fragments.",
    details: { steps: ["Analyze six fragments before consulting explanations.", "Consider expectation, twist, wordplay, cultural reference, and tone.", "Accept when cultural knowledge rather than language is the missing component."] },
  },
  {
    slug: "slang-cartographer", aliases: ["Slang Cartographer"], kind: "side", title: "Slang Cartographer", xp: 30, attributeKey: "vocabulary", sort: 110,
    description: "Compare slang from three regions for meaning, register, associated group or age, and risk of sounding dated, offensive, or artificial.",
    evidence: "Three-region comparison with source verification and recognition-first guidance.",
    details: { steps: ["Compare slang from three regions.", "Record meaning, register, associated group or age when verifiable, and usage risks.", "Prioritize recognition over indiscriminate active use."] },
  },
  {
    slug: "inner-switch-journal", aliases: ["The Inner Switch Journal"], kind: "side", title: "The Inner Switch Journal", xp: 30, attributeKey: "speaking", sort: 120,
    description: "Record 12–15 brief English entries about missing expressions and the reformulations used to keep communicating.",
    evidence: "12–15 entries containing concrete reformulation evidence.",
    details: { steps: ["Write 12–15 brief English entries.", "Record moments when an expression was missing and how it was reformulated.", "Do not treat the journal as proof that an inner monologue changed language."] },
  },
  {
    slug: "frontier-fast-speech-repair", aliases: ["Fast Speech Repair"], kind: "repair", title: "Fast Speech Repair", xp: 20, attributeKey: "listening", sort: 140, isTemplate: true,
    description: "Repair one reduction, linking, function-word, segmentation, speed, or rhythm pattern and transfer it to another voice.",
    evidence: "Located pattern, repaired recognition, and transfer result with another voice.",
    details: { trigger: "Activates once per fast-speech pattern.", steps: ["Identify and repair the pattern.", "Test it with another voice."] },
  },
  {
    slug: "accent-adaptation-repair", aliases: ["Accent Adaptation Repair"], kind: "repair", title: "Accent Adaptation Repair", xp: 20, attributeKey: "listening", sort: 150, isTemplate: true,
    description: "Adapt comprehension to one variety by identifying difficult features and transferring across speakers and varieties.",
    evidence: "Feature analysis, two-speaker result, and cross-variety transfer.",
    details: { trigger: "Activates once per accent variety.", steps: ["Identify the features causing failure.", "Work with short samples and a second speaker of the same variety.", "Transfer to another variety."] },
  },
  {
    slug: "pragmatic-misread-repair", aliases: ["Pragmatic Misread Repair"], kind: "repair", title: "Pragmatic Misread Repair", xp: 20, attributeKey: "pragmatics", sort: 160, isTemplate: true,
    description: "Repair one category of misread tone, sarcasm, politeness, implication, indirect disagreement, or intention.",
    evidence: "Corrected interpretation, signal explanation, and new-category example test.",
    details: { trigger: "Activates once per pragmatic category.", steps: ["Locate the missed signal.", "Correct and justify the interpretation.", "Retest with a new example."] },
  },
  {
    slug: "idiom-misfire-repair", aliases: ["Idiom Misfire Repair"], kind: "repair", title: "Idiom Misfire Repair", xp: 15, attributeKey: "vocabulary", sort: 170, isTemplate: true,
    description: "Repair a batch of expressions that are overused, mistranslated, forced, dated, regional, or inappropriate for the register.",
    evidence: "Reclassified expression bank and successful contextual retest.",
    details: { trigger: "Activates per idiom or collocation batch.", steps: ["Classify the usage problem.", "Replace or constrain the expression.", "Retest it in new contexts."] },
  },
  {
    slug: "register-repair", aliases: ["Register Repair"], kind: "repair", title: "Register Repair", xp: 15, attributeKey: "pragmatics", sort: 180, isTemplate: true,
    description: "Repair one communicative function that is grammatically correct but socially inappropriate.",
    evidence: "Three-register alternatives and successful new-situation use.",
    details: { trigger: "Activates once per failed register function.", steps: ["Explain the mismatch.", "Build appropriate alternatives.", "Use one in a new situation."] },
  },
  {
    slug: "translation-delay-repair", aliases: ["Translation Delay Repair"], kind: "repair", title: "Translation Delay Repair", xp: 15, attributeKey: "speaking", sort: 190, isTemplate: true,
    description: "Repair a batch of blocks caused by searching for an exact equivalent instead of preserving the message.",
    evidence: "Paraphrase strategies and successful continuation in new prompts.",
    details: { trigger: "Activates per translation-delay batch.", steps: ["Describe, paraphrase, give an example, or use a broader category.", "Continue the conversation.", "Retest with new prompts."] },
  },
  {
    slug: "return-beyond-frontier", aliases: ["Return Beyond the Frontier"], kind: "retention", title: "Return Beyond the Frontier", xp: 50, attributeKey: "listening", sort: 210,
    description: "Retest adaptive fluency exactly seven days after the final boss with different genre, voice, expressions, role-play, and register shifts.",
    evidence: "Eight-question result, ten-minute role-play, five register shifts, dimension scores, and repair stability.",
    details: {
      retentionWindowDays: { min: 7, max: 7 },
      steps: ["Wait exactly seven days.", "Use audio from a different genre and voice and answer eight comprehension and inference questions.", "Complete a ten-minute role-play and five register shifts using expressions not immediately reviewed."],
      successCriteria: ["Score at least 85% overall.", "No dimension scores below 80%.", "Keep previous repairs stable.", "Do not depend on one voice, series, or topic."],
    },
  },
].map((quest) => ({ requiredForCompletion: ["main", "transfer", "retention"].includes(quest.kind), isTemplate: false, ...quest }))

const contextFields = [
  { name: "gistScore", label: "Gist score (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "detailScore", label: "Detail score (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "inferenceScore", label: "Inference score (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "speakerStanceScore", label: "Speaker stance score (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "pragmaticInterpretationScore", label: "Pragmatic interpretation (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "accentVariety", label: "Accent or variety", type: "text", required: true },
  { name: "genre", label: "Genre", type: "text", required: true },
  { name: "registerAccuracy", label: "Register accuracy (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "idiomaticAppropriateness", label: "Idiomatic appropriateness (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "interactionScore", label: "Interaction score (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "reformulations", label: "Reformulations", type: "textarea", placeholder: "Record effective and missed reformulations." },
  { name: "communicationBreakdowns", label: "Communication breakdowns", type: "textarea" },
  { name: "firstPassComprehension", label: "First-pass comprehension (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "supportedComprehension", label: "Supported comprehension (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "sourceItemBank", label: "Source or item bank", type: "text", required: true },
  { name: "evidenceLocation", label: "Evidence location", type: "text", required: true },
  { name: "fastSpeechPatterns", label: "Fast-speech patterns requiring repair", type: "textarea" },
  { name: "accentVarietiesNeedingRepair", label: "Accent varieties requiring repair", type: "textarea" },
  { name: "pragmaticMisreads", label: "Pragmatic categories misread", type: "textarea" },
  { name: "idiomMisfires", label: "Idiomatic misfires", type: "textarea" },
  { name: "registerFailures", label: "Register functions requiring repair", type: "textarea" },
  { name: "translationDelays", label: "Translation-delay blocks", type: "textarea" },
]

const repairMappings = [
  { field: "fastSpeechPatterns", templateSlug: "frontier-fast-speech-repair", splitItems: true },
  { field: "accentVarietiesNeedingRepair", templateSlug: "accent-adaptation-repair", splitItems: true },
  { field: "pragmaticMisreads", templateSlug: "pragmatic-misread-repair", splitItems: true },
  { field: "idiomMisfires", templateSlug: "idiom-misfire-repair" },
  { field: "registerFailures", templateSlug: "register-repair", splitItems: true },
  { field: "translationDelays", templateSlug: "translation-delay-repair" },
]

const repairPrefixes = [
  "frontier-fast-speech-repair-instance-",
  "accent-adaptation-repair-instance-",
  "pragmatic-misread-repair-instance-",
  "idiom-misfire-repair-instance-",
  "register-repair-instance-",
  "translation-delay-repair-instance-",
]

const bosses = [
  {
    kind: "mini", name: "The Idiom Sphinx", aliases: ["The Idiom Sphinx"], title: "Three-Phase Context Trial", xp: 150,
    evaluates: "Contextual comprehension, tone and register judgment, and appropriate idiomatic use beyond the practiced deck.",
    howToDefeat: "Infer, select, and use expressions appropriately across unseen fragments, social situations, and a short role-play.",
    details: {
      phases: [
        { title: "Phase 1 — Context Riddles", items: ["Use 20 unseen fragments to infer an expression and identify tone and register."] },
        { title: "Phase 2 — Choose the Voice", items: ["Choose an appropriate expression in ten situations and explain why the alternatives do not fit."] },
        { title: "Phase 3 — Natural Use", items: ["Use six expressions appropriately in a brief role-play.", "Do not insert expressions unnecessarily."] },
      ],
      victory: ["Score at least 85% overall.", "No phase below 80%.", "Make zero critically offensive or completely out-of-register uses.", "Do not draw exclusively from the practiced bank."],
      failure: ["Activate contextual, pragmatic, idiomatic, register, or translation-delay repairs.", "Use a different bank and role-play on the next attempt."],
      blockingRepairPrefixes: repairPrefixes.slice(2),
      resultFields: [
        { name: "overallScore", label: "Overall score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "contextRiddlesScore", label: "Context Riddles score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "chooseVoiceScore", label: "Choose the Voice score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "naturalUseScore", label: "Natural Use score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "criticalOffensiveMisuses", label: "Critical offensive or completely out-of-register uses", type: "number", required: true, min: 0 },
        { name: "exclusivePracticedBank", label: "Expressions came exclusively from the practiced bank?", type: "boolean", required: true },
        ...contextFields,
      ],
      passRules: [
        { field: "overallScore", label: "overall score ≥ 85%", operator: "gte", value: 85 },
        { field: "contextRiddlesScore", label: "Context Riddles ≥ 80%", operator: "gte", value: 80 },
        { field: "chooseVoiceScore", label: "Choose the Voice ≥ 80%", operator: "gte", value: 80 },
        { field: "naturalUseScore", label: "Natural Use ≥ 80%", operator: "gte", value: 80 },
        { field: "registerAccuracy", label: "register accuracy ≥ 80%", operator: "gte", value: 80 },
        { field: "idiomaticAppropriateness", label: "idiomatic appropriateness ≥ 80%", operator: "gte", value: 80 },
        { field: "criticalOffensiveMisuses", label: "zero critical misuse", operator: "lte", value: 0 },
        { field: "exclusivePracticedBank", label: "bank includes unseen expressions", operator: "eq", value: false },
      ],
      repairMappings,
    },
  },
  {
    kind: "final", name: "Vernacular, Keeper of Context", aliases: ["Vernacular, Keeper of Context", "Vernacular, the Native Mirror"], title: "Four-Gate Adaptive Fluency Trial", xp: 300,
    evaluates: "Cross-accent listening, pragmatic interpretation, live discussion, and register shifting with independent evidence.",
    howToDefeat: "Pass every gate at 85% overall with no dimension below 80%, new sources, functional interaction, and no memorized-phrase dependence.",
    details: {
      phases: [
        { title: "Phase 1 — Cross-Accent Listening", items: ["Use two unseen 8–10 minute pieces from different genres and varieties.", "Listen first without support and answer gist, detail, inference, and attitude questions.", "Pass with at least 85% overall and neither piece below 80%."] },
        { title: "Phase 2 — Pragmatic Gate", items: ["Interpret tone, intention, and implication in 12 brief scenarios and choose a socially appropriate response.", "Pass with at least 85% and no category below 80%."] },
        { title: "Phase 3 — Live Discussion", items: ["Discuss one source for 15 minutes with unknown questions.", "Compare ideas, justify an opinion, clarify, reformulate, and respond to a perspective change."] },
        { title: "Phase 4 — Register Shift", items: ["Explain the same idea to a friend, to a coworker, and in a 180–220 word semi-formal written response."] },
      ],
      notes: ["Self-assessment alone is not accepted as evidence. This boss does not promise mastery of every genre or accent."],
      victory: ["Score at least 85% overall.", "No dimension below 80%.", "Interpret ideas and implications correctly.", "Interact functionally and use register appropriately.", "Do not depend on memorized phrases."],
      failure: ["Classify listening, accent, pragmatic, idiomatic, register, or translation-delay failures and activate repairs.", "Use different sources and scenarios on the next attempt."],
      blockingRepairPrefixes: repairPrefixes,
      resultFields: [
        { name: "overallScore", label: "Overall score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "pieceOneScore", label: "Cross-accent piece one (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "pieceTwoScore", label: "Cross-accent piece two (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "lowestPragmaticCategoryScore", label: "Lowest pragmatic category (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "firstPassWithoutSupport", label: "First listening completed without support?", type: "boolean", required: true },
        { name: "sourcesUnseen", label: "Both listening sources were unseen?", type: "boolean", required: true },
        { name: "memorizedPhraseDependency", label: "Systematic dependence on memorized phrases?", type: "boolean", required: true },
        { name: "independentEvidenceProvided", label: "Independent evidence beyond self-assessment provided?", type: "boolean", required: true },
        ...contextFields,
      ],
      passRules: [
        { field: "overallScore", label: "overall score ≥ 85%", operator: "gte", value: 85 },
        { field: "pieceOneScore", label: "first listening piece ≥ 80%", operator: "gte", value: 80 },
        { field: "pieceTwoScore", label: "second listening piece ≥ 80%", operator: "gte", value: 80 },
        { field: "gistScore", label: "gist ≥ 80%", operator: "gte", value: 80 },
        { field: "detailScore", label: "details ≥ 80%", operator: "gte", value: 80 },
        { field: "inferenceScore", label: "inference ≥ 80%", operator: "gte", value: 80 },
        { field: "speakerStanceScore", label: "speaker stance ≥ 80%", operator: "gte", value: 80 },
        { field: "pragmaticInterpretationScore", label: "Pragmatic Gate ≥ 85%", operator: "gte", value: 85 },
        { field: "lowestPragmaticCategoryScore", label: "every pragmatic category ≥ 80%", operator: "gte", value: 80 },
        { field: "registerAccuracy", label: "register accuracy ≥ 80%", operator: "gte", value: 80 },
        { field: "idiomaticAppropriateness", label: "idiomatic appropriateness ≥ 80%", operator: "gte", value: 80 },
        { field: "interactionScore", label: "interaction ≥ 80%", operator: "gte", value: 80 },
        { field: "firstPassWithoutSupport", label: "unsupported first listening", operator: "eq", value: true },
        { field: "sourcesUnseen", label: "unseen sources", operator: "eq", value: true },
        { field: "memorizedPhraseDependency", label: "no memorized-phrase dependency", operator: "eq", value: false },
        { field: "independentEvidenceProvided", label: "independent evidence provided", operator: "eq", value: true },
      ],
      repairMappings,
    },
  },
]

async function upsertQuest(worldId,quest){
  const candidates=[...new Set([quest.title,...quest.aliases])]
  const existing=await client.query(`select id from quests where "worldId"=$1 and (slug=$2 or title=any($3::text[])) order by case when slug=$2 then 0 else 1 end,id limit 1`,[worldId,quest.slug,candidates])
  const values=[quest.slug,quest.kind,quest.title,quest.description,quest.evidence,quest.xp,quest.attributeKey,quest.details,quest.requiredForCompletion,quest.isTemplate,quest.sort]
  if(existing.rows[0]){await client.query(`update quests set slug=$1,kind=$2,title=$3,description=$4,evidence=$5,xp=$6,"attributeKey"=$7,details=$8,"requiredForCompletion"=$9,"isTemplate"=$10,sort=$11 where id=$12`,[...values,existing.rows[0].id]);return existing.rows[0].id}
  return (await client.query(`insert into quests ("worldId",slug,kind,title,description,evidence,xp,"attributeKey",details,"requiredForCompletion","isTemplate",sort) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) returning id`,[worldId,...values])).rows[0].id
}

async function upsertBoss(worldId,boss){
  const candidates=[...new Set([boss.name,...boss.aliases])]
  const existing=await client.query(`select id from bosses where "worldId"=$1 and (name=any($2::text[]) or kind=$3) order by case when name=any($2::text[]) then 0 else 1 end,id limit 1`,[worldId,candidates,boss.kind])
  if(existing.rows[0]){await client.query(`update bosses set kind=$1,name=$2,title=$3,evaluates=$4,"howToDefeat"=$5,xp=$6,details=$7 where id=$8`,[boss.kind,boss.name,boss.title,boss.evaluates,boss.howToDefeat,boss.xp,boss.details,existing.rows[0].id]);return existing.rows[0].id}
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

    const world=(await client.query(`select id from worlds where num=6 limit 1`)).rows[0]
    if(!world) throw new Error("World 6 does not exist")
    await client.query(
      `update worlds set title=$1,tagline=$2,cefr=$3,story=$4,objective=$5,skills=$6,"targetVariety"=$7,"varietyNote"=$8,rewards=$9,protocol=$10,"protocolNote"=$11,pitfalls=$12,resources=$13,"focusTitle"=$14,"focusAreas"=$15,"focusNote"=$16 where id=$17`,
      [
        "The Fluent Frontier",
        "Navigate natural speed, implied meaning, register and unfamiliar voices",
        "B2+",
        "Beyond controlled practice lies a frontier of faster speech, unfamiliar voices, implied meaning, humor and regional variation. Your goal is not to imitate a native identity or understand every genre without support. Learn to recover the main message, detect attitude and implication, repair what you missed, adapt your language to the situation and continue communicating when the wording is unfamiliar.",
        "Understand the main ideas, key details, speaker stance and common implied meanings in unfamiliar upper-B2 natural-speed content across at least three genres and three accent varieties; use 40–60 high-value multiword expressions appropriately by context and register; sustain a 15-minute discussion with clarification and reformulation; achieve at least 85% overall with no dimension below 80%; and demonstrate the same abilities seven days later with new sources.",
        ["listening","speaking","pragmatics","vocabulary & register"],
        "",
        "",
        "Unlock World 7.\nUnlock Independent Native Media Exploration.\nUnlock the full Maintenance Routine.\nGrant Mastery: Adaptive Fluency I.\nThis world does not promise mastery of every genre or complete unsupported comprehension.",
        [],
        "",
        "Do not equate fluency with a native identity, count passive hours, depend on one accent or creator, memorize idioms without register, use slang indiscriminately, claim inner-language change as evidence, or let support replace an unsupported first attempt.",
        "Relevant Platzi Upper-B2 instruction without invented course names; natural-speed interviews, narratives, drama, explanations, and documentaries; varied speakers across at least three accent varieties; transcripts or subtitles used for repair; reliable dictionaries and corpora for register and region; conversation partners or agents; Obsidian for evidence and repairs.",
        "Upper-B2 → C1 bridge scope",
        [
          "Natural-speed comprehension across at least three genres and three accent varieties.",
          "Gist, key details, inference, and speaker stance.",
          "Implication, politeness, indirectness, humor, and turn management.",
          "40–60 contextual multiword expressions separated by recognition and active use.",
          "Register shifts across casual, neutral, and professional contexts.",
          "A 15-minute discussion with clarification, reformulation, and repair.",
        ],
        "Internal level label: B2+. The target is adaptive fluency, not identical accent imitation or universal unsupported comprehension.",
        world.id,
      ],
    )

    const questIds=[]
    for(const quest of quests) questIds.push(await upsertQuest(world.id,quest))
    const bossIds=[]
    for(const boss of bosses) bossIds.push(await upsertBoss(world.id,boss))
    await client.query("commit")
    console.log(`Updated World 6 with ${questIds.length} quest definitions and ${bossIds.length} bosses.`)
  }catch(error){await client.query("rollback");throw error}finally{await client.end()}
}

main().catch((error)=>{console.error(error.message);process.exit(1)})
