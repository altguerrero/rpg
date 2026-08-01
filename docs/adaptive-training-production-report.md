# Adaptive Training Engine — production implementation report

Date: 2026-08-01

## Outcome

The daily experience is now plan-first. In the first screen a player can identify the world, mastery, bottleneck, Boss Readiness, maximum available time, recommended time, intentionally free time, optional expansion, learning/admin count and the primary **Start recommended** action. Conditions are secondary and never mutate the plan until the player chooses Keep current, Regenerate affected or Regenerate whole.

The pre-implementation audit, information architecture, flows, wireframes, microcopy and token contract are in [`adaptive-training-production-audit.md`](./adaptive-training-production-audit.md).

## Delivered surface

| Area | Production behavior |
| --- | --- |
| Time model | Separates available maximum, recommended today, intentional free time and optional expansion; explains why free time is useful. |
| Summary | Counts learning blocks separately from short administration/debrief. |
| Cards | Purpose, Done when, Why now, flexibility, potential XP, Start, Log result, Skip and a secondary action menu. Category uses text, icon, color and border/pattern. |
| Skip | Eight typed reasons; `other` requires detail; server awards 0 XP and applies no automatic penalty; audit event retained. |
| Split | Only ≥30m blocks split; two durable parts remain under one routine instance; total minutes and potential XP are unchanged; one ledger identity prevents duplicate XP. |
| Result | Progressive Completed / Partial / Skipped flow; difficulty, measured score, error, feedback, retry, evidence and repair appear only when relevant. |
| Awarded XP | Server breakdown: completed core + evidence + feedback/retry − cap adjustment; partial is proportional; skip is zero; daily cap and unique idempotency key enforced. |
| Readiness | Eight weighted components with status, plain-language explanation, contextual action and last-calculated timestamp. Total progress has an accessible “N out of 100” label. |
| Sources | Manual/user-estimate/internal origins, source, last update and explicit “No live Anki connection” disclosure. |
| Reviews | `not_due`, `available`, `due`, `overdue`, `completed`, `changes_pending`; last/next timing, duration, XP availability and pending state. Server rejects early completion and repeated XP. |
| External learning | 11 activity types plus duration, skill, purpose, interaction, outcome and evidence; server returns complete/partial/not-equivalent decision with explanation. |
| Plan invalidation | Local draft conditions list affected planned blocks; started/completed blocks are preserved. No silent regeneration. |
| Recovery | Explicit empty, no-compatible, pending, offline/persistence error, result, skipped, split, all-resolved and review states; persistence error retains the form and current plan. |

## Persistence and security

- `player.ownerUserId` links game state to the Better Auth user. Training service entry points resolve `playerId` from the authenticated server session; the client never supplies it.
- Session queries scope routine instances through the owned training session. Cross-user checks return “not found” without disclosing entity existence.
- Allowed result transitions are enforced. Completed work cannot be overwritten by the generic result action.
- XP, review eligibility, equivalence and caps are recalculated on the server.
- Ledger idempotency uses unique routine-instance and request keys plus `ON CONFLICT DO NOTHING`; only the winning insert increments player totals.
- Start, regenerate, split, result and skip events are auditable in `training_audit_events`.
- Migration is additive and idempotent; legacy routines/completions and XP history remain.

## Reproducible scenarios and automated coverage

- Fixture library: [`training-scenarios.ts`](../tests/fixtures/training-scenarios.ts)
- Captured results: [`adaptive-training-scenarios.json`](./fixtures/adaptive-training-scenarios.json)
- Engine scenarios: 20
- Production requirements: 32
- Total automated tests: 52, all passing

The capture includes all requested cases: W1 240m/high/voice/no urgency; W1 20m/no voice; low energy; critical repair; maintenance; dormant; reactivated; W4 weak listening; W5 90m; W7 boss preparation; W8 writing deterioration; 180–240m split; external equivalent; manual Anki; near-ready; ready; weekly overdue; monthly unavailable; all completed; persistence error.

## Database verification

The migration reported 52 templates, 7 retired templates, 8 historical/current instances and 0 ledger entries before QA interactions. Seven reproducible SQL checks passed with zero issues:

1. duplicate training XP
2. invalid template category
3. invalid template minutes
4. invalid template state
5. missing legacy template
6. orphan instance
7. XP split mismatch

A Neon CLI query inside `BEGIN READ ONLY` independently confirmed 52 templates, 7 retired and one owner-linked player. The branch has no Neon `read_only` endpoint, so the check used the existing endpoint with PostgreSQL-enforced read-only transaction semantics.

## Accessibility and responsive evidence

