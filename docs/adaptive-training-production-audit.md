# Adaptive Training Engine — production audit and interaction contract

Date: 2026-08-01  
Scope: `/routines`, dashboard preview, adaptive engine, persistence, Server Actions, XP, readiness, reviews and external activities.

## Executive finding

The current engine is a credible deterministic prototype: it has a 52-template catalog, lifecycle states, bounded scheduling, potential XP, a readiness score, migration scripts and 20 unit scenarios. It is not production-ready yet because the interface begins with configuration instead of the recommendation, plan changes are applied without an explicit impact decision, skips are untyped, split sessions are labels rather than durable parts, awarded XP lacks an auditable breakdown, review dates/states and data provenance are absent, and all training data is addressed as `playerId = 1` instead of being scoped from the authenticated user.

## Prioritized issues

### P0 — integrity and authorization

1. Training entities are not owner-scoped. Authentication checks an owner email, then services/actions query `playerId = 1`; an entity lookup cannot prove that its parent belongs to the session user.
2. Result and external-activity actions accept mutable client context and template identifiers, then recalculate against a persisted plan that can also remove/recreate planned instances. Ownership, allowed state transitions and stable instance identity are not enforced together.
3. The XP ledger is unique per routine instance, but a read-before-write sequence is still vulnerable to concurrent double submission. XP needs a unique insert as the arbiter and an awarded-breakdown snapshot calculated only on the server.
4. Split blocks do not have a parent identity or durable part index. The present phase label cannot prove that time and XP are counted once.

### P1 — mental model and core flow

1. Conditions and “Regenerate plan” appear before the plan. The principal action should be **Start recommended block**; configuration and regeneration are secondary.
2. “Available time”, “recommended today”, “intentionally free”, and “optional expansion” are conflated. Free time needs a visible, specific reason and must never look like a scheduling error.
3. The summary counts all blocks together. It must state learning versus administration, for example “3 learning blocks + 1 short debrief”.
4. Changing conditions does not show impact. It must preserve the plan until the user chooses **Keep current**, **Regenerate affected**, or **Regenerate whole plan**; started/completed blocks are immutable.
5. Cards lack one-click Start and a typed Skip flow. Result logging asks every field at once rather than progressively from outcome.

### P1 — explainability and progression

1. Boss Readiness exposes a score and blockers, but not component status, weight, plain-language contribution, last calculation or actionable links.
2. Potential XP is shown before work, but awarded XP is only a number after work. It needs: completed core + evidence + feedback/retry − repetition/cap adjustment, with the total reconciled by the backend.
3. Weekly and monthly review are booleans. The UI needs last completed, next due, status, estimated duration, XP availability and pending-change state.
4. Manually entered Anki/review counts and external activities have no provenance or freshness label. The product must say “manual” or “user estimate”; it must not imply a live integration.

### P2 — states, responsive behavior and accessibility

1. Loading and a generic live message exist, but there are no distinct generating, invalidated, offline, partial-save, recovery, all-completed, overdue-review or readiness-changed states.
2. Secondary actions remain exposed in every card and the dense desktop layout has not been proven at 200% zoom.
3. Category is communicated mainly by label/color. Cards need an icon plus a border/pattern cue that survives monochrome and color-vision differences.
4. Focus restoration after dialogs/forms, associated inline errors, skip links, 44px touch targets and reduced-motion behavior need explicit coverage.

## Information architecture

1. **Page status/header** — current world, current mastery, bottleneck, readiness status, data freshness; primary Start; secondary Edit conditions, Explain, Save setup.
2. **Today’s recommendation** — available maximum, recommended duration, intentional free time and optional expansion; learning/admin count; short reason.
3. **Plan** — ordered block cards with identity, purpose, Done when, Why now and flexibility; Start/Resume and Log result remain visible; other actions live in a menu.
4. **Condition impact panel** — collapsed by default; when changed, lists affected blocks and offers Keep, Regenerate affected or Regenerate all.
5. **Readiness** — total plus component cards, blockers and contextual actions.
6. **Reviews and provenance** — weekly/monthly states, dates, XP eligibility, pending proposals; manual/synced origin and last updated.
7. **History and external evidence** — completed/skipped results and a progressive external-activity capture flow.

## Core flows

### Start and log a block

Open plan → Start recommended → status becomes in progress → Log result → choose Completed / Partial / Skipped → reveal only relevant fields → server validates owner and state → server calculates XP → result summary announces XP, skill load, repair/readiness changes and next recommendation → focus returns to the resolved card or next Start action.

