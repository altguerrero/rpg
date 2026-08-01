# Adaptive Training Engine

## 1. Audit of the previous implementation

The previous Training Routines section was a fixed checklist backed by two tables:

- `routines`: 20 global activities split into daily, weekly and monthly cadences.
- `routine_completions`: one checkbox-style completion with an XP amount and date.

The live Neon data contained nine daily routines worth 150 minutes and 105 XP, seven weekly routines worth 175 minutes and 180 XP, and four monthly routines worth 165 minutes and 160 XP. There were no routine completions at migration time.

The UI classified routine names heuristically and allocated minutes from a single time input. It did not know the current world, mastery, energy, speaking/device/environment constraints, repair state, measured outcomes, fatigue, transfer need or Boss Readiness. `toggleRoutine` immediately awarded general XP and an attribute point, so a checkbox represented practice, evidence and progress at the same time.

Specific incorrect behaviors removed:

- Daily, weekly and monthly universal checklists.
- Monthly `Boss Fight Attempt` scheduling.
- Fixed weekly pronunciation evaluation.
- Separate `Vault Review`, `Progress Review` and `Plan Next Week` bureaucracy.
- Unlimited checkbox XP with no measured outcome or diminishing returns.
- The implication that routine completion demonstrates mastery.

## 2. Technical plan used

1. Build a pure deterministic domain engine and test it independently from React and PostgreSQL.
2. Define evolving routine lineages and a matrix for all eight worlds.
3. Add an additive, idempotent schema and migrate legacy data without deleting the old tables.
4. Persist generated sessions, instances, results, Training XP, external activities and adaptation reviews.
5. Replace the checklist UI with an explainable adaptive loadout and update the dashboard.
6. Verify the migration, algorithm, type safety, lint, production build and responsive/accessibility behavior.

## 3. Conceptual separation

| Entity | Source of truth | Completion meaning |
| --- | --- | --- |
| World | `worlds` | Long-term campaign target |
| Quest | `quests` | Finite challenge with required evidence |
| Routine | `routine_templates` + `routine_instances` | Recurrent practice with a measured result |
| Repair Quest | `training_profiles.activeRepairs` and repair templates | A specific failed skill must be retried |
| Transfer Quest | `quests.kind = transfer` | Verified use in a new context |
| Checkpoint | quest/boss result data | Intermediate measurement |
| Boss Fight | `bosses` | Mastery assessment; never scheduled by time |
| Evidence | `evidence_log` and result evidence references | Verifiable artifact or score |
| Mastery | `masteries` or completed campaign worlds | Demonstrated skill, not routine volume |
| Training XP | `training_xp_ledger` and `player.trainingXp` | Practice, repair and production reward |
| Campaign XP | `player.campaignXp` | Quests, achievements and bosses |

`player.xp` remains the backward-compatible total used for player level. It always equals `trainingXp + campaignXp` after migration.

## 4. Final data model

### `training_profiles`

Stores the current training controls and adaptive state for the player: world, time, energy, speaking permission, environment, device, session mode, due reviews, bottlenecks, repairs, skill fatigue, preferences and optional algorithm weights.

### `masteries`

Stores independently verified mastery keys, evidence references and validation dates. The planner also infers previous-world mastery only when the campaign completion rules have been satisfied.

### `routine_templates`

Stores lineage, lifecycle state, category, world range and weights, useful duration range, frequency range, cognitive load, speaking/device/environment/energy compatibility, prerequisites, substitutions, mutations, completion criterion, evidence type, mastery links and XP controls.

### `training_sessions`

Stores a dated context snapshot, algorithm version, time budget and planned minutes. A context snapshot makes every recommendation auditable later.

### `routine_instances`

Stores the selected template, category, phase, duration, priority, reasons, potential XP, status, lightweight result, moved time and external substitution.

### `training_xp_ledger`

Stores one idempotent XP award per routine instance. It prevents duplicate awards and supports a daily cap.

### `external_activities`

Stores real meetings, conversations, presentations, courses, reading and professional writing. An activity substitutes a planned block only when skill, useful duration, outcome and required evidence are equivalent.

### `adaptation_reviews`

Stores accepted weekly and four-week calibration decisions, including bottlenecks, repairs, recent load, readiness and proposed focus.

## 5. Routine matrix by world