- Native buttons, links, fieldsets, labels and selects; logical DOM order and skip link to the plan.
- Visible 3px focus indicator, polite atomic live region, `role=alert` recovery, labelled progressbar and text alongside every visual state.
- All measured mobile controls are ≥44 CSS px; 0 of the sampled controls failed.
- No horizontal overflow at 1440, 768, 640 or 390 CSS px.
- At 640 CSS px (the layout equivalent of a 1280px viewport at 200% zoom), the plan collapses to one 600px column with no overflow.
- `prefers-reduced-motion` removes animation/transition attention effects.
- Critical body copy is 16px; critical information is not confined to tiny uppercase labels.
- Final browser console: zero errors.

Screenshots:

- [`adaptive-training-desktop.png`](./screenshots/adaptive-training-desktop.png)
- [`adaptive-training-tablet.png`](./screenshots/adaptive-training-tablet.png)
- [`adaptive-training-mobile.png`](./screenshots/adaptive-training-mobile.png)
- [`adaptive-training-zoom-200-equivalent.png`](./screenshots/adaptive-training-zoom-200-equivalent.png)

## Usability task coverage

| Task | Evidence | Result |
| --- | --- | --- |
| Understand the plan | First viewport DOM/screenshot exposes time model, count, readiness and recommendation | Supported |
| Start recommended block | Unique primary action present on desktop/mobile | Supported |
| Log result | Progressive outcome-first form and server validation | Automated/source verified |
| Skip without punishment | Eight reasons, zero-XP/no-penalty test | Automated |
| Split long block | ≥30m guard, total-minute invariant, one XP identity | Automated |
| Interpret readiness | Component cards, weights, status, explanation and action | Browser + automated |
| Record external activity | Full structured form and equivalence tests | Automated/source verified |
| Change conditions | Browser interaction showed Plan impact; Keep current closed without mutation | Browser verified |
| Recover from persistence error | Retained form/current-plan copy and alert | Automated/source verified |

No human participants were recruited in this implementation run. Consequently, task completion time, unaided success rate, interpretation accuracy and satisfaction are not claimed. A moderated five-participant study should use the task table above and record: success without help, time, wrong turns, readiness interpretation, free-time interpretation and confidence before launch to a broader audience.

## Before/after

Before: conditions and a dominant Regenerate action preceded the plan; time concepts were conflated; Skip was an untyped result; split was only a phase label; readiness was a percentage/list; reviews were booleans; sources were undisclosed; entities used literal `playerId = 1`.

After: the recommendation and Start action lead; time has four explicit concepts; skip/split/result/readiness/XP/reviews/provenance are modeled end-to-end; changes require an explicit decision; owner and idempotency rules live on the server. The audit wireframe is the reproducible baseline because no literal pre-change screenshot was captured before implementation.

## Gates

- ESLint: pass
- TypeScript `--noEmit`: pass
- Tests: 52/52 pass
- Next.js 16.2.12 production build (Webpack): pass
- Adaptive DB verifier: 7/7 pass
- Browser QA: desktop/tablet/mobile/640 CSS px; zero overflow and zero console errors

## Remaining risks

1. Human usability metrics remain unmeasured; do not treat automated interaction as a participant study.
2. The Neon branch lacks a dedicated read-only endpoint. PostgreSQL `BEGIN READ ONLY` protected the audit, but infrastructure should add a read-only endpoint/role if operational policy requires one.
3. `pg` warns that future major versions will change the meaning of some SSL modes; change connection strings to explicit `sslmode=verify-full` before that upgrade.
4. Next.js was patched from 16.2.6 to 16.2.12, removing the direct Proxy/Server Action advisories. `npm audit` still reports PostCSS 8.4.31 and Sharp 0.34.5 bundled by Next (and rolls them up as three high-severity entries). Safe versions exist, but validating a forced Sharp 0.35 override was blocked by the environment approval limit; do not use `npm audit fix --force`, which incorrectly proposes downgrading Next to 9.3.3.
5. The browser’s full-page capture duplicates sticky navigation in very tall images; viewport behavior and DOM metrics are correct, but shorter sectional screenshots would be preferable for a polished release deck.
6. A literal “before” screenshot was unavailable; comparison is audit evidence plus after captures, not a pixel-pair.
7. Google Fonts were replaced by a local system font stack so production builds do not depend on downloading third-party CSS; typography can vary slightly by operating system.
8. The build script uses Next.js Webpack because Turbopack’s PostCSS worker attempts to bind an internal port forbidden by this sandbox. Webpack compiled the same application successfully; re-enable Turbopack only after validating it in the deployment environment.
9. The saved screenshots were captured before the final Google-to-system font fallback. Layout, content, breakpoints and interaction code are unchanged, but the exact glyph metrics in the images differ slightly from the final local-font build; a final recapture was blocked by browser policy.
