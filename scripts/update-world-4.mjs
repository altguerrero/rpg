import { Client } from "pg"

const client = new Client({ connectionString: process.env.DATABASE_URL })

const roman = ["I", "II", "III", "IV", "V"]
const deepExpeditions = roman.map((number, index) => ({
  slug: `fifty-hour-deep-expedition-${index + 1}`,
  aliases: index === 0 ? ["The 50 Hour Deep", `The 50 Hour Deep — Expedition ${number}`] : [`The 50 Hour Deep — Expedition ${number}`],
  kind: "main",
  title: `The 50 Hour Deep — Expedition ${number}`,
  description: `Complete immersion expedition ${number}: ten active hours across varied sources, speakers, checkpoints, summary, and repair.`,
  evidence: "Ten-hour log, support used, two comprehension checkpoints, summary, and completed repair.",
  xp: 30,
  attributeKey: "listening",
  sort: 30 + index,
  details: {
    activity: `Expedition ${number} of five — ten active immersion hours`,
    steps: [
      "Use content from more than one source and at least two speakers.",
      "Include one sample without visual support.",
      "Complete two comprehension checkpoints and one oral or written summary.",
      "Record every support used and repair one piece of misunderstood content.",
      "Passive hours do not count.",
    ],
    successCriteria: [
      "Score at least 80% on one independent test.",
      "Summarize the main idea and important details.",
      "Keep content appropriately calibrated.",
      "Across the world, do not let one source dominate every expedition.",
    ],
    evidence: ["Hour log.", "Checkpoint results.", "Summary.", "Support and repair record."],
  },
}))

