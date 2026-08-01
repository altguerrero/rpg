import { Client } from "pg"

const client = new Client({ connectionString: process.env.DATABASE_URL })

const quests = [
  {
    slug: "sound-scan",
    aliases: ["Sound Scan"],
    kind: "main",
    title: "Sound Scan",
    description: "Run a blind baseline diagnosis to discover which English contrasts actually need priority training.",
    evidence: "Baseline result, per-contrast scores, and a confusion log in Obsidian.",
    xp: 25,
    attributeKey: "listening",
    requiredForCompletion: true,
    isTemplate: false,
    sort: 10,
    details: {
      activity: "MinimalPears, Phoneme, or an equivalent tool",
      steps: [
        "Complete an initial blind test of 60–80 items.",
        "Include contrasts relevant to a Spanish speaker without assuming in advance which ones will be weakest.",
        "Do not show spelling before the response.",
        "Identify the three to five lowest-scoring contrasts.",
      ],
      successCriteria: [
        "Complete the diagnosis. This mission identifies priorities; it does not grant Mastery.",
      ],
      evidence: [
        "Screenshot of the overall result.",
        "Result broken down by contrast.",
        "List of confusions in Obsidian.",
      ],
    },
  },
  {
    slug: "decode-ipa-map",
    aliases: ["Decode the IPA Map", "Learn the IPA Map"],
    kind: "main",
    title: "Decode the IPA Map",
    description: "Learn the target variety’s general sound inventory, then study the IPA symbols for your weak contrasts in depth.",
    evidence: "Test result, annotated sound map, and corrected error list.",
    xp: 45,
    attributeKey: "pronunciation",
    requiredForCompletion: true,
    isTemplate: false,
    sort: 20,
    details: {
      activity: "Cambridge Dictionary, an IPA map, and Obsidian",
      steps: [
        "Recognize the general inventory of the target variety.",
        "Learn the symbols for the weak contrasts in depth.",
        "Connect each symbol to audio, articulatory position, and an example word.",
        "Decode 20 new words from their dictionary transcription before listening to the audio.",
      ],
      successCriteria: [
        "Score at least 80% on a symbol-to-sound test.",
        "Decode at least 16 of 20 new words reasonably.",
      ],
      evidence: [
        "Test result.",
        "Annotated map.",
        "List of corrected errors.",
      ],
    },
  },
  {
    slug: "minimal-pair-bootcamp",
    aliases: ["Minimal Pair Bootcamp"],
    kind: "main",
    title: "Minimal Pair Bootcamp",
    description: "Train the three to five priority contrasts through short, distributed, varied listening sessions.",
    evidence: "Both blind-test captures, Anki statistics, and a recurring-error log.",
    xp: 90,
    attributeKey: "listening",
    requiredForCompletion: true,
    isTemplate: false,
    sort: 30,
    details: {
      activity: "MinimalPears and Anki",
      steps: [
        "Work on the three to five priority contrasts.",
        "Complete short, distributed sessions across at least five days.",
        "Use Anki for spaced retrieval, not as storage for unstudied pairs.",
        "Alternate voices and response order.",
        "Include words that did not appear in the initial training.",
      ],
      successCriteria: [
        "Pass two consecutive blind tests with at least 90% overall accuracy.",
        "Keep every priority contrast at or above 80%.",
        "Use different material in the second test.",
      ],
      evidence: [
        "Screenshots of both tests.",
        "Anki statistics.",
        "Log of recurring errors.",
      ],
    },
  },
  {
    slug: "tame-impossible-sounds",
    aliases: ["Tame the Impossible Sounds"],
    kind: "main",
    title: "Tame the Impossible Sounds",
    description: "Calibrate production only after reaching the listening threshold for each priority contrast.",
    evidence: "Scores, before-and-after recordings, and a short note describing each adjustment.",
    xp: 100,
    attributeKey: "pronunciation",
    requiredForCompletion: true,
    isTemplate: false,
    sort: 40,
    details: {
      activity: "ELSA, a recorder, and a native reference",
      steps: [
        "Begin only after reaching the auditory threshold for the corresponding contrast.",
        "Practice the three to five priority sounds.",
        "Produce each sound initially, medially, or finally when applicable.",
        "Record a first attempt, review feedback, correct articulation, and record a second attempt with different words and phrases.",
      ],
      successCriteria: [
        "Reach at least 85% on every evaluated sound, not only on average.",
        "Show observable improvement between attempts.",
        "Produce each sound acceptably in at least three words and two phrases.",
      ],
      evidence: [
        "Score screenshots.",
        "Before-and-after recordings.",
        "A brief note describing the adjustment made.",
      ],
    },
  },
  {
    slug: "forvo-safari",
    aliases: ["Forvo Safari"],
    kind: "side",
    title: "Forvo Safari",
    description: "Investigate 12–20 words from the priority contrasts and compare an initial production with a corrected one.",
    evidence: "A folder organized by contrast with comparisons between attempts.",
    xp: 35,
    attributeKey: "pronunciation",
    requiredForCompletion: false,
    isTemplate: false,
    sort: 60,
    details: {
      activity: "Forvo and a recorder",
      steps: [
        "Select 12–20 words belonging to the priority contrasts.",
        "Listen to at least two speakers when available.",
        "Predict the sound before playing the recording.",
        "Record a first attempt and a corrected attempt.",
      ],
      evidence: [
        "Folder organized by contrast with a comparison between attempts.",
      ],
    },
  },
  {
    slug: "mouth-mechanic",
    aliases: ["The Mouth Mechanic"],
    kind: "side",
    title: "The Mouth Mechanic",
    description: "Create and apply a physical articulation instruction for only the three sounds that have a real production problem.",
    evidence: "A short note plus five recordings for each selected sound.",
    xp: 25,
    attributeKey: "pronunciation",
    requiredForCompletion: false,
    isTemplate: false,
    sort: 70,
    details: {
      steps: [
        "Choose only the three sounds with genuine articulatory problems.",
        "Watch an explanation of mouth position.",
        "Write one short physical instruction for each sound.",
        "Apply each instruction immediately in five recorded productions.",
      ],
      evidence: [
        "The note and the recordings. The note alone does not complete the mission.",
      ],
    },
  },
  {
    slug: "echo-hunt",
    aliases: ["Echo Hunt"],
    kind: "side",
    title: "Echo Hunt",
    description: "Find priority contrasts in authentic speech and observe how speed or connected speech changes them.",
    evidence: "Links and manually recorded answers.",
    xp: 30,
    attributeKey: "listening",
    requiredForCompletion: false,
    isTemplate: false,
    sort: 80,
    details: {
      activity: "YouGlish",
      steps: [
        "Find three authentic examples of each priority contrast.",
        "Identify the word before reading subtitles whenever possible.",
        "Record changes caused by speed or connected speech.",
      ],
      evidence: ["Links and manually recorded answers."],
    },
  },
  {
    slug: "contrast-repair-loop",
    aliases: ["Contrast Repair Loop"],
    kind: "repair",
    title: "Contrast Repair Loop",
    description: "A reusable repair protocol for one contrast that falls below the minimum threshold.",
    evidence: "New discrimination results, five recordings, feedback, and a different-material retest.",
    xp: 20,
    attributeKey: "listening",
    requiredForCompletion: false,
    isTemplate: true,
    sort: 100,
    details: {
      trigger: "Activates when a contrast falls below its minimum. Awards +20 XP once per contrast.",
      steps: [
        "Review 10 clear examples.",
        "Identify whether the error is perceptual, articulatory, or both.",
        "Complete 20 new discrimination items.",
        "Record five words and receive feedback.",
        "Repeat with different material.",
      ],
      notes: [
        "Repair does not unlock the world by itself; it prepares a new boss attempt.",
      ],
    },
  },
  {
    slug: "ambiguous-card-repair",
    aliases: ["Ambiguous Card Repair"],
    kind: "repair",
    title: "Ambiguous Card Repair",
    description: "Repair an Anki card whose design makes its result unreliable before allowing it to count again.",
    evidence: "The corrected card and a short note describing the ambiguity removed.",
    xp: 10,
    attributeKey: "listening",
    requiredForCompletion: false,
    isTemplate: false,
    sort: 110,
    details: {
      trigger: "Activates when a card has unclear audio, can be guessed from cues, mixes too many skills, or uses inconsistent voices or volume.",
      steps: ["Correct the card before continuing to count its results."],
      notes: ["Maximum award: +10 XP."],
    },
  },
  {
    slug: "new-voice-new-words",
    aliases: ["New Voice, New Words"],
    kind: "transfer",
    title: "New Voice, New Words",
    description: "Prove that priority contrasts transfer to unseen words, multiple voices, and production.",
    evidence: "A result capture and a recording of the 10 new words.",
    xp: 60,
    attributeKey: "listening",
    requiredForCompletion: true,
    isTemplate: false,
    sort: 50,
    details: {
      steps: [
        "Test with words not used during training.",
        "Use at least two voices, random order, and no text.",
        "Then produce 10 new words containing the priority contrasts.",
      ],
      successCriteria: [
        "Reach 90% in discrimination.",
        "Reach 85% in production of the target sounds.",
        "Keep every priority contrast at or above 80%.",
      ],
      evidence: ["Result capture and recording."],
    },
  },
  {
    slug: "cooling-forge",
    aliases: ["The Cooling Forge"],
    kind: "retention",
    title: "The Cooling Forge",
    description: "Verify retention three to seven days after the final boss without reviewing immediately beforehand.",
    evidence: "Blind-test result and five brief production recordings.",
    xp: 50,
    attributeKey: "listening",
    requiredForCompletion: true,
    isTemplate: false,
    sort: 140,
    details: {
      steps: [
        "Wait three to seven days after the final boss and do not review immediately before the test.",
        "Complete a blind test of 30 new items.",
        "Use one voice that was not used in the boss fight.",
        "Record five brief productions.",
      ],
      successCriteria: [
        "Reach 90% discrimination accuracy.",
        "Reach 85% on the priority sounds.",
        "Keep every critical contrast at or above 80%.",
      ],
    },
  },
]

