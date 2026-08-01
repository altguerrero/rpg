'use client'

import Link from 'next/link'
import { FormEvent, useId, useState, useTransition } from 'react'
import {
  Activity,
  BatteryMedium,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Gauge,
  History,
  Menu,
  Mic,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  Wrench,
  XCircle,
} from 'lucide-react'
import {
  acceptAdaptationReview,
  adjustTrainingBlock,
  moveTrainingBlock,
  recordExternalTrainingActivity,
  recordTrainingResult,
  regenerateTrainingPlan,
  splitTrainingBlock,
  startTrainingBlock,
  substituteTrainingBlock,
} from '@/app/actions/training'
import { comparePlanImpact } from '@/lib/adaptive-training-engine'
import type {
  EnergyLevel,
  ExternalActivity,
  PlannedTrainingBlock,
  SkipReason,
  TrainingControls,
  TrainingDevice,
  TrainingEnvironment,
  TrainingOverview,
} from '@/lib/training-types'

const TIME_PRESETS = [10, 20, 30, 45, 60, 90, 120, 180, 240]
const CATEGORY_META = {
  world_focus: { label: 'Core', icon: Target },
  maintenance: { label: 'Maintenance', icon: ShieldCheck },
  repair: { label: 'Repair', icon: Wrench },
  transfer: { label: 'Transfer', icon: Sparkles },
  administration: { label: 'Admin', icon: BookOpenCheck },
  optional: { label: 'Optional', icon: Activity },
} as const
const SKIP_LABELS: Record<SkipReason, string> = {
  cannot_speak_now: 'I cannot speak right now',
  tool_unavailable: 'The tool is unavailable',
  low_energy: 'My energy changed',
  already_completed_equivalent: 'I already did an equivalent activity',
  content_not_appropriate: 'The content is not appropriate',
  not_enough_time: 'I do not have enough time',
  accessibility_constraint: 'An accessibility constraint blocks it',
  other: 'Other reason',
}

function controlsFromOverview(overview: TrainingOverview): TrainingControls {
  return {
    availableMinutes: overview.context.availableMinutes,
    energyLevel: overview.context.energyLevel,
    canSpeakOutLoud: overview.context.canSpeakOutLoud,
    environment: overview.context.environment,
    device: overview.context.device,
    sessionMode: overview.context.sessionMode ?? 'continuous',
    dueReviews: overview.context.dueReviews,
  }
}