const quests = [
  {
    slug: "immersion-compass", aliases: ["The Immersion Compass"], kind: "main", title: "The Immersion Compass", xp: 25, attributeKey: "listening", sort: 10,
    description: "Diagnose an appropriate content band across learner audio, accessible native media, graded text, and a B1 article.",
    evidence: "Results by modality and a list of appropriately calibrated sources.",
    details: {
      steps: [
        "Sample a learner podcast, an accessible native podcast or video, a graded text, and a B1 article.",
        "Attempt each sample without help first.",
        "Record the main idea, recalled details, critical unknown words, and support needed.",
        "Select an appropriate content band for the world.",
      ],
      successCriteria: ["Complete the diagnosis and content plan. This mission does not grant Mastery."],
    },
  },
  {
    slug: "platzi-b1-bridge", aliases: ["Platzi B1 Bridge"], kind: "main", title: "Platzi B1 Bridge", xp: 60, attributeKey: "listening", sort: 20,
    description: "Turn relevant Platzi B1 instruction into independent comprehension and summary of appropriate external content.",
    evidence: "Progress capture, guided result, external application, feedback, and second attempt.",
    details: {
      activity: "Relevant Platzi B1 blocks; add exact course names only after the real courses are provided",
      steps: [
        "Complete the relevant explanation and guided practice.",
        "Retrieve the strategies or patterns without consulting the lesson.",
        "Apply them to an external podcast, text, or video and summarize it.",
        "Correct errors and repeat the task.",
      ],
      successCriteria: [
        "Score at least 80% in guided practice.",
        "Reach at least 80% comprehension on appropriate external content.",
        "Produce your own summary rather than an AI-generated one.",
      ],
    },
  },
  ...deepExpeditions,
  {
    slug: "subtitle-shedding-ladder", aliases: ["Subtitle Shedding Ladder", "Subtitle Shedding"], kind: "main", title: "Subtitle Shedding Ladder", xp: 90, attributeKey: "listening", sort: 40,
    description: "Use an evidence-based support ladder across 8–12 episodes or segments instead of dividing a season arbitrarily.",
    evidence: "Before-and-after comprehension results for every selected piece.",
    details: {
      steps: [
        "Work with 8–12 episodes or segments.",
        "Watch a segment without subtitles and record its main idea and details.",
        "Rewatch with English subtitles to repair comprehension and review expressions or connected speech.",
        "Watch again without subtitles and summarize from memory.",
      ],
      successCriteria: [
        "Reach at least 80% final comprehension.",
        "Document improvement between the first and second unsupported attempts.",
        "Complete at least three new pieces without depending on subtitles.",
      ],
    },
  },
  {
    slug: "first-whole-book", aliases: ["First Blood: A Whole Book"], kind: "main", title: "First Blood: A Whole Book", xp: 120, attributeKey: "reading", sort: 50,
    description: "Complete one accessible graded or native English book through five distributed comprehension checkpoints.",
    evidence: "Five checkpoint results, 150–200 word review, and a three-to-five-minute oral retelling.",
    details: {
      steps: [
        "Choose an accessible graded or native book and complete five distributed checkpoints.",
        "At every checkpoint, predict what follows, answer without consulting, summarize a chapter or block, and record important characters, ideas, or events.",
        "Write a 150–200 word final review and give a three-to-five-minute oral retelling.",
      ],
      successCriteria: [
        "Score at least 80% across the checkpoints.",
        "Summarize coherently without copying.",
        "Explain the plot or ideas and your opinion.",
        "Do not choose a book that requires continuous translation.",
      ],
    },
  },
  {
    slug: "context-mining-2", aliases: ["Context Mining II"], kind: "main", title: "Context Mining II", xp: 60, attributeKey: "vocabulary", sort: 60,
    description: "Select 40–60 high-value words, expressions, or patterns only after understanding their source content.",
    evidence: "Curated contextual bank, independent result, and examples used in summaries or conversations.",
    details: {
      steps: [
        "Mine 40–60 high-value items after comprehension, not every unknown word.",
        "Keep the sentence, source, audio, and context when available.",
        "Reuse productive patterns from World 3.",
      ],
      successCriteria: [
        "Score at least 85% on an independent contextual test.",
        "Use at least 20 items correctly in summaries or conversations.",
        "Leave no critically ambiguous card unrepaired.",
      ],
    },
  },
  {
    slug: "input-to-conversation", aliases: ["From Input to Conversation"], kind: "main", title: "From Input to Conversation", xp: 80, attributeKey: "speaking", sort: 70,
    description: "Complete six 15-minute conversations based on consumed content and repair weak fragments with a different topic.",
    evidence: "Six conversation records, feedback, rubric results, and corrected repeat attempts.",
    details: {
      activity: "ChatGPT Voice, Praktika, a tutor, or a conversation partner",
      steps: [
        "Complete six 15-minute conversations based on content you read or heard.",
        "Include summary, opinion, personal comparison, follow-up questions, and explanations of words or ideas.",
        "Save feedback and repeat difficult fragments using a different topic.",
      ],
      successCriteria: [
        "Sustain 15 minutes without a complete script.",
        "Answer unexpected questions.",
        "Score at least 80% for comprehensibility, interaction, and use of content.",
        "No rubric dimension scores below 75%.",
      ],
    },
  },
  {
    slug: "uncharted-channel", aliases: ["The Uncharted Channel"], kind: "transfer", title: "The Uncharted Channel", xp: 80, attributeKey: "listening", sort: 80,
    description: "Transfer comprehension and response skills to a new voice, genre, topic, article, and unexpected conversation.",
    evidence: "Results by modality, summaries, comparison, conversation record, and support-dependence audit.",
    details: {
      steps: [
        "Use an unpracticed new-voice audio, different-genre video, unfamiliar-topic article, and unexpected-question conversation.",
        "Identify main ideas, retrieve details, summarize every source, and compare two ideas.",
        "Sustain a ten-minute conversation without a script.",
      ],
      successCriteria: [
        "Score at least 80% overall.",
        "No modality scores below 75%.",
        "Preserve essential meaning in every summary.",
        "Allow no more than one critical dependence on subtitles or translation.",
      ],
    },
  },
  {
    slug: "notebooklm-scholar", aliases: ["NotebookLM Scholar"], kind: "side", title: "NotebookLM Scholar", xp: 40, attributeKey: "reading", sort: 100,
    description: "Use NotebookLM after independent work to audit comprehension across three to five articles.",
    evidence: "Pre-tool response, verified quiz, corrections, and final result.",
    details: {
      steps: [
        "Work with three to five articles and first write your own questions and memory summary.",
        "Then use NotebookLM to check ideas, generate additional questions, and detect omissions.",
        "Verify every generated question and answer against the source.",
      ],
    },
  },
  {
    slug: "daily-monologue", aliases: ["The Daily Monologue"], kind: "side", title: "The Daily Monologue", xp: 70, attributeKey: "speaking", sort: 110,
    description: "Record 14 two-minute oral summaries across changing topics and sources, then correct and rerecord four.",
    evidence: "Fourteen initial recordings plus four feedback-driven corrected recordings.",
    details: {
      steps: [
        "Record 14 two-minute oral summaries.",
        "Select at least four for feedback on organization, grammar, vocabulary, and pronunciation.",
        "Correct and rerecord those four while changing topic and source across the two weeks.",
      ],
    },
  },
  {
    slug: "genre-pathfinder", aliases: ["Genre Pathfinder"], kind: "side", title: "Genre Pathfinder", xp: 30, attributeKey: "reading", sort: 120,
    description: "Compare the difficulty, vocabulary, and strategies required by four distinct media genres.",
    evidence: "A comparison across accessible news, narrative, interview, and explanation or documentary.",
    details: {
      steps: ["Try accessible news, narrative, interview, and explanation or documentary.", "Compare difficulty, vocabulary, and strategies needed."],
    },
  },
  {
    slug: "content-downshift", aliases: ["Content Downshift"], kind: "repair", title: "Content Downshift", xp: 10, attributeKey: "listening", sort: 140, isTemplate: true,
    description: "Temporarily move to an easier version of the same topic when pauses, translation, or constant searches overwhelm comprehension.",
    evidence: "Easier-source result and a later return to the original material.",
    details: { trigger: "Activates per adjustment when content requires constant pausing, translation, or searches.", steps: ["Choose an easier version on the same topic.", "Progress with calibrated content.", "Return to the original material later."] },
  },
  {
    slug: "subtitle-dependence-repair", aliases: ["Subtitle Dependence Repair"], kind: "repair", title: "Subtitle Dependence Repair", xp: 15, attributeKey: "listening", sort: 150, isTemplate: true,
    description: "Repair a batch of content understood only through reading by rebuilding unsupported listening.",
    evidence: "Unsupported first and final results plus segmented repair work.",
    details: { trigger: "Activates per batch when comprehension exists only while reading subtitles.", steps: ["Listen first without subtitles.", "Use segmented listening and English subtitles for repair.", "Shadow or selectively transcribe.", "Retry new material without text."] },
  },
  {
    slug: "fast-speech-repair", aliases: ["Fast Speech Repair"], kind: "repair", title: "Fast Speech Repair", xp: 20, attributeKey: "listening", sort: 160, isTemplate: true,
    description: "Repair one connected-speech pattern involving reductions, linking, function words, or an unsegmented sound block.",
    evidence: "Identification and reproduction evidence plus recognition in another voice.",
    details: { trigger: "Activates once per fast-speech pattern.", steps: ["Identify the pattern.", "Reproduce it.", "Recognize it in another voice."] },
  },
  {
    slug: "false-comprehension-audit", aliases: ["False Comprehension Audit"], kind: "repair", title: "False Comprehension Audit", xp: 15, attributeKey: "listening", sort: 170, isTemplate: true,
    description: "Locate and repair the gap exposed when perceived understanding fails summary, questions, sequence, or explanation.",
    evidence: "Located comprehension gap and a different successful retest.",
    details: { trigger: "Activates per batch when felt understanding cannot survive an independent task.", steps: ["Return to the source.", "Locate the missing meaning.", "Repair it.", "Complete a different test."] },
  },
  {
    slug: "conversation-breakdown-repair", aliases: ["Conversation Breakdown Repair"], kind: "repair", title: "Conversation Breakdown Repair", xp: 20, attributeKey: "speaking", sort: 180, isTemplate: true,
    description: "Repair one missing interaction function behind repeated conversational blocks.",
    evidence: "Practiced function and a successful repeat conversation on another topic.",
    details: { trigger: "Activates once per missing function: clarification, time-gaining, reformulation, opinion, or follow-up.", steps: ["Identify the missing function.", "Practice it.", "Repeat with another topic."] },
  },
  {
    slug: "return-to-realm", aliases: ["Return to the Realm"], kind: "retention", title: "Return to the Realm", xp: 50, attributeKey: "listening", sort: 200,
    description: "Retest immersion exactly seven days after the final boss with a new topic, voices, audio, text, summary, and conversation.",
    evidence: "Overall and modality scores, gist result, support audit, and evidence location.",
    details: {
      retentionWindowDays: { min: 7, max: 7 },
      steps: ["Wait exactly seven days without immediate review.", "Use a new ten-minute audio and a new short text.", "Give an oral summary and hold a five-minute conversation with different topics and voices."],
      successCriteria: ["Score at least 80% overall.", "No modality scores below 75%.", "Preserve the main idea.", "Do not relapse into critical subtitle or translation dependence."],
    },
  },
].map((quest) => ({ requiredForCompletion: ["main", "transfer", "retention"].includes(quest.kind), isTemplate: false, ...quest }))