| World | Core focus | Maintenance | Transfer / output | Explicit exclusions |
| --- | --- | --- | --- | --- |
| 1 — Sound Foundation | Pronunciation Foundation, Listening Discrimination | None until mastery exists | Controlled Speaking or Silent Sound Mapping | General sentence mining, long writing, debate, long immersion |
| 2 — Core Lexicon I | Core Lexicon Retrieval, Graded Listening | Word Pronunciation | Image and Voice Transfer | Long production and general immersion |
| 3 — Living Patterns I | Living Patterns | Vocabulary Maintenance | Guided Questions, Guided Writing, selective mining after comprehension | Daily compulsory mining |
| 4 — Comprehensible Immersion I | Comprehensible Immersion, World-linked Reading | Vocabulary and Pattern Maintenance | Input-to-Retelling | Passive listening as deliberate practice |
| 5 — Independent Production I | Interactive Conversation, Production Writing | Listening Fuel, Connected Speech | Real-world Role-play | Undirected “speak for 25 minutes” |
| 6 — Adaptive Fluency I | Adaptive Fluency, Natural-speed Listening | Prosody | Pragmatic Transfer | Repetitive single-accent practice |
| 7 — Precision and Register I | Professional Delivery, Source Synthesis | Cross-accent Listening, prior patterns | Audience and Register Transfer | Calendar-based boss attempts |
| 8 — Sustainable Mastery I | Goal-directed Practice | Writing, speaking and genre maintenance selected by deterioration | Real project transfer | A fixed permanent loadout |

Seven targeted repair templates—pronunciation, listening, speaking, reading, writing, grammar and vocabulary—remain dormant until a measured failure or active repair triggers them.

## 6. Evolutionary lineages

- Pronunciation: `Pronunciation Foundation → Word Pronunciation → Connected Speech → Prosody Training → Professional Delivery / Speaking Maintenance`.
- Listening: `Listening Discrimination → Graded Listening → Comprehensible Immersion → Natural-speed Listening → Cross-accent Listening → Maintenance by Genre`.
- Speaking: `Controlled Speaking → Guided Questions → Retelling → Interactive Conversation → Adaptive Fluency → Professional Delivery → Speaking Maintenance`.
- Writing: `Guided Writing → Production Writing → Source Synthesis → Writing Maintenance Portfolio`.
- Vocabulary: `Core Lexicon Retrieval → Vocabulary Maintenance`.
- Grammar: `Living Patterns → Pattern Maintenance`.

Each variant has a shared `lineageId`; the interface presents the current variant rather than unrelated routine copies.

## 7. Deterministic algorithm

The engine is in `lib/adaptive-training-engine.ts`. The configurable score is:

```text
priority =
  world relevance
  + bottleneck severity
  + repair urgency
  + maintenance urgency
  + transfer need
  + boss preparation value
  + user preference
  - recent repetition
  - skill fatigue
  - tool fatigue
  - incompatibility penalty
```

Selection order:

1. Filter locked, retired, dormant and incompatible templates.
2. Select urgent maintenance when it exists.
3. Select the strongest current-world block.
4. Add an active repair when required.
5. Add transfer or observable output.
6. Fill remaining useful capacity with high-scoring distinct lineages/tools.
7. Reserve at most 5% for the quick debrief.
8. Allocate durations inside each template’s useful range.
9. Cap excessive Anki queues and reduce high-load blocks under low energy.
10. Reorder or remove work to prevent more than two high-load blocks in sequence.
11. Split 120-minute sessions into phases and 180–240-minute budgets into morning, afternoon and closing phases.
12. Leave time unused when no high-value compatible work remains.

Hard constraints are enforced before scoring, so an incompatible speaking or device task cannot win through a high priority score.

## 8. Boss Readiness

Readiness is a weighted, explainable score based on:

- Required quests: 25%.
- Recent measured results: 20%.
- Critical repairs resolved: 18%.
- Transfer evidence: 13%.
- Retention: 8%.
- Skill coverage: 8%.
- Fatigue health: 4%.
- Evidence coverage: 4%.

`ready` requires both a score of at least 80 and no blockers. A high score with missing quests, critical repairs or evidence does not schedule a boss; it produces recommended actions.

## 9. Training XP rules

- Daily cap: 60 XP.
- Template cap: normally 20–25 XP; administration is capped at 3 XP.
- Duration uses square-root diminishing returns around the ideal duration.
- Repetition factors: 100%, 75%, 50%, then 25%.
- Partial results receive 50%.
- “Too easy” receives 65%; “too hard” receives 80% without punishing energy selection.
- Feedback plus a recorded primary error can increase the value of a completed retry.
- Skipped blocks award zero.
- A unique ledger row prevents replaying an action for duplicate XP.
- Training XP is ignored by world-unlock logic.

## 10. Example 60-minute loadouts

These examples are generated by the real engine with medium energy, quiet desktop conditions and 55% Boss Readiness. Administration uses exactly 3 minutes (5%).

