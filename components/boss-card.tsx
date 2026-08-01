'use client'

import { useOptimistic, useState, useTransition } from 'react'
import { recordBossResult, toggleBoss } from '@/app/actions/rpg'
import { cn } from '@/lib/utils'
import { Crown, FileCheck, Skull, Sword } from 'lucide-react'
import type { BossDetails, BossResultField, BossResultValue } from '@/lib/world-content'

export interface BossItem {
  id: number
  kind: string
  name: string
  title: string
  evaluates: string
  howToDefeat: string
  details: BossDetails
  xp: number
  resultOutcome: string | null
  resultNotes: string | null
  resultData: Record<string, BossResultValue>
  defeated: boolean
}

function BossList({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null
  return (
    <section className="boss-detail-block">
      <h4 className="boss-detail-heading">{title}</h4>
      <ul className="boss-detail-list">
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </section>
  )
}

export function BossCard({ boss }: { boss: BossItem }) {
  const [optimisticBoss, setOptimistic] = useOptimistic(
    boss,
    (state) => ({ ...state, defeated: !state.defeated }),
  )
  const [isPending, startPending] = useTransition()
  const [result, setResult] = useState({
    outcome: boss.resultOutcome,
    notes: boss.resultNotes,
    data: boss.resultData,
  })
  const [message, setMessage] = useState<string | null>(null)

  function onToggle() {
    startPending(async () => {
      const response = await toggleBoss(boss.id)
      if (response.ok) {
        setOptimistic(true)
        setMessage(null)
      } else {
        setMessage(response.message ?? 'Unable to update the boss result.')
      }
    })
  }

  function onSaveResult(formData: FormData) {
    startPending(async () => {
      const response = await recordBossResult(boss.id, formData)
      setMessage(response.message)
      if (response.ok) {
        setResult({
          outcome: response.outcome ?? null,
          notes: response.notes ?? null,
          data: response.resultData ?? {},
        })
        if (response.outcome === 'failed' && optimisticBoss.defeated) setOptimistic(true)
      }
    })
  }

  function savedValue(field: BossResultField) {
    const value = result.data[field.name]
    if (field.type === 'boolean') {
      if (value === true) return 'yes'
      if (value === false) return 'no'
      return ''
    }
    return value === undefined ? '' : String(value)
  }

  const isFinal = optimisticBoss.kind === 'final'

  return (
    <article
      data-pending={isPending || undefined}
      data-state={optimisticBoss.defeated ? 'completed' : 'available'}
      data-boss-kind={isFinal ? 'final' : 'mini'}
      className={cn(
        'boss-card flex h-full flex-col rounded-xl border p-5',
        optimisticBoss.defeated
          ? 'border-accent/40 bg-accent/5'
          : isFinal
            ? 'border-destructive/40 bg-destructive/5'
            : 'border-border bg-card',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className={cn(
              'flex size-10 shrink-0 items-center justify-center rounded-lg border',
              optimisticBoss.defeated
                ? 'border-accent bg-accent text-accent-foreground'
                : isFinal
                  ? 'border-destructive/50 bg-destructive/15 text-destructive'
                  : 'border-border bg-secondary text-foreground',
            )}
          >
            {isFinal ? <Crown className="size-5" /> : <Skull className="size-5" />}
          </span>
          <div>
            <p className="boss-kicker font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground">
              {isFinal ? 'Final Boss' : 'Mini Boss'} — {optimisticBoss.title}
            </p>
            <h3 className="font-bold text-balance">{optimisticBoss.name}</h3>
          </div>
        </div>
        <span className="boss-xp shrink-0 rounded-md px-2 py-1 font-mono text-xs font-bold text-primary">
          +{optimisticBoss.xp} XP
        </span>
      </div>

      <dl className="boss-details mt-5 flex flex-col gap-4 text-sm">
        <div>
          <dt className="font-mono text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Evaluates
          </dt>
          <dd className="mt-0.5 leading-relaxed">{optimisticBoss.evaluates}</dd>
        </div>
        <div>
          <dt className="font-mono text-xs font-bold uppercase tracking-wide text-muted-foreground">
            How to defeat
          </dt>
          <dd className="mt-0.5 leading-relaxed text-muted-foreground">
            {optimisticBoss.howToDefeat}
          </dd>
        </div>
      </dl>

      <div className="boss-structured-details mt-5 grid gap-4 border-t pt-4 sm:grid-cols-2">
        <BossList title="Entry requirements" items={optimisticBoss.details.entryRequirements} />
        <BossList title="Test" items={optimisticBoss.details.test} />
        <BossList title="Victory" items={optimisticBoss.details.victory} />
        <BossList title="On failure" items={optimisticBoss.details.failure} />
      </div>

      {optimisticBoss.details.phases?.length ? (
        <div className="boss-phases mt-5 grid gap-3">
          {optimisticBoss.details.phases.map((phase) => (
            <section key={phase.title} className="boss-phase rounded-lg border p-3.5">
              <h4 className="font-bold">{phase.title}</h4>
              <ul className="boss-detail-list mt-2">
                {phase.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </section>
          ))}
        </div>
      ) : null}

      <BossList title="Important notes" items={optimisticBoss.details.notes} />

      <form
        key={`${result.outcome ?? 'new'}-${result.notes ?? ''}-${JSON.stringify(result.data)}`}
        action={onSaveResult}
        className="boss-result-form mt-5 rounded-lg border p-4"
      >
        <div className="flex items-center gap-2">
          <FileCheck className="size-4 text-primary" aria-hidden="true" />
          <h4 className="font-bold">Attempt result</h4>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Record the measured result first. Only a passing result enables the defeat action.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="boss-result-field flex flex-col gap-1.5 text-xs font-bold">
            Outcome
            <select
              name="outcome"
              required
              defaultValue={result.outcome ?? ''}
              className="min-h-10 rounded-md border bg-background px-3 text-sm font-normal"
            >
              <option value="" disabled>Select result</option>
              <option value="passed">Passed</option>
              <option value="failed">Failed</option>
            </select>
          </label>
          {optimisticBoss.details.resultFields?.length ? (
            optimisticBoss.details.resultFields.map((field) => (
              <label
                key={field.name}
                className={cn(
                  'boss-result-field flex flex-col gap-1.5 text-xs font-bold',
                  field.type === 'textarea' && 'sm:col-span-2',
                )}
              >
                {field.label}
                {field.type === 'boolean' ? (
                  <select
                    name={field.name}
                    required={field.required}
                    defaultValue={savedValue(field)}
                    className="min-h-10 rounded-md border bg-background px-3 text-sm font-normal"
                  >
                    <option value="" disabled>Select an answer</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                ) : field.type === 'textarea' ? (
                  <textarea
                    name={field.name}
                    required={field.required}
                    defaultValue={savedValue(field)}
                    placeholder={field.placeholder}
                    maxLength={2000}
                    className="min-h-20 resize-y rounded-md border bg-background px-3 py-2 text-sm font-normal leading-relaxed"
                  />
                ) : (
                  <input
                    type={field.type}
                    name={field.name}
                    required={field.required}
                    defaultValue={savedValue(field)}
                    placeholder={field.placeholder}
                    min={field.min}
                    max={field.max}
                    step={field.type === 'number' ? '0.1' : undefined}
                    className="min-h-10 rounded-md border bg-background px-3 text-sm font-normal"
                  />
                )}
                {field.help ? (
                  <span className="font-normal leading-relaxed text-muted-foreground">{field.help}</span>
                ) : null}
              </label>
            ))
          ) : (
            <label className="boss-result-field flex flex-col gap-1.5 text-xs font-bold">
              Contrasts below minimum
              <input
                name="contrasts"
                placeholder="e.g. /ɪ/–/iː/, /b/–/v/"
                className="min-h-10 rounded-md border bg-background px-3 text-sm font-normal"
              />
            </label>
          )}
        </div>
        <label className="boss-result-field mt-3 flex flex-col gap-1.5 text-xs font-bold">
          Result summary
          <textarea
            name="notes"
            required
            minLength={10}
            maxLength={2000}
            defaultValue={result.notes ?? ''}
            placeholder={optimisticBoss.details.resultFields?.length
              ? 'Add concise attempt notes or observations that are not captured above.'
              : 'Record overall score, per-contrast scores, item bank or voices used, and evidence location.'}
            className="min-h-24 resize-y rounded-md border bg-background px-3 py-2 text-sm font-normal leading-relaxed"
          />
        </label>
        {typeof result.data.repairsGenerated === 'string' && result.data.repairsGenerated ? (
          <div className="mt-3 rounded-md border border-border bg-secondary/40 p-3 text-xs">
            <p className="font-bold">Repairs generated</p>
            <p className="mt-1 whitespace-pre-line leading-relaxed text-muted-foreground">
              {result.data.repairsGenerated}
            </p>
          </div>
        ) : null}
        <button
          type="submit"
          disabled={isPending}
          className="boss-result-save mt-3 min-h-10 rounded-lg border border-border bg-secondary px-4 py-2 text-xs font-bold disabled:opacity-50"
        >
          Save result
        </button>
        {message && (
          <p role="status" className="mt-2 text-xs leading-relaxed text-muted-foreground">{message}</p>
        )}
      </form>

      <button
        type="button"
        onClick={onToggle}
        aria-pressed={optimisticBoss.defeated}
        disabled={isPending || (!optimisticBoss.defeated && result.outcome !== 'passed')}
        className={cn(
          'boss-action mt-auto flex min-h-11 items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-bold',
          optimisticBoss.defeated
            ? 'border-accent/50 bg-accent text-accent-foreground hover:bg-accent/80'
            : 'border-border bg-secondary hover:bg-secondary/70 disabled:cursor-not-allowed disabled:opacity-45',
        )}
      >
        <Sword className="size-4" aria-hidden="true" />
        {optimisticBoss.defeated ? 'Defeated — undo' : 'Mark as defeated'}
      </button>
    </article>
  )
}