### Skip without punishment

Skip → select one typed reason → optional detail only for `other` → confirm → award 0 XP and apply no negative modifier → record reason for future selection → after repeated related skips, expose “Review this routine/condition” rather than silently lowering skill or mastery.

### Change conditions

Edit conditions → local draft only → compare with current plan → show affected planned blocks → Keep current / Regenerate affected / Regenerate whole → preserve in-progress and completed instances → announce exactly what changed and why.

### Split a long block

More menu → Split → choose “minimum now + finish later” or “morning + evening” → create two durable parts under one routine instance → total minutes and potential XP remain unchanged → resolving both parts produces one result and one ledger award.

### External activity

Select activity type → duration/skill/purpose/interaction/evidence → server evaluates equivalence → show Complete / Partial / Not equivalent / Bonus with explanation → user confirms → one audited mutation and, if eligible, one server-calculated XP award.

## Wireframes before implementation

### Desktop / laptop

```text
┌ World 4 · Mastery · Bottleneck ───────── Readiness 72%, almost ready ┐
│ Today: 90m available · 65m recommended · 25m intentionally free     │
│ 3 learning blocks + 1 debrief       [Start recommended] [Edit] […]   │
└───────────────────────────────────────────────────────────────────────┘
┌ TODAY'S PLAN ───────────────────────────┐ ┌ READINESS ───────────────┐
│ 1 Core · Listening · 25m · +14 potential│ │ Quests 90% · on track    │
│ Purpose… / Done when… / Why now…        │ │ Results 68% · needs work │
│ [Start] [Log result]                 […] │ │ [Review result]          │
│ 2 Transfer …                            │ │ Repairs … [Activate]     │
│ 3 Maintenance …                         │ │ Evidence … [Add]         │
│ 4 Debrief · admin · 3m                  │ └───────────────────────────┘
└──────────────────────────────────────────┘ ┌ REVIEWS & SOURCES ───────┐
                                            │ Weekly due · 8m · XP yes │
                                            │ Reviews: manual · 10:32  │
                                            └───────────────────────────┘
```

### Mobile / narrow / 200% zoom

```text
[Skip to plan]
World 4 · Readiness: almost ready, 72%
90m available
65m recommended
25m intentionally free — recovery margin
[Start recommended]
[Edit conditions] [Why this plan]

TODAY'S PLAN
[Core icon + patterned border]
Listening · 25m · +14 potential XP
Purpose…
Done when…
[Start] [Log] […]

[Readiness components as cards]
[Reviews]
[Sources and freshness]
```

No horizontal scrolling is allowed; actions wrap or move to the secondary menu. Plan content precedes conditions. All touch targets are at least 44×44 CSS pixels.

## Microcopy contract

- “You have **90 min available**. Today’s plan recommends **65 min**.”
- “**25 min intentionally free** — extra practice would add little value at your current energy and repetition load.”
- “Optional expansion: add one 15-minute transfer block if you want more.”
- “Potential XP is an estimate. The server awards XP after evidence and repetition checks.”
- “Skipped — no XP and no automatic penalty. This reason will improve future recommendations.”
- “Reviews: **manual estimate**, updated today at 10:32. No live Anki connection.”
- “Changing these conditions affects 2 planned blocks. Nothing changes until you choose.”
- Persistence error: “Your result was not saved. The form is still here; check the connection and try again.”

## Central token contract

- Color: `--training-core`, `--training-maintenance`, `--training-repair`, `--training-transfer`, `--training-admin`, `--training-optional`, each with foreground and border variants.
- Surface: `--training-surface`, `--training-surface-raised`, `--training-border`, `--training-focus`.
- Type: critical labels ≥ 0.875rem; body ≥ 1rem; no critical information in tiny uppercase text.
- Space/radius: `--training-space-1..6`, `--training-radius-sm/md/lg`.
- Motion: `--training-motion-fast/slow`; under `prefers-reduced-motion`, durations become effectively zero and no transform-based attention effects run.
- State cannot rely on color: every state uses text plus icon and/or border/pattern.

## Verification contract

The implementation is complete only when automated tests cover the 30 named behaviors, DB verification proves catalog/migration/ledger invariants, owner-crossing and concurrent result attempts fail safely, and browser evidence covers desktop, tablet, mobile, narrow and 200% zoom with keyboard and reduced motion. Screenshots and unresolved risks belong in the final production report, not in optimistic claims.