const issueFields = [
  { name: "supportUsed", label: "Support used", type: "textarea", required: true, placeholder: "Subtitles, transcript, replay, dictionary, or none on first pass." },
  { name: "speakerGenreTopic", label: "Speaker, genre, and topic", type: "textarea", required: true },
  { name: "breakdownsObserved", label: "Breakdowns observed", type: "textarea", placeholder: "Gist, detail, speed, vocabulary, support, or interaction." },
  { name: "contentTooHard", label: "Content calibration was too difficult?", type: "boolean", required: true },
  { name: "subtitleDependence", label: "Critical subtitle dependence detected?", type: "boolean", required: true },
  { name: "fastSpeechPatterns", label: "Fast-speech patterns requiring repair", type: "textarea" },
  { name: "falseComprehension", label: "False comprehension detected?", type: "boolean", required: true },
  { name: "conversationBreakdowns", label: "Conversation breakdown functions", type: "textarea", placeholder: "One missing interaction function per line." },
  { name: "itemBankUsed", label: "Item bank or source used", type: "text", required: true },
  { name: "evidenceLocation", label: "Evidence location", type: "text", required: true },
]

const repairMappings = [
  { field: "contentTooHard", templateSlug: "content-downshift" },
  { field: "subtitleDependence", templateSlug: "subtitle-dependence-repair" },
  { field: "fastSpeechPatterns", templateSlug: "fast-speech-repair", splitItems: true },
  { field: "falseComprehension", templateSlug: "false-comprehension-audit" },
  { field: "conversationBreakdowns", templateSlug: "conversation-breakdown-repair", splitItems: true },
]

