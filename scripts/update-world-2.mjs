import { Client } from "pg"

const client = new Client({ connectionString: process.env.DATABASE_URL })

const quests = [
  {
    slug: "lexicon-scan",
    aliases: ["Lexicon Scan"],
    kind: "main",
    title: "Lexicon Scan",
    description: "Review the full target inventory and classify every item before creating a personalized study list.",
    evidence: "Category summary, problem-word list, and a baseline of accuracy and retrieval speed.",
    xp: 25,
    attributeKey: "vocabulary",
    requiredForCompletion: true,
    isTemplate: false,
    sort: 10,
    details: {
      activity: "A manual test or an internal image-and-audio module",
      steps: [
        "Review all 625 words in manageable blocks.",
        "Classify every word as mastered, slow, weak pronunciation, confused, or new.",
        "Do not create cards for stable words unless a specific weakness is found.",
      ],
      successCriteria: [
        "All 625 words are classified.",
        "A personalized study list is generated.",
        "This diagnostic mission does not grant Mastery.",
      ],
      evidence: [
        "Summary by classification.",
        "List of problem words.",
        "Baseline accuracy and retrieval speed.",
      ],
    },
  },
  {
    slug: "forge-first-155",
    aliases: ["Forge the First 155", "Forge First 155"],
    kind: "main",
    title: "Forge the First 155",
    description: "Validate or learn the first district, creating cards only for new or weak items at a sustainable rate.",
    evidence: "Independent result, Anki statistics, an audited card sample, and an error log.",
    xp: 70,
    attributeKey: "vocabulary",
    requiredForCompletion: true,
    isTemplate: false,
    sort: 20,
    details: {
      activity: "Anki, native audio, and clear visual or contextual cues",
      steps: [
        "Validate or learn the first 155 words and create cards only for new or weak items.",
        "Add new words at a sustainable rate.",
        "Use a clear image or scene, native audio, and the written word on the answer side.",
        "Use IPA only when it adds value and a brief example when a meaning is ambiguous.",
        "Do not use Spanish as a front-side recall cue.",
      ],
      successCriteria: [
        "All 155 words are validated.",
        "Score at least 90% on an independent test of at least 50 items.",
        "No tested category scores below 80%.",
        "Cards for weak items have been studied for at least seven days.",
      ],
      evidence: [
        "Independent test result.",
        "Anki statistics.",
        "Audited sample of cards.",
        "Error log.",
      ],
    },
  },
  {
    slug: "cross-second-district",
    aliases: ["Cross the Second District"],
    kind: "main",
    title: "Cross the Second District",
    description: "Validate words 156–310 with varied categories and repair ambiguous images before moving forward.",
    evidence: "New-sample result, category breakdown, and the repaired-leech log.",
    xp: 70,
    attributeKey: "vocabulary",
    requiredForCompletion: true,
    isTemplate: false,
    sort: 30,
    details: {
      steps: [
        "Validate words 156–310 using the same card rules as the first district.",
        "Include words from different categories.",
        "Replace ambiguous images before continuing.",
      ],
      successCriteria: [
        "Score at least 90% on a new sample.",
        "No tested category scores below 80%.",
        "No critical leeches remain unrepaired.",
      ],
    },
  },
  {
    slug: "cross-third-district",
    aliases: ["Cross the Third District"],
    kind: "main",
    title: "Cross the Third District",
    description: "Validate words 311–465 with more verbs, adjectives, and relations supported by scenes or context.",
    evidence: "New-sample result with listening and a category-level breakdown.",
    xp: 70,
    attributeKey: "vocabulary",
    requiredForCompletion: true,
    isTemplate: false,
    sort: 40,
    details: {
      steps: [
        "Validate words 311–465.",
        "Include a greater proportion of verbs, adjectives, and relations.",
        "Use scenes or context whenever an isolated image is insufficient.",
      ],
      successCriteria: [
        "Score at least 90% on a new sample.",
        "Include listening comprehension in the test.",
        "No tested category scores below 80%.",
      ],
    },
  },
  {
    slug: "reach-far-monoliths",
    aliases: ["Reach the Far Monoliths", "Conquer the 625"],
    kind: "main",
    title: "Reach the Far Monoliths",
    description: "Validate words 466–625, finish the personalized inventory, and remove duplicate or text-dependent cues.",
    evidence: "Completed inventory and a final audit of duplicates, ambiguity, and retrieval methods.",
    xp: 70,
    attributeKey: "vocabulary",
    requiredForCompletion: true,
    isTemplate: false,
    sort: 50,
    details: {
      steps: [
        "Validate words 466–625 and complete the personalized inventory.",
        "Review duplicates, ambiguous images, and words that still depend on visible text.",
      ],
      successCriteria: [
        "All 625 target items are classified and validated.",
        "Completion does not require creating 625 cards.",
        "No critical word remains without a clear retrieval method.",
      ],
    },
  },
  {
    slug: "sound-linked-vocabulary",
    aliases: ["Sound-Linked Vocabulary", "Sound-Perfect Vocabulary"],
    kind: "main",
    title: "Sound-Linked Vocabulary",
    description: "Connect priority vocabulary to weak World 1 contrasts and improve production through native reference and feedback.",
    evidence: "Priority-word list, before-and-after recordings, scores or feedback, and activated repairs.",
    xp: 60,
    attributeKey: "pronunciation",
    requiredForCompletion: true,
    isTemplate: false,
    sort: 60,
    details: {
      activity: "Forvo or Cambridge for reference; ELSA or a recorder for production",
      steps: [
        "Find vocabulary that contains weak contrasts discovered in World 1.",
        "Select 30–50 priority-pronunciation words.",
        "Record an initial attempt, compare it with a native reference, apply feedback, and record a corrected attempt.",
      ],
      successCriteria: [
        "Reach at least 85% on priority sounds when a reliable score is available.",
        "Show observable improvement between recordings.",
        "Do not ignore any critical World 1 pattern.",
      ],
      evidence: [
        "Priority-word list.",
        "Initial and corrected recordings.",
        "Score captures or feedback.",
        "Repairs activated.",
      ],
    },
  },
  {
    slug: "context-anchors",
    aliases: ["Context Anchors"],
    kind: "main",
    title: "Context Anchors",
    description: "Anchor at least 100 ambiguous, abstract, or polysemous words in meaningful contexts without automatic translation.",
    evidence: "Card sample, contextual test, and a list of corrected associations.",
    xp: 70,
    attributeKey: "vocabulary",
    requiredForCompletion: true,
    isTemplate: false,
    sort: 70,
    details: {
      steps: [
        "Select at least 100 ambiguous, abstract, or polysemous words.",
        "Connect them to scenes, gestures, personal situations, brief sentences, or visual contrasts.",
        "Retrieve the meaning before showing the answer.",
      ],
      successCriteria: [
        "Score at least 90% on a sample of new contexts.",
        "Explain or demonstrate the meaning without translating automatically.",
      ],
      evidence: ["Card sample.", "Contextual test.", "List of corrected associations."],
    },
  },
  {
    slug: "shifting-atlas",
    aliases: ["The Shifting Atlas"],
    kind: "transfer",
    title: "The Shifting Atlas",
    description: "Prove that the lexicon survives new images, different voices, simple contexts, and personal production.",
    evidence: "Results by modality, confused-word list, production recording, and completed repairs.",
    xp: 80,
    attributeKey: "vocabulary",
    requiredForCompletion: true,
    isTemplate: false,
    sort: 80,
    details: {
      steps: [
        "Retrieve 40 words from images never used on the cards.",
        "Retrieve 30 words from audio recorded by different voices.",
        "Retrieve 20 words inside scenes or simple sentences.",
        "Use 10 words in brief personal descriptions.",
      ],
      successCriteria: [
        "Score at least 90% overall.",
        "No modality scores below 80%.",
        "Reach at least 85% pronunciation on the priority sample.",
        "Responses do not depend on the original Anki image.",
      ],
      evidence: [
        "Results by modality.",
        "List of confused words.",
        "Production recording.",
        "Repairs completed.",
      ],
    },
  },
  {
    slug: "word-web-builder",
    aliases: ["Word Web Builder"],
    kind: "side",
    title: "Word Web Builder",
    description: "Build five to eight semantic maps containing eight to twelve words each, then retrieve before consulting them.",
    evidence: "Completed maps plus a brief retrieval test.",
    xp: 30,
    attributeKey: "vocabulary",
    requiredForCompletion: false,
    isTemplate: false,
    sort: 100,
    details: {
      steps: [
        "Create five to eight semantic maps with eight to twelve words per map.",
        "Retrieve the words before consulting the map.",
        "Add relations, contrasts, or examples rather than links alone.",
      ],
    },
  },
  {
    slug: "platzi-field-training",
    aliases: ["Platzi Field Training", "Platzi Apprentice"],
    kind: "side",
    title: "Platzi Field Training",
    description: "Use only relevant A1 lessons and turn them into corrected oral or written production.",
    evidence: "Progress capture, evaluation result, and corrected production.",
    xp: 40,
    attributeKey: "vocabulary",
    requiredForCompletion: false,
    isTemplate: false,
    sort: 110,
    details: {
      steps: [
        "Complete only A1 lessons related to the vocabulary or situations being trained.",
        "Do not assign course names until they are provided.",
        "Produce ten oral or written responses using words from this world.",
        "Correct every error found.",
      ],
      evidence: ["Progress capture.", "Evaluation result.", "Corrected production."],
    },
  },
  {
    slug: "personal-inventory",
    aliases: ["Personal Inventory"],
    kind: "side",
    title: "Personal Inventory",
    description: "Create 30 associations from personal photos or situations without visible answer text.",
    evidence: "Card sample and a test using new images.",
    xp: 30,
    attributeKey: "vocabulary",
    requiredForCompletion: false,
    isTemplate: false,
    sort: 120,
    details: {
      steps: [
        "Create 30 associations using photos or situations from home, the gym, work, food, or everyday objects.",
        "Avoid visible text that reveals the answer.",
      ],
    },
  },
  {
    slug: "ambiguous-image-repair",
    aliases: ["Ambiguous Image Repair"],
    kind: "repair",
    title: "Ambiguous Image Repair",
    description: "Repair a batch of cues that permit several answers, reveal text, depend on memorization, or change meaning by context.",
    evidence: "Repaired cues and a delayed retest using the corrected design.",
    xp: 10,
    attributeKey: "vocabulary",
    requiredForCompletion: false,
    isTemplate: true,
    sort: 140,
    details: {
      trigger: "Activates per batch when an image is ambiguous, reveals text, works only by memorization, or lacks necessary context.",
      steps: ["Replace the image.", "Add a scene or contrast.", "Test the repaired card again after several days."],
    },
  },
  {
    slug: "slow-recall-repair",
    aliases: ["Slow Recall Repair"],
    kind: "repair",
    title: "Slow Recall Repair",
    description: "Repair a batch of words that are correct but take too long to retrieve.",
    evidence: "Revised cues and a retest that does not reuse the original stimulus.",
    xp: 15,
    attributeKey: "vocabulary",
    requiredForCompletion: false,
    isTemplate: true,
    sort: 150,
    details: {
      trigger: "Activates per batch when correct retrieval is unreasonably slow.",
      steps: ["Reduce ambiguity.", "Add a personal association.", "Practice with a different image.", "Retest without the original stimulus."],
    },
  },
  {
    slug: "pronunciation-repair",
    aliases: ["Pronunciation Repair"],
    kind: "repair",
    title: "Pronunciation Repair",
    description: "Repair one pronunciation pattern that reactivates a weak World 1 contrast.",
    evidence: "New word-and-phrase recordings plus a retest with different words.",
    xp: 20,
    attributeKey: "pronunciation",
    requiredForCompletion: false,
    isTemplate: true,
    sort: 160,
    details: {
      trigger: "Activates once per pronunciation pattern that falls below the minimum.",
      steps: ["Reopen the Contrast Repair Loop.", "Practice the sound in words and phrases.", "Record a new attempt.", "Repeat with different words."],
    },
  },
  {
    slug: "translation-dependency-repair",
    aliases: ["Translation Dependency Repair"],
    kind: "repair",
    title: "Translation Dependency Repair",
    description: "Repair a batch of items that require thinking in Spanish before retrieving English.",
    evidence: "Revised cues and a successful test in a different context without a Spanish prompt.",
    xp: 15,
    attributeKey: "vocabulary",
    requiredForCompletion: false,
    isTemplate: true,
    sort: 170,
    details: {
      trigger: "Activates per batch when recall depends on thinking in Spanish first.",
      steps: [
        "Replace the cue.",
        "Add an image, sound, gesture, or situation.",
        "Practice meaning to English without showing Spanish.",
        "Test again in a different context.",
      ],
    },
  },
  {
    slug: "echoes-across-expanse",
    aliases: ["Echoes Across the Expanse"],
    kind: "retention",
    title: "Echoes Across the Expanse",
    description: "Retest the core lexicon exactly seven days after the final boss without immediately preceding review.",
    evidence: "Overall and modality scores, priority-pronunciation result, critical-error log, and evidence location.",
    xp: 50,
    attributeKey: "vocabulary",
    requiredForCompletion: true,
    isTemplate: false,
    sort: 200,
    details: {
      retentionWindowDays: { min: 7, max: 7 },
      steps: [
        "Wait exactly seven days after the final boss and do not review immediately beforehand.",
        "Test 40 new items distributed across images, audio, and context.",
        "Complete ten brief productions using a sample different from the boss test.",
      ],
      successCriteria: [
        "Score at least 90% overall.",
        "No modality scores below 80%.",
        "Reach at least 85% pronunciation on priority words.",
        "No critical error remains unrepaired.",
      ],
    },
  },
]