function ResultForm({
  block,
  disabled,
  initialStatus = 'completed',
  onSubmit,
}: {
  block: PlannedTrainingBlock
  disabled: boolean
  initialStatus?: 'completed' | 'partial' | 'skipped'
  onSubmit: (input: Parameters<typeof recordTrainingResult>[1]) => void
}) {
  const [status, setStatus] = useState(initialStatus)
  const [skipReason, setSkipReason] = useState<SkipReason>('not_enough_time')
  const formId = useId()

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const rawScore = String(data.get('measuredScore') ?? '').trim()
    onSubmit({
      templateId: block.templateId,
      status,
      difficulty: String(data.get('difficulty') ?? 'appropriate') as 'too_easy' | 'appropriate' | 'too_hard',
      measuredScore: rawScore ? Number(rawScore) : undefined,
      notes: String(data.get('notes') ?? ''),
      primaryError: String(data.get('primaryError') ?? ''),
      repairRequired: data.get('repairRequired') === 'on',
      feedbackReceived: data.get('feedbackReceived') === 'on',
      retried: data.get('retried') === 'on',
      evidenceProvided: data.get('evidenceProvided') === 'on',
      skipReason: status === 'skipped' ? skipReason : undefined,
      skipDetail: status === 'skipped' ? String(data.get('skipDetail') ?? '') : undefined,
      selectedMinutes: block.selectedMinutes,
      idempotencyKey: crypto.randomUUID(),
    })
  }

  return (
    <form className="training-result-form" onSubmit={submit} aria-labelledby={`${formId}-title`}>
      <h4 id={`${formId}-title`}>Log result</h4>
      <fieldset>
        <legend>What happened?</legend>
        <div className="training-segmented-control">
          {(['completed', 'partial', 'skipped'] as const).map((value) => (
            <label key={value} data-active={status === value || undefined}>
              <input type="radio" name="status" value={value} checked={status === value} onChange={() => setStatus(value)} />
              <span>{value === 'completed' ? 'Completed' : value === 'partial' ? 'Partial' : 'Skipped'}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {status === 'skipped' ? (
        <div className="training-progressive-fields">
          <label><span>Why are you skipping?</span><select value={skipReason} onChange={(event) => setSkipReason(event.target.value as SkipReason)}>{Object.entries(SKIP_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          {skipReason === 'other' ? <label><span>Short explanation</span><input name="skipDetail" required maxLength={240} /></label> : null}
          <p className="training-form-note">No XP and no automatic penalty. The reason will inform future recommendations.</p>
        </div>
      ) : (
        <div className="training-progressive-fields">
          <div className="training-result-grid">
            <label><span>Difficulty</span><select name="difficulty" defaultValue="appropriate"><option value="too_easy">Too easy</option><option value="appropriate">Appropriate</option><option value="too_hard">Too hard</option></select></label>
            <label><span>Measured score <small>(optional)</small></span><input name="measuredScore" type="number" min={0} max={100} placeholder="0–100" /></label>
          </div>
          <label><span>Main error <small>(optional)</small></span><input name="primaryError" maxLength={300} placeholder="One precise failure or blockage" /></label>
          <div className="training-check-grid">
            <label><input name="evidenceProvided" type="checkbox" /><span>Evidence attached or recorded</span></label>
            <label><input name="feedbackReceived" type="checkbox" /><span>I received useful feedback</span></label>
            <label><input name="retried" type="checkbox" /><span>I corrected and retried</span></label>
            <label><input name="repairRequired" type="checkbox" /><span>Create a targeted repair</span></label>
          </div>
          <label><span>Result note <small>(optional)</small></span><textarea name="notes" rows={2} maxLength={1000} placeholder="What changed or what did you produce?" /></label>
        </div>
      )}
      <button className="training-primary-button" type="submit" disabled={disabled}>
        <CheckCircle2 aria-hidden="true" /> Save result
      </button>
    </form>
  )
}

function BlockCard({
  block,
  expanded,
  pending,
  onExpand,
  onStart,
  onResult,
  onSplit,
  onAdjust,
  onMove,
  onSubstitute,
}: {
  block: PlannedTrainingBlock
  expanded: 'result' | 'skip' | null
  pending: boolean
  onExpand: (mode: 'result' | 'skip' | null) => void
  onStart: () => void
  onResult: (input: Parameters<typeof recordTrainingResult>[1]) => void
  onSplit: (mode: 'minimum_later' | 'morning_evening') => void
  onAdjust: () => void
  onMove: () => void
  onSubstitute: (templateId: string) => void
}) {
  const meta = CATEGORY_META[block.category]
  const Icon = meta.icon
  return (
    <article className="adaptive-block-card" data-category={block.category} data-status={block.status}>
      <div className="adaptive-block-identity">
        <span className="adaptive-category-mark"><Icon aria-hidden="true" /> {meta.label}</span>
        <span>{block.skill} · {block.cognitiveLoad} load</span>
      </div>
      <div className="adaptive-block-heading">
        <div><h3>{block.name}</h3><p>{block.description}</p></div>
        <div className="adaptive-block-metrics"><strong>{block.selectedMinutes} min</strong><span>+{block.potentialXp} potential XP</span></div>
      </div>
      <dl className="adaptive-block-explanation">
        <div><dt>Purpose</dt><dd>{block.selectionReasons[0] ?? block.description}</dd></div>
        <div><dt>Done when</dt><dd>{block.completionCriterion}</dd></div>
        <div><dt>Flexibility</dt><dd>{block.flexibility}</dd></div>
      </dl>
      {block.splitParts?.length ? <ol className="training-split-parts" aria-label="Split sessions">{block.splitParts.map((part) => <li key={part.id}><span>{part.label}</span><strong>{part.minutes} min</strong><small>{part.status}</small></li>)}</ol> : null}
      {block.result ? (
        <div className="training-result-summary" role="status">
          <strong>{block.status === 'skipped' ? 'Skipped — no penalty' : `${block.status} · +${block.result.xpAwarded} XP awarded`}</strong>
          {block.result.xpBreakdown ? <span>Core {block.result.xpBreakdown.completedCore} + evidence {block.result.xpBreakdown.evidenceBonus} + retry {block.result.xpBreakdown.feedbackRetryBonus} {block.result.xpBreakdown.capAdjustment < 0 ? `− cap ${Math.abs(block.result.xpBreakdown.capAdjustment)}` : ''}</span> : null}
        </div>
      ) : null}
      <div className="adaptive-block-actions">
        {block.status === 'planned' ? <button className="training-primary-button" type="button" onClick={onStart} disabled={pending}><Play aria-hidden="true" /> Start</button> : null}
        {['planned', 'in_progress'].includes(block.status) ? <button className="training-secondary-button" type="button" onClick={() => onExpand(expanded === 'result' ? null : 'result')} disabled={pending}>Log result</button> : null}
        {block.status === 'planned' ? <button className="training-text-button" type="button" onClick={() => onExpand(expanded === 'skip' ? null : 'skip')} disabled={pending}>Skip</button> : null}
        {block.status === 'planned' ? (
          <details className="training-action-menu">
            <summary aria-label={`More actions for ${block.name}`}><Menu aria-hidden="true" /><span>More</span></summary>
            <div>
              {block.selectedMinutes >= 30 ? <><button type="button" onClick={() => onSplit('minimum_later')}>Minimum now, finish later</button><button type="button" onClick={() => onSplit('morning_evening')}>Morning and evening</button></> : null}
              <button type="button" onClick={onAdjust}>Reduce by 5 min</button>
              <button type="button" onClick={onMove}>Finish in one hour</button>
              {block.alternatives.map((alternative) => <button key={alternative} type="button" onClick={() => onSubstitute(alternative)}>Use {alternative.replaceAll('-', ' ')}</button>)}
            </div>
          </details>
        ) : null}
      </div>
      {expanded ? <ResultForm key={expanded} block={block} disabled={pending} initialStatus={expanded === 'skip' ? 'skipped' : 'completed'} onSubmit={onResult} /> : null}
    </article>
  )
}

export function AdaptiveTrainingPlanner({ initialOverview }: { initialOverview: TrainingOverview }) {
  const [overview, setOverview] = useState(initialOverview)
  const [controls, setControls] = useState(() => controlsFromOverview(initialOverview))
  const [draft, setDraft] = useState(() => controlsFromOverview(initialOverview))
  const [conditionsOpen, setConditionsOpen] = useState(false)
  const [expandedBlock, setExpandedBlock] = useState<{ id: string; mode: 'result' | 'skip' } | null>(null)
  const [externalOpen, setExternalOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()
  const impact = comparePlanImpact(overview.loadout.blocks, controls, draft)
  const nextBlock = overview.loadout.blocks.find((block) => block.status === 'in_progress') ?? overview.loadout.blocks.find((block) => block.status === 'planned')

  function run(task: () => Promise<TrainingOverview>, successMessage: string) {
    startTransition(async () => {
      try {
        setError('')
        setMessage('')
        const next = await task()
        setOverview(next)
        const nextControls = controlsFromOverview(next)
        setControls(nextControls)
        setDraft(nextControls)
        setExpandedBlock(null)
        setMessage(successMessage)
      } catch (caught) {
        const offline = typeof navigator !== 'undefined' && !navigator.onLine
        setError(offline ? 'You appear to be offline. Your form is still here; reconnect and try again.' : caught instanceof Error ? caught.message : 'The update was not saved. Your current plan is unchanged; try again.')
      }
    })
  }

  function submitExternal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const rawScore = String(data.get('measuredScore') ?? '').trim()
    const activity: ExternalActivity = {
      kind: String(data.get('kind')) as ExternalActivity['kind'],
      skill: String(data.get('skill')),
      minutes: Number(data.get('minutes')),
      purpose: String(data.get('purpose')),
      interaction: String(data.get('interaction')),
      outcome: String(data.get('outcome')),
      evidenceProvided: data.get('evidenceProvided') === 'on',
      evidenceDescription: String(data.get('evidenceDescription') ?? ''),
      measuredScore: rawScore ? Number(rawScore) : undefined,
    }
    run(() => recordExternalTrainingActivity(controls, activity), 'External activity evaluated and recorded with its equivalence decision.')
  }

  const learningLabel = `${overview.loadout.learningBlockCount} learning block${overview.loadout.learningBlockCount === 1 ? '' : 's'}`
  const adminLabel = `${overview.loadout.administrationBlockCount} short debrief${overview.loadout.administrationBlockCount === 1 ? '' : 's'}`

  return (
    <div className="adaptive-training-shell" data-pending={isPending || undefined}>
      <a className="training-skip-link" href="#training-plan">Skip to today’s plan</a>

      <section className="training-command-card game-card" aria-labelledby="training-today-title">
        <div className="training-command-context">
          <p className="game-section-kicker">World {overview.world.num} · {overview.world.masteryLabel}</p>
          <h2 id="training-today-title">Today’s recommendation</h2>
          <p>{overview.context.currentBottlenecks[0]?.reason ?? 'No critical bottleneck is blocking today’s useful work.'}</p>
        </div>
        <div className="training-time-story" aria-label="Time recommendation">
          <div><span>Available maximum</span><strong>{overview.loadout.availableMinutes} min</strong></div>
          <div><span>Recommended today</span><strong>{overview.loadout.plannedMinutes} min</strong></div>
          <div><span>Intentionally free</span><strong>{overview.loadout.unusedMinutes} min</strong></div>
          <p>{overview.loadout.unusedReason}</p>
          {overview.loadout.optionalExpansionMinutes ? <small>Optional expansion: up to {overview.loadout.optionalExpansionMinutes} min if you want more.</small> : null}
        </div>
        <div className="training-command-summary">
          <span>{learningLabel} + {adminLabel}</span>
          <span><Gauge aria-hidden="true" /> Readiness {overview.bossReadiness.score}% · {overview.bossReadiness.status.replace('_', ' ')}</span>
        </div>
        <div className="training-command-actions">
          <button className="training-primary-button" type="button" disabled={!nextBlock || isPending} onClick={() => nextBlock && run(() => startTrainingBlock(controls, nextBlock.templateId), `${nextBlock.name} started. Log the result when you finish.`)}><Play aria-hidden="true" /> {nextBlock?.status === 'in_progress' ? 'Resume recommended' : 'Start recommended'}</button>
          <button className="training-secondary-button" type="button" onClick={() => setConditionsOpen((open) => !open)}>Edit conditions</button>
          <a className="training-text-link" href="#readiness">Why this plan</a>
        </div>
      </section>

      {conditionsOpen ? (
        <section className="training-conditions game-card" aria-labelledby="conditions-title">
          <div className="adaptive-panel-title"><div><p className="game-section-kicker">Advanced controls</p><h2 id="conditions-title">Conditions for today</h2></div><button className="training-text-button" type="button" onClick={() => setConditionsOpen(false)}>Close</button></div>
          <fieldset><legend>Available time</legend><div className="adaptive-time-presets">{TIME_PRESETS.map((minutes) => <button key={minutes} type="button" data-active={draft.availableMinutes === minutes || undefined} onClick={() => setDraft((current) => ({ ...current, availableMinutes: minutes }))}>{minutes}m</button>)}</div></fieldset>
          <div className="adaptive-controls-grid">
            <label><span><BatteryMedium aria-hidden="true" /> Energy</span><select value={draft.energyLevel} onChange={(event) => setDraft((current) => ({ ...current, energyLevel: event.target.value as EnergyLevel }))}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
            <label><span>Device</span><select value={draft.device} onChange={(event) => setDraft((current) => ({ ...current, device: event.target.value as TrainingDevice }))}><option value="desktop">Desktop</option><option value="mobile">Mobile</option><option value="tablet">Tablet</option><option value="any">Any</option></select></label>
            <label><span>Environment</span><select value={draft.environment} onChange={(event) => setDraft((current) => ({ ...current, environment: event.target.value as TrainingEnvironment }))}><option value="quiet">Quiet</option><option value="shared">Shared</option><option value="commuting">Commuting</option><option value="public">Public</option></select></label>
            <label><span>Review estimate</span><input type="number" min={0} max={999} value={draft.dueReviews ?? 0} onChange={(event) => setDraft((current) => ({ ...current, dueReviews: Number(event.target.value) }))} /></label>
          </div>
          <button className="training-toggle-button" type="button" data-active={!draft.canSpeakOutLoud || undefined} onClick={() => setDraft((current) => ({ ...current, canSpeakOutLoud: !current.canSpeakOutLoud }))}><Mic aria-hidden="true" /> {draft.canSpeakOutLoud ? 'Voice is available' : 'Cannot speak now'}</button>
          {impact.changed ? <div className="training-impact" role="status"><CircleAlert aria-hidden="true" /><div><strong>Plan impact</strong><p>{impact.explanation} Started/completed blocks are preserved.</p></div></div> : null}
          <div className="training-condition-actions">
            <button type="button" className="training-secondary-button" onClick={() => { setDraft(controls); setConditionsOpen(false); }}>Keep current</button>
            <button type="button" className="training-secondary-button" disabled={!impact.changed || isPending} onClick={() => run(() => regenerateTrainingPlan(draft, 'affected'), 'Affected planned blocks regenerated; started and completed work was preserved.')}><RefreshCw aria-hidden="true" /> Regenerate affected</button>
            <button type="button" className="training-text-button" disabled={isPending} onClick={() => run(() => regenerateTrainingPlan(draft, 'whole'), 'Unstarted plan regenerated from the new conditions.')}><RefreshCw aria-hidden="true" /> Regenerate whole plan</button>
          </div>
        </section>
      ) : null}

      <main id="training-plan" className="training-production-grid" tabIndex={-1}>
        <section className="adaptive-plan-panel" aria-labelledby="plan-title">
          <div className="adaptive-panel-title"><div><p className="game-section-kicker">Plan first</p><h2 id="plan-title">Today’s plan</h2></div><span>{overview.loadout.plannedMinutes}/{overview.loadout.availableMinutes} min</span></div>
          {overview.loadout.blocks.length === 0 ? <div className="adaptive-empty-state" role="status"><XCircle aria-hidden="true" /><h3>No compatible block right now</h3><p>{overview.loadout.explanation}</p><button className="training-secondary-button" type="button" onClick={() => setConditionsOpen(true)}>Change a condition</button></div> : <div className="adaptive-block-list">{overview.loadout.blocks.map((block) => <BlockCard key={block.id} block={block} pending={isPending} expanded={expandedBlock?.id === block.id ? expandedBlock.mode : null} onExpand={(mode) => setExpandedBlock(mode ? { id: block.id, mode } : null)} onStart={() => run(() => startTrainingBlock(controls, block.templateId), `${block.name} started.`)} onResult={(input) => run(() => recordTrainingResult(controls, input), input.status === 'skipped' ? 'Skipped with no XP and no automatic penalty.' : 'Result saved. XP, skill load and readiness were recalculated.')} onSplit={(mode) => run(() => splitTrainingBlock(controls, block.templateId, mode), 'Block split into two sessions; total time and potential XP are unchanged.')} onAdjust={() => run(() => adjustTrainingBlock(controls, block.templateId, block.selectedMinutes - 5), 'Block shortened without changing completed work.')} onMove={() => run(async () => { await moveTrainingBlock(controls, block.templateId, new Date(Date.now() + 3600000).toISOString()); return overview }, 'Block scheduled one hour from now.')} onSubstitute={(alternative) => run(() => substituteTrainingBlock(controls, block.templateId, alternative), 'Equivalent routine substituted.')} />)}</div>}
          {overview.loadout.blocks.every((block) => ['completed', 'partial', 'skipped'].includes(block.status)) ? <div className="training-all-complete" role="status"><CheckCircle2 aria-hidden="true" /><strong>Today’s plan is resolved.</strong><p>Stop here or use the optional expansion only if it still adds value.</p></div> : null}
        </section>

        <aside className="training-side-stack">
          <section id="readiness" className="adaptive-readiness game-card" aria-labelledby="readiness-title">
            <div className="adaptive-panel-title"><div><p className="game-section-kicker">Actionable readiness</p><h2 id="readiness-title">Boss Readiness</h2></div><strong>{overview.bossReadiness.score}%</strong></div>
            <p>{overview.bossReadiness.score} out of 100. Status: {overview.bossReadiness.status.replace('_', ' ')}. A boss is never scheduled by calendar.</p>
            <div className="adaptive-readiness-track" role="progressbar" aria-label={`Boss readiness: ${overview.bossReadiness.score} out of 100`} aria-valuenow={overview.bossReadiness.score} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${overview.bossReadiness.score}%` }} /></div>
            <div className="readiness-component-list">{overview.bossReadiness.factors.map((factor) => <article key={factor.id} data-status={factor.status}><div><strong>{factor.label}</strong><span>{Math.round(factor.weight * 100)}% weight · {Math.round(factor.value * 100)}%</span></div><p>{factor.explanation}</p>{factor.action ? <Link href={factor.action.href}>{factor.action.label}</Link> : null}</article>)}</div>
            <small>Calculated {new Date(overview.bossReadiness.lastCalculatedAt).toLocaleString()} from internal campaign and recorded result data.</small>
          </section>

          <section id="reviews" className="training-reviews game-card" aria-labelledby="reviews-title"><div className="adaptive-panel-title"><div><p className="game-section-kicker">Cadence</p><h2 id="reviews-title">Reviews</h2></div><History aria-hidden="true" /></div>{overview.reviews.map((review) => <article key={review.type} data-state={review.state}><div><strong>{review.label}</strong><span>{review.state.replace('_', ' ')}</span></div><p>{review.explanation}</p><dl><div><dt>Next due</dt><dd>{new Date(review.nextDueAt).toLocaleDateString()}</dd></div><div><dt>Duration</dt><dd>{review.estimatedMinutes} min</dd></div><div><dt>XP</dt><dd>{review.xpAvailable ? 'Available once' : 'Not available'}</dd></div></dl><button type="button" className="training-secondary-button" disabled={isPending || !review.xpAvailable} onClick={() => run(() => acceptAdaptationReview(controls, review.type), `${review.label} completed; early repeats award no XP.`)}>{review.state === 'completed' ? 'Completed this cycle' : review.state === 'not_due' ? 'Not due yet' : `Open ${review.label}`}</button></article>)}</section>

          <section className="training-sources game-card" aria-labelledby="sources-title"><div className="adaptive-panel-title"><div><p className="game-section-kicker">Provenance</p><h2 id="sources-title">Data sources</h2></div><ShieldCheck aria-hidden="true" /></div>{overview.dataSources.map((source) => <article key={source.field}><strong>{source.label}</strong><span>{source.origin.replace('_', ' ')} · {source.source}</span><p>{source.disclosure}</p><small>Updated {new Date(source.updatedAt).toLocaleString()}</small></article>)}</section>
        </aside>
      </main>

      <section className="adaptive-external game-card"><button type="button" className="adaptive-external-toggle" aria-expanded={externalOpen} onClick={() => setExternalOpen((open) => !open)}><span><Activity aria-hidden="true" /><strong>Record external learning</strong><small>Meeting, class, listening, document, interview or project</small></span><ChevronDown aria-hidden="true" /></button>{externalOpen ? <form className="adaptive-external-form" onSubmit={submitExternal}><div className="training-result-grid"><label><span>Activity type</span><select name="kind" defaultValue="conversation">{['meeting', 'conversation', 'presentation', 'class', 'course', 'reading', 'listening', 'document', 'professional_writing', 'interview', 'project'].map((kind) => <option key={kind} value={kind}>{kind.replace('_', ' ')}</option>)}</select></label><label><span>Skill</span><input name="skill" required minLength={2} /></label><label><span>Duration</span><input name="minutes" type="number" min={5} max={240} required /></label></div><label><span>Purpose</span><input name="purpose" required minLength={3} maxLength={240} /></label><label><span>Interaction</span><input name="interaction" required minLength={3} maxLength={240} placeholder="Who or what did you interact with?" /></label><label><span>Observable outcome</span><input name="outcome" required minLength={5} maxLength={500} /></label><label><span>Evidence description <small>(optional)</small></span><input name="evidenceDescription" maxLength={300} /></label><label className="training-checkbox"><input name="evidenceProvided" type="checkbox" /><span>Evidence is available</span></label><button className="training-primary-button" disabled={isPending} type="submit">Evaluate and record</button></form> : null}</section>

      <div className="training-live-region" aria-live="polite" aria-atomic="true">{isPending ? <span><RefreshCw aria-hidden="true" /> Saving without discarding your current plan…</span> : message ? <span><CheckCircle2 aria-hidden="true" /> {message}</span> : null}</div>
      {error ? <div className="training-error" role="alert"><CircleAlert aria-hidden="true" /><div><strong>Could not save</strong><p>{error}</p></div><button type="button" onClick={() => setError('')}>Dismiss</button></div> : null}
    </div>
  )
}