| World | Generated blocks |
| --- | --- |
| 1 | Pronunciation Foundation 25m; Listening Discrimination 20m; Controlled Speaking 10m; Debrief 3m |
| 2 | Word Pronunciation 5m; Core Lexicon Retrieval 20m; Graded Listening 20m; Image/Voice Transfer 5m; Controlled Speaking 5m; Debrief 3m |
| 3 | Vocabulary Maintenance 5m; Living Patterns 25m; Guided Questions 10m; Guided Writing 10m; Image/Voice Transfer 5m; Debrief 3m |
| 4 | Vocabulary Maintenance 5m; Comprehensible Immersion 20m; World-linked Reading 20m; Retelling 5m; Guided Writing 5m; Debrief 3m |
| 5 | Listening Fuel 5m; Connected Speech 5m; Interactive Conversation 20m; Production Writing 15m; Role-play 10m; Debrief 3m |
| 6 | Prosody 5m; Adaptive Fluency 15m; Natural-speed Listening 15m; Production Writing 10m; Pragmatic Transfer 10m; Debrief 3m |
| 7 | Cross-accent Listening 10m; Pattern Maintenance 5m; Source Synthesis 15m; Professional Delivery 15m; Register Transfer 10m; Debrief 3m |
| 8 | Writing Maintenance 10m; Speaking Maintenance 10m; Genre Maintenance 10m; Goal-directed Practice 15m; Register Transfer 10m; Debrief 3m |

The total is 58 rather than 60 minutes because the engine does not inflate low-value administration to fill the budget.

## 11. Migration

Run:

```bash
npm run migrate:adaptive-training
npm run verify:adaptive-training
```

The migration is transactional and idempotent. It:

- Adds `trainingXp` and `campaignXp` while retaining `player.xp`.
- Creates the seven adaptive-training tables.
- Seeds the versioned catalog.
- Connects 13 legacy routines to active or evolved templates.
- Copies the remaining seven legacy routines as `retired` templates for history only.
- Converts any legacy completion dates to historical sessions/instances.
- Creates one ledger entry per migrated completion.
- Splits existing total XP into training and campaign amounts without changing the total.
- Retains the original `routines` and `routine_completions` tables.

The verification checks template coverage, states, categories, minute ranges, orphans, duplicate XP and XP reconciliation in a `READ ONLY` transaction.

## 12. Adding a future routine

1. Add one template to `lib/training-catalog.ts` using an existing `lineageId` when it is a mutation, not a new learning mechanism.
2. Define world weights and a finite unlock/retirement range.
3. Set a measurable completion criterion; opening a tool or accumulating minutes is insufficient.
4. Declare all device, environment, energy and speaking constraints.
5. Add valid substitutes and forward mutations by template ID.
6. Choose an XP base and cap consistent with the evidence value.
7. Add or update an engine test that proves selection, exclusion, mutation and budget behavior.
8. Run the migration again to upsert the catalog, then run the verifier.

Do not build a world-specific screen or place selection weights in components. The catalog and engine are the only planning sources of truth.

## 13. Decisions and removals

- `Boss Fight Attempt` is retired; Boss Readiness replaces it.
- `Pronunciation Evaluation` is retired as a fixed weekly ritual; checkpoints and repair triggers own evaluation.
- `Vault Review`, `Progress Review` and `Plan Next Week` are retired or merged into Weekly Adaptation Review.
- `Measure Progress`, `Bottleneck Analysis` and `Adjust Training` are merged into four-week calibration.
- `Quest Log Entry` becomes a 1–3 minute debrief.
- Shadowing is optional and target-specific, never a permanent daily requirement.
- Sentence mining requires an already-understood source and is capped.
- Anki has a useful-duration ceiling and a visible overload explanation.
- Legacy checkbox mutation is disabled in the Server Action so it cannot bypass measured results.

## 14. Remaining risks and limitations

- The product remains intentionally single-owner, but adaptive-training access now resolves the player through `player.ownerUserId` from the authenticated server session instead of accepting or assuming a client player ID.
- Anki due counts and external tool results are manual inputs. No automatic integration is invented.
- Mastery evidence can be stored, but the current campaign still derives previous-world mastery from existing quest/boss completion rules until dedicated checkpoint workflows populate `masteries` directly.
- The repair skill derived from a result uses the template family; a future version can ask the player to choose among multiple affected skills.
- Algorithm weights are persisted and configurable in the model, but an advanced weight editor is intentionally not exposed in the daily UI.
- The current readiness model is deterministic and transparent; it should be recalibrated only from accumulated measured results, not from engagement minutes.