const commonResultFields = [
  { name: "overallScore", label: "Overall score (%)", type: "number", required: true, min: 0, max: 100 },
  { name: "categoriesBelowMinimum", label: "Categories below minimum", type: "textarea", placeholder: "Leave empty when every category passed." },
  { name: "wordsConfused", label: "Words confused", type: "textarea", placeholder: "Comma-separated words or short groups." },
  { name: "slowRecallItems", label: "Slow-recall items", type: "textarea", placeholder: "Comma-separated words or short groups." },
  { name: "pronunciationPatternsBelowMinimum", label: "Pronunciation patterns below minimum", type: "textarea", placeholder: "One pattern per line or comma-separated." },
  { name: "translationDependency", label: "Systematic translation dependency detected?", type: "boolean", required: true },
  { name: "itemBankUsed", label: "Item bank used", type: "text", required: true, placeholder: "Unique bank or attempt identifier" },
  { name: "evidenceLocation", label: "Evidence location", type: "text", required: true, placeholder: "Obsidian note, folder, or link" },
]

const repairMappings = [
  { field: "categoriesBelowMinimum", templateSlug: "ambiguous-image-repair" },
  { field: "wordsConfused", templateSlug: "ambiguous-image-repair" },
  { field: "slowRecallItems", templateSlug: "slow-recall-repair" },
  { field: "pronunciationPatternsBelowMinimum", templateSlug: "pronunciation-repair", splitItems: true },
  { field: "translationDependency", templateSlug: "translation-dependency-repair" },
]