const repairPrefixes = [
  "content-downshift-instance-",
  "subtitle-dependence-repair-instance-",
  "fast-speech-repair-instance-",
  "false-comprehension-audit-instance-",
  "conversation-breakdown-repair-instance-",
]

const bosses = [
  {
    kind: "mini", name: "The Static Phantom", aliases: ["The Static Phantom"], title: "Unsupported Listening Trial", xp: 150,
    evaluates: "Auditory comprehension without video, transcript, or subtitles on the first pass.",
    howToDefeat: "Understand an unseen 10–12 minute audio from a new voice and preserve its main idea and essential details in questions and summary.",
    details: {
      entryRequirements: ["Complete at least three Deep expeditions.", "Begin the Subtitle Shedding Ladder.", "Close every critical listening repair."],
      test: ["Use an unseen 10–12 minute audio, a recently unused voice, a familiar topic, and new specific content.", "Do not use video, transcript, or subtitles on the first attempt.", "Answer three main-idea and ten detail or simple-inference questions.", "Give a 90-second oral summary."],
      victory: ["Score at least 80% on the questions.", "Identify every main idea.", "Include the thesis or central event and at least three correct details in the summary.", "Make no serious contradiction."],
      failure: ["Classify the loss as gist, detail, speed, or vocabulary and activate a repair.", "Use a different audio on the next attempt."],
      entryQuestGroup: { slugs: deepExpeditions.map((quest) => quest.slug), minCompleted: 3, label: "Deep expeditions" },
      blockingRepairPrefixes: repairPrefixes.slice(0, 4),
      resultFields: [
        { name: "firstPassComprehension", label: "First-pass comprehension (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "supportedComprehension", label: "Supported comprehension (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "listeningScore", label: "Listening question score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "readingScore", label: "Reading score (%) — use 0 when not applicable", type: "number", required: true, min: 0, max: 100 },
        { name: "gistAccuracy", label: "Gist accuracy (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "detailAccuracy", label: "Detail accuracy (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "inferenceAccuracy", label: "Inference accuracy (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "summaryQuality", label: "Summary quality (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "conversationScore", label: "Conversation score (%) — use 0 when not applicable", type: "number", required: true, min: 0, max: 100 },
        { name: "firstPassWithoutSupport", label: "First pass completed without visual or text support?", type: "boolean", required: true },
        { name: "allMainIdeasIdentified", label: "All main ideas identified?", type: "boolean", required: true },
        { name: "summaryMeetsRequirements", label: "Summary includes the central idea and at least three correct details?", type: "boolean", required: true },
        { name: "seriousContradictions", label: "Serious contradictions", type: "number", required: true, min: 0 },
        { name: "subtitleLadderStarted", label: "Subtitle Shedding Ladder started?", type: "boolean", required: true },
        ...issueFields,
      ],
      passRules: [
        { field: "listeningScore", label: "listening questions ≥ 80%", operator: "gte", value: 80 },
        { field: "firstPassWithoutSupport", label: "unsupported first pass completed", operator: "eq", value: true },
        { field: "allMainIdeasIdentified", label: "all main ideas identified", operator: "eq", value: true },
        { field: "summaryMeetsRequirements", label: "summary preserves the central idea and three details", operator: "eq", value: true },
        { field: "seriousContradictions", label: "no serious contradictions", operator: "lte", value: 0 },
        { field: "subtitleLadderStarted", label: "Subtitle Shedding Ladder started", operator: "eq", value: true },
      ],
      repairMappings,
    },
  },
  {
    kind: "final", name: "Babel, the Tower of Noise", aliases: ["Babel, the Tower of Noise", "Babel, the Deaf Tower"], title: "Four-Gate Immersion Trial", xp: 300,
    evaluates: "Long-form listening, substantial reading, cross-media comparison, and a content-based 15-minute conversation.",
    howToDefeat: "Pass all four gates using verified questions, new sources, no complete script, and every comprehension or conversation repair closed.",
    details: {
      phases: [
        { title: "Phase 1 — Long-Form Listening", items: ["Use an unseen accessible native or B1-directed video or podcast of 20–25 minutes.", "First attempt without subtitles; answer 15 verified questions and summarize from memory.", "Pass with at least 80% and a correct main idea."] },
        { title: "Phase 2 — The Written Passage", items: ["Use an unseen appropriate article or chapter of approximately 1,000–1,500 words.", "Answer main-idea, detail, relation, and simple-inference questions and write a 150-word summary.", "Pass with at least 80% and no category below 75%."] },
        { title: "Phase 3 — Cross-Media Bridge", items: ["Compare one idea from the audio with one from the text.", "Explain similarity, difference, and personal opinion in a coherent three-minute response grounded in both sources."] },
        { title: "Phase 4 — Conversation Gate", items: ["Hold a 15-minute conversation with unknown questions.", "Summarize, express opinions, request clarification, answer follow-ups, and connect the content with personal experience.", "Pass with at least 80% overall, no dimension below 75%, no script, no more than two unresolved major blocks, and functional repair strategies."] },
      ],
      notes: ["Review every NotebookLM-generated question against its source before using it in the evaluation."],
      failure: ["Classify every comprehension or interaction breakdown and activate the appropriate repair.", "Use different sources, voices, and prompts on the next attempt."],
      blockingRepairPrefixes: repairPrefixes,
      resultFields: [
        { name: "overallScore", label: "Overall score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "firstPassComprehension", label: "First-pass comprehension (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "supportedComprehension", label: "Supported comprehension (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "listeningScore", label: "Listening score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "readingScore", label: "Reading score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "gistAccuracy", label: "Gist accuracy (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "detailAccuracy", label: "Detail accuracy (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "inferenceAccuracy", label: "Inference accuracy (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "summaryQuality", label: "Summary quality (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "conversationScore", label: "Conversation score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "lowestReadingCategoryScore", label: "Lowest reading category (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "lowestConversationDimensionScore", label: "Lowest conversation dimension (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "mainIdeaCorrect", label: "Main idea preserved correctly?", type: "boolean", required: true },
        { name: "crossMediaPassed", label: "Cross-media response is coherent and grounded in both sources?", type: "boolean", required: true },
        { name: "usedFullScript", label: "A complete script was used?", type: "boolean", required: true },
        { name: "unresolvedMajorBreakdowns", label: "Unresolved major conversation breakdowns", type: "number", required: true, min: 0 },
        { name: "repairStrategiesFunctional", label: "Repair strategies used functionally?", type: "boolean", required: true },
        ...issueFields,
      ],
      passRules: [
        { field: "overallScore", label: "overall score ≥ 80%", operator: "gte", value: 80 },
        { field: "listeningScore", label: "Long-Form Listening ≥ 80%", operator: "gte", value: 80 },
        { field: "readingScore", label: "Written Passage ≥ 80%", operator: "gte", value: 80 },
        { field: "lowestReadingCategoryScore", label: "every reading category ≥ 75%", operator: "gte", value: 75 },
        { field: "mainIdeaCorrect", label: "main idea preserved", operator: "eq", value: true },
        { field: "crossMediaPassed", label: "Cross-Media Bridge passed", operator: "eq", value: true },
        { field: "conversationScore", label: "Conversation Gate ≥ 80%", operator: "gte", value: 80 },
        { field: "lowestConversationDimensionScore", label: "every conversation dimension ≥ 75%", operator: "gte", value: 75 },
        { field: "usedFullScript", label: "no complete script", operator: "eq", value: false },
        { field: "unresolvedMajorBreakdowns", label: "no more than two unresolved major blocks", operator: "lte", value: 2 },
        { field: "repairStrategiesFunctional", label: "functional repair strategies", operator: "eq", value: true },
      ],
      repairMappings,
    },
  },
]

async function upsertQuest(worldId, quest) {
  const candidates = [...new Set([quest.title, ...quest.aliases])]
  const existing = await client.query(
    `select id from quests where "worldId"=$1 and (slug=$2 or title=any($3::text[]))
     order by case when slug=$2 then 0 else 1 end,id limit 1`,
    [worldId, quest.slug, candidates],
  )
  const values = [quest.slug,quest.kind,quest.title,quest.description,quest.evidence,quest.xp,quest.attributeKey,quest.details,quest.requiredForCompletion,quest.isTemplate,quest.sort]
  if (existing.rows[0]) {
    await client.query(
      `update quests set slug=$1,kind=$2,title=$3,description=$4,evidence=$5,xp=$6,"attributeKey"=$7,details=$8,"requiredForCompletion"=$9,"isTemplate"=$10,sort=$11 where id=$12`,
      [...values, existing.rows[0].id],
    )
    return existing.rows[0].id
  }
  return (await client.query(
    `insert into quests ("worldId",slug,kind,title,description,evidence,xp,"attributeKey",details,"requiredForCompletion","isTemplate",sort)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) returning id`,
    [worldId,...values],
  )).rows[0].id
}

async function upsertBoss(worldId, boss) {
  const candidates = [...new Set([boss.name,...boss.aliases])]
  const existing = await client.query(
    `select id from bosses where "worldId"=$1 and (name=any($2::text[]) or kind=$3)
     order by case when name=any($2::text[]) then 0 else 1 end,id limit 1`,
    [worldId,candidates,boss.kind],
  )
  if (existing.rows[0]) {
    await client.query(`update bosses set kind=$1,name=$2,title=$3,evaluates=$4,"howToDefeat"=$5,xp=$6,details=$7 where id=$8`, [boss.kind,boss.name,boss.title,boss.evaluates,boss.howToDefeat,boss.xp,boss.details,existing.rows[0].id])
    return existing.rows[0].id
  }
  return (await client.query(`insert into bosses ("worldId",kind,name,title,evaluates,"howToDefeat",xp,details) values ($1,$2,$3,$4,$5,$6,$7,$8) returning id`, [worldId,boss.kind,boss.name,boss.title,boss.evaluates,boss.howToDefeat,boss.xp,boss.details])).rows[0].id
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

    const world = (await client.query(`select id from worlds where num=4 limit 1`)).rows[0]
    if (!world) throw new Error("World 4 does not exist")
    await client.query(
      `update worlds set title=$1,tagline=$2,cefr=$3,story=$4,objective=$5,skills=$6,"targetVariety"=$7,"varietyNote"=$8,rewards=$9,protocol=$10,"protocolNote"=$11,pitfalls=$12,resources=$13,"focusTitle"=$14,"focusAreas"=$15,"focusNote"=$16 where id=$17`,
      [
        "The Immersion Realm",
        "Enter comprehensible English and emerge ready to understand, retell and respond",
        "B1",
        "English now surrounds you through podcasts, stories, series, books and articles. Your goal is not to endure the hardest content or collect hours passively. Choose material you can substantially understand, test yourself before using support, repair what you missed, and return to the content until you can summarize, discuss and transfer its meaning to a new context.",
        "Understand the main ideas and key details of unfamiliar, level-appropriate audio, video and written content; complete and discuss one accessible English book; sustain a 15-minute conversation based on consumed material; achieve at least 80% comprehension in new listening and reading tests with no modality below 75%; and demonstrate the skill again seven days later with different topics and voices.",
        ["listening","reading","speaking","vocabulary in context"],
        "",
        "",
        "Unlock World 5.\nUnlock the weekly Conversation Ritual after the first successful 15-minute conversation.\nUnlock Independent Media Mode.\nGrant Mastery: Comprehensible Immersion I.\nThis world does not promise comprehension of every Netflix series without subtitles.",
        [],
        "",
        "Do not count passive hours, choose content far above the current level, use support before a first attempt, confuse familiarity with comprehension, mine every unknown word, or let subtitles and AI-generated summaries replace retrieval.",
        "LingQ or equivalent comprehensible input; accessible learner and native podcasts; graded or accessible native books; English subtitles and transcripts used only for repair; relevant Platzi B1 instruction; NotebookLM with source verification; ChatGPT Voice, Praktika, a tutor, or a partner; Obsidian for hours, checkpoints, evidence, and repairs.",
        "Advancement gate to World 5",
        [
          "Complete The Immersion Compass and pass Platzi B1 Bridge.",
          "Validate all five expeditions of The 50 Hour Deep.",
          "Pass Subtitle Shedding Ladder.",
          "Complete and understand the whole book.",
          "Validate Context Mining II and all six 15-minute conversations.",
          "Defeat The Static Phantom.",
          "Pass all four phases of Babel, the Tower of Noise.",
          "Pass The Uncharted Channel and Return to the Realm.",
          "Close every critical comprehension or conversation repair.",
          "Keep World 3 patterns functional.",
          "Earn Mastery: Comprehensible Immersion I.",
        ],
        "The 50-hour log and accumulated XP never substitute for these criteria. World 4 builds on functional sound discrimination, core contextual vocabulary, and productive A2 patterns from Worlds 1–3.",
        world.id,
      ],
    )

    const questIds=[]
    for (const quest of quests) questIds.push(await upsertQuest(world.id,quest))
    const bossIds=[]
    for (const boss of bosses) bossIds.push(await upsertBoss(world.id,boss))
    await client.query("commit")
    console.log(`Updated World 4 with ${questIds.length} quest definitions and ${bossIds.length} bosses.`)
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