const bosses = [
  {
    kind: "mini",
    name: "The Whispering Twins",
    title: "Priority Contrast Trial",
    evaluates: "Auditory discrimination of the learner’s priority contrasts.",
    howToDefeat: "Pass a controlled blind test with at least 90% overall accuracy and no priority contrast below 80%.",
    xp: 150,
    details: {
      entryRequirements: [
        "Complete Sound Scan.",
        "Master Minimal Pair Bootcamp.",
        "Have no critical repair mission pending.",
      ],
      test: [
        "60 questions.",
        "Words not used in recent sessions.",
        "At least two voices.",
        "No spelling before the response.",
        "Random order.",
      ],
      victory: [
        "At least 90% overall accuracy.",
        "At least 80% on every priority contrast.",
      ],
      failure: [
        "Generate one repair mission for every contrast below the minimum.",
        "Use a different item bank on the next attempt.",
        "The boss cannot be marked defeated without a recorded passing result.",
      ],
    },
  },
  {
    kind: "final",
    name: "Echo, Warden of Sounds",
    title: "Three-Gate Sound Trial",
    evaluates: "Transfer across unseen listening items, dictionary IPA decoding, and controlled production.",
    howToDefeat: "Pass the Ear, IPA, and Voice gates with the threshold required by each phase.",
    xp: 300,
    details: {
      phases: [
        {
          title: "Phase 1 — Ear Gate",
          items: [
            "30 unseen items.",
            "A voice different from the one used for most training.",
            "At least 90% overall accuracy.",
            "At least 80% on every priority contrast.",
          ],
        },
        {
          title: "Phase 2 — IPA Gate",
          items: [
            "Decode 15 new words from their dictionary transcription.",
            "Attempt to pronounce each word before listening to its audio.",
            "Produce at least 12 of 15 acceptably.",
          ],
        },
        {
          title: "Phase 3 — Voice Gate",
          items: [
            "Produce 20 words and 10 short phrases covering the priority sounds.",
            "Use material different from training.",
            "Reach at least 85% on every target sound.",
            "Save a corrected attempt whenever an error occurs.",
          ],
        },
      ],
      notes: [
        "A 200-word passage is not required, and one overall score must not be treated as proof that every phoneme passed.",
        "The boss cannot be marked defeated without a recorded passing result.",
      ],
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

async function updateBoss(worldId, boss) {
  const existing = await client.query(
    `select id from bosses where "worldId" = $1 and name = $2 limit 1`,
    [worldId, boss.name],
  )
  if (existing.rows[0]) {
    await client.query(
      `update bosses set kind = $1, title = $2, evaluates = $3,
        "howToDefeat" = $4, xp = $5, details = $6 where id = $7`,
      [
        boss.kind,
        boss.title,
        boss.evaluates,
        boss.howToDefeat,
        boss.xp,
        boss.details,
        existing.rows[0].id,
      ],
    )
    return
  }
  await client.query(
    `insert into bosses ("worldId", kind, name, title, evaluates, "howToDefeat", xp, details)
     values ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [worldId, boss.kind, boss.name, boss.title, boss.evaluates, boss.howToDefeat, boss.xp, boss.details],
  )
}

async function main() {
  await client.connect()
  await client.query("begin")
  await client.query(`
    alter table bosses
    add column if not exists "resultData" jsonb not null default '{}'::jsonb
  `)
  try {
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
    await client.query(`alter table bosses add column if not exists "resultRecordedAt" timestamptz`)

    const worldResult = await client.query(`select id from worlds where num = 1 limit 1`)
    if (!worldResult.rows[0]) throw new Error("World 1 does not exist")
    const worldId = worldResult.rows[0].id

    await client.query(
      `update worlds set
        title = $1, tagline = $2, cefr = $3, story = $4, objective = $5,
        skills = $6, "targetVariety" = $7, "varietyNote" = $8, rewards = $9,
        protocol = $10, "protocolNote" = $11, pitfalls = $12, resources = $13
       where id = $14`,
      [
        "The Foundry of Sounds",
        "Train your ears before your tongue",
        "A0",
        "Before collecting words, forge the sound categories that will hold them. Diagnose the English contrasts your ears currently miss, train those contrasts through listening, and then calibrate your pronunciation with feedback. You do not need to perfect every accent or memorize the entire IPA chart. You need a reliable sound map, a repair method, and evidence that your weakest contrasts survive new words, new voices, and time.",
        "Distinguish the learner’s priority English sound contrasts with at least 90% accuracy on unseen items, produce those sounds with at least 85% accuracy in controlled words and short phrases, decode the relevant dictionary IPA symbols, and retain the skill in a delayed test 3–7 days later.",
        ["pronunciation", "listening"],
        "General American English",
        "General American English is the consistent training reference for this world. Other English varieties are valid—not incorrect—and may use different sound inventories or realizations.",
        "Unlock World 2.\nUnlock the Sentence Mining routine.",
        [
          "New vocabulary must include verified native audio.",
          "New cards should use an image or context before translation.",
          "Pronunciation errors discovered later generate repair quests.",
        ],
        "The Golden Ear Protocol is a training protocol, not an automatic promise.",
        "Do not assume the weakest contrasts in advance, reveal spelling before a listening response, or let a strong average hide a contrast below threshold.",
        "MinimalPears or Phoneme for blind discrimination; Cambridge Dictionary and an IPA map for decoding; Anki for spaced retrieval; ELSA and a recorder for production feedback; Forvo and YouGlish for varied native speech.",
        worldId,
      ],
    )

    const desiredQuestIds = []
    for (const quest of quests) desiredQuestIds.push(await upsertQuest(worldId, quest))
    for (const boss of bosses) await updateBoss(worldId, boss)

    await client.query("commit")
    console.log(`Updated World 1 with ${desiredQuestIds.length} quest definitions and ${bosses.length} bosses.`)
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