const bosses = [
  {
    kind: "mini",
    name: "The Card Golem",
    aliases: ["The Card Golem", "Card Golem"],
    title: "Stratified Core-Lexicon Trial",
    evaluates: "Independent retrieval from new images, native audio, and situational context after the first district.",
    howToDefeat: "Pass the 60-item stratified test with every modality and priority-pronunciation threshold satisfied.",
    xp: 150,
    details: {
      entryRequirements: [
        "The first district is validated.",
        "New words have at least seven days of exposure.",
        "No critical leeches are pending.",
      ],
      test: [
        "60 random, stratified items.",
        "30 new images → say the English word.",
        "15 audio items → select or demonstrate the meaning.",
        "15 visual or situational contexts.",
        "Do not use the normal Anki interface or show Spanish.",
        "Do not reuse only the studied images.",
      ],
      victory: [
        "At least 90% overall.",
        "No modality below 80%.",
        "At least 85% pronunciation on priority words.",
        "Retrieval is reasonably fluent; record time, but do not treat three seconds as an absolute barrier for every word.",
      ],
      failure: [
        "Record weak categories and confused or slow words.",
        "Activate the corresponding repair missions.",
        "Use a different item bank on the next attempt.",
      ],
      entryQuestSlugs: [{ slug: "forge-first-155", title: "Forge the First 155" }],
      blockingRepairPrefixes: [
        "ambiguous-image-repair-instance-",
        "slow-recall-repair-instance-",
        "pronunciation-repair-instance-",
        "translation-dependency-repair-instance-",
      ],
      resultFields: [
        ...commonResultFields.slice(0, 1),
        { name: "imageScore", label: "New-image score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "audioScore", label: "Audio score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "contextScore", label: "Visual/context score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "priorityPronunciationScore", label: "Priority-pronunciation score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "exposureDays", label: "Minimum exposure for new words (days)", type: "number", required: true, min: 0 },
        { name: "criticalLeeches", label: "Critical leeches still pending", type: "number", required: true, min: 0 },
        ...commonResultFields.slice(1),
      ],
      passRules: [
        { field: "overallScore", label: "overall score ≥ 90%", operator: "gte", value: 90 },
        { field: "imageScore", label: "new-image score ≥ 80%", operator: "gte", value: 80 },
        { field: "audioScore", label: "audio score ≥ 80%", operator: "gte", value: 80 },
        { field: "contextScore", label: "context score ≥ 80%", operator: "gte", value: 80 },
        { field: "priorityPronunciationScore", label: "priority pronunciation ≥ 85%", operator: "gte", value: 85 },
        { field: "exposureDays", label: "at least seven exposure days", operator: "gte", value: 7 },
        { field: "criticalLeeches", label: "no critical leeches", operator: "lte", value: 0 },
        { field: "categoriesBelowMinimum", label: "no category below minimum", operator: "empty" },
        { field: "translationDependency", label: "no systematic translation dependency", operator: "eq", value: false },
      ],
      repairMappings,
    },
  },
  {
    kind: "final",
    name: "Lexicon, the Word Hoarder",
    aliases: ["Lexicon, the Word Hoarder", "Lexicon Word Hoarder"],
    title: "Four-Chamber Lexicon Trial",
    evaluates: "Independent lexical retrieval across new images, multiple voices, contextual meaning, and personal spoken production.",
    howToDefeat: "Pass every phase threshold; a strong average cannot compensate for a failed phase or category.",
    xp: 300,
    details: {
      phases: [
        {
          title: "Phase 1 — Image Vault",
          items: [
            "Name 80 concepts in English from new images.",
            "Use a stratified sample of categories and word types.",
            "Pass with at least 90% and no category below 80%.",
          ],
        },
        {
          title: "Phase 2 — Hall of Voices",
          items: ["Retrieve 40 words from audio.", "Use at least two voices and no prior text.", "Pass with at least 90%."],
        },
        {
          title: "Phase 3 — Chamber of Meaning",
          items: [
            "Use 30 scenes or brief phrases, including concepts that are hard to show with one image.",
            "Choose, complete, or produce the appropriate word.",
            "Pass with at least 85% and no word type below 80%.",
          ],
        },
        {
          title: "Phase 4 — The Spoken Inventory",
          items: [
            "Give ten brief personal descriptions using at least 30 target words.",
            "Do not read a complete script; correct and repeat major errors.",
            "Pass with at least 85% appropriate use, acceptable priority-pattern pronunciation, and no systematic translation dependency.",
          ],
        },
      ],
      failure: [
        "Record categories below minimum, confused words, slow items, and pronunciation patterns.",
        "Activate the corresponding repair missions before another attempt.",
        "Use a different item bank on the next attempt.",
      ],
      notes: ["The boss can be marked defeated only when all four phases meet their thresholds."],
      resultFields: [
        ...commonResultFields.slice(0, 1),
        { name: "imageVaultScore", label: "Image Vault score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "lowestCategoryScore", label: "Lowest Image Vault category (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "hallOfVoicesScore", label: "Hall of Voices score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "chamberOfMeaningScore", label: "Chamber of Meaning score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "lowestWordTypeScore", label: "Lowest Chamber word-type score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "spokenInventoryScore", label: "Spoken Inventory appropriate-use score (%)", type: "number", required: true, min: 0, max: 100 },
        { name: "priorityPronunciationPassed", label: "Priority-pattern pronunciation acceptable?", type: "boolean", required: true },
        ...commonResultFields.slice(1),
      ],
      passRules: [
        { field: "imageVaultScore", label: "Image Vault ≥ 90%", operator: "gte", value: 90 },
        { field: "lowestCategoryScore", label: "every Image Vault category ≥ 80%", operator: "gte", value: 80 },
        { field: "hallOfVoicesScore", label: "Hall of Voices ≥ 90%", operator: "gte", value: 90 },
        { field: "chamberOfMeaningScore", label: "Chamber of Meaning ≥ 85%", operator: "gte", value: 85 },
        { field: "lowestWordTypeScore", label: "every Chamber word type ≥ 80%", operator: "gte", value: 80 },
        { field: "spokenInventoryScore", label: "Spoken Inventory ≥ 85%", operator: "gte", value: 85 },
        { field: "priorityPronunciationPassed", label: "acceptable priority-pattern pronunciation", operator: "eq", value: true },
        { field: "translationDependency", label: "no systematic translation dependency", operator: "eq", value: false },
        { field: "categoriesBelowMinimum", label: "no category below minimum", operator: "empty" },
      ],
      repairMappings,
    },
  },
]

async function upsertQuest(worldId, quest) {
  const candidates = [...new Set([quest.title, ...quest.aliases])]
  const existing = await client.query(
    `select id from quests
      where "worldId" = $1 and (slug = $2 or title = any($3::text[]))
      order by case when slug = $2 then 0 else 1 end, id
      limit 1`,
    [worldId, quest.slug, candidates],
  )

  const values = [
    quest.slug,
    quest.kind,
    quest.title,
    quest.description,
    quest.evidence,
    quest.xp,
    quest.attributeKey,
    quest.details,
    quest.requiredForCompletion,
    quest.isTemplate,
    quest.sort,
  ]

  if (existing.rows[0]) {
    await client.query(
      `update quests set
        slug = $1, kind = $2, title = $3, description = $4, evidence = $5,
        xp = $6, "attributeKey" = $7, details = $8,
        "requiredForCompletion" = $9, "isTemplate" = $10, sort = $11
       where id = $12`,
      [...values, existing.rows[0].id],
    )
    return existing.rows[0].id
  }

  const inserted = await client.query(
    `insert into quests
      ("worldId", slug, kind, title, description, evidence, xp, "attributeKey", details,
       "requiredForCompletion", "isTemplate", sort)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
     returning id`,
    [worldId, ...values],
  )
  return inserted.rows[0].id
}

async function upsertBoss(worldId, boss) {
  const candidates = [...new Set([boss.name, ...boss.aliases])]
  const existing = await client.query(
    `select id from bosses
      where "worldId" = $1 and (name = any($2::text[]) or kind = $3)
      order by case when name = any($2::text[]) then 0 else 1 end, id
      limit 1`,
    [worldId, candidates, boss.kind],
  )

  if (existing.rows[0]) {
    await client.query(
      `update bosses set kind = $1, name = $2, title = $3, evaluates = $4,
        "howToDefeat" = $5, xp = $6, details = $7 where id = $8`,
      [boss.kind, boss.name, boss.title, boss.evaluates, boss.howToDefeat, boss.xp, boss.details, existing.rows[0].id],
    )
    return existing.rows[0].id
  }

  const inserted = await client.query(
    `insert into bosses ("worldId", kind, name, title, evaluates, "howToDefeat", xp, details)
     values ($1, $2, $3, $4, $5, $6, $7, $8) returning id`,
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

    const worldResult = await client.query(`select id from worlds where num = 2 limit 1`)
    if (!worldResult.rows[0]) throw new Error("World 2 does not exist")
    const worldId = worldResult.rows[0].id

    await client.query(
      `update worlds set
        title = $1, tagline = $2, cefr = $3, story = $4, objective = $5,
        skills = $6, "targetVariety" = $7, "varietyNote" = $8, rewards = $9,
        protocol = $10, "protocolNote" = $11, pitfalls = $12, resources = $13
       where id = $14`,
      [
        "The 625 Word Expanse",
        "Build your core vocabulary with images, sound and context",
        "A1",
        "Across the Expanse stand 625 high-value concepts that will support the rest of the campaign. Some are already familiar; others still need to be forged. Bind each new word to a clear image, native audio and meaningful context. Avoid Spanish prompts during recall, but never force an ambiguous picture when a scene or short example would communicate the meaning better.",
        "Retrieve and understand a personalized core lexicon of up to 625 high-value words from varied images, native audio and simple contextual cues; pronounce priority words clearly; achieve at least 90% on independent lexical tests with no tested category below 80%; and retain the skill in a delayed test seven days later.",
        ["vocabulary", "listening", "pronunciation"],
        "",
        "The number 625 is the target inventory. Already-mastered words may be validated without creating unnecessary cards.",
        "Unlock World 3.\nUnlock Grammar and Sentence Mining decks.\nUnlock selected A2 content only when its prerequisites are satisfied.\nGrant Mastery: Core Lexicon I.\nKeep the Golden Ear Protocol active for new vocabulary.",
        ["Keep the Golden Ear Protocol active for every new vocabulary item."],
        "Use verified native audio and meaning-first visual or contextual cues; pronunciation weaknesses discovered later generate repair missions.",
        "Do not create unnecessary cards for mastered words, use Spanish as a front-side recall cue, accept ambiguous images, let averages hide weak categories, or count Platzi completion alone as proof of mastery.",
        "Anki for spaced retrieval; Forvo for reference audio and voice variety; Cambridge Dictionary for IPA, meaning, pronunciation, and examples; ELSA and a recorder for production feedback; Obsidian for errors, contexts, evidence, and repairs; relevant Platzi instruction; optional YouGlish transfer; visual sources and personal photos.",
        worldId,
      ],
    )

    const questIds = []
    for (const quest of quests) questIds.push(await upsertQuest(worldId, quest))
    const bossIds = []
    for (const boss of bosses) bossIds.push(await upsertBoss(worldId, boss))

    await client.query("commit")
    console.log(`Updated World 2 with ${questIds.length} quest definitions and ${bossIds.length} bosses.`)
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
