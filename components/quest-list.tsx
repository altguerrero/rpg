'use client'

import { useOptimistic, useState, useTransition } from 'react'
import { toggleQuest } from '@/app/actions/rpg'
import { cn } from '@/lib/utils'
import {
  Activity,
  Check,
  FileCheck,
  Info,
  ListChecks,
  ShieldCheck,
  Wrench,
} from 'lucide-react'
import type { QuestDetails } from '@/lib/world-content'

export interface QuestItem {
  id: number
  kind: string
  title: string
  description: string
  evidence: string
  xp: number
  details: QuestDetails
  requiredForCompletion: boolean
  isTemplate: boolean
  completed: boolean
}

const kindLabels: Record<string, string> = {
  main: 'Main',
  side: 'Side',
  repair: 'Repair',
  transfer: 'Transfer',
  retention: 'Retention',
  extension: 'Optional Track',
}

function DetailList({
  title,
  items,
  icon: Icon,
}: {
  title: string
  items?: string[]
  icon: typeof ListChecks
}) {
  if (!items?.length) return null
  return (
    <section className="quest-detail-block">
      <h4 className="quest-detail-heading">
        <Icon className="size-3.5" aria-hidden="true" />
        {title}
      </h4>
      <ul className="quest-detail-list">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  )
}

export function QuestList({ items }: { items: QuestItem[] }) {
  const [optimisticItems, setOptimistic] = useOptimistic(
    items,
    (state, id: number) =>
      state.map((q) => (q.id === id ? { ...q, completed: !q.completed } : q)),
  )
  const [isPending, startPending] = useTransition()
  const [message, setMessage] = useState<{ id: number; text: string } | null>(null)

  function onToggle(id: number) {
    startPending(async () => {
      const response = await toggleQuest(id)
      if (response.ok) {
        setOptimistic(id)
        setMessage(null)
      } else {
        setMessage({ id, text: response.message ?? 'Unable to update this quest.' })
      }
    })
  }

  return (
    <ul className="flex flex-col gap-3" data-pending={isPending || undefined}>
      {optimisticItems.map((quest) => (
        <li key={quest.id}>
          <article
            data-state={quest.completed ? 'completed' : 'available'}
            data-kind={quest.kind}
            className={cn(
              'quest-item rounded-lg border p-4',
              quest.completed
                ? 'border-accent/40 bg-accent/10'
                : 'border-border bg-card',
            )}
          >
            <div className="quest-header flex items-start gap-3">
              <span
                aria-hidden="true"
                className={cn(
                  'quest-check mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border',
                  quest.completed
                    ? 'border-accent bg-accent text-accent-foreground'
                    : 'border-muted-foreground/40',
                )}
              >
                {quest.completed && <Check className="size-3.5" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3
                  className={cn(
                    'text-sm font-bold',
                    quest.completed && 'text-muted-foreground line-through',
                  )}
                  >
                    {quest.title}
                  </h3>
                <span
                    data-kind={quest.kind}
                    className="quest-kind-badge rounded px-2 py-0.5 font-mono text-xs font-bold uppercase tracking-wide"
                >
                    {kindLabels[quest.kind] ?? quest.kind}
                </span>
                  {!quest.requiredForCompletion && (
                    <span className="quest-optional-badge rounded px-2 py-0.5 font-mono text-[0.62rem] font-bold uppercase tracking-wide text-muted-foreground">
                      {quest.isTemplate ? 'Protocol' : 'Optional'}
                    </span>
                  )}
                </div>
                <p className="quest-description mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {quest.description}
                </p>
              </div>
              {quest.xp > 0 ? (
                <span className="quest-xp shrink-0 rounded-md px-2 py-1 font-mono text-xs font-bold text-primary">
                  +{quest.xp} XP
                </span>
              ) : null}
            </div>

            {(quest.details.activity || quest.details.trigger) && (
              <div className="quest-callouts mt-4 grid gap-2 sm:grid-cols-2">
                {quest.details.activity && (
                  <div className="quest-callout flex items-start gap-2 rounded-md border px-3 py-2.5 text-sm">
                    <Activity className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    <span><strong>External activity:</strong> {quest.details.activity}</span>
                  </div>
                )}
                {quest.details.trigger && (
                  <div className="quest-callout flex items-start gap-2 rounded-md border px-3 py-2.5 text-sm">
                    <Wrench className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    <span><strong>Trigger:</strong> {quest.details.trigger}</span>
                  </div>
                )}
              </div>
            )}

            <div className="quest-detail-grid mt-4 grid gap-4 lg:grid-cols-2">
              <DetailList title="Steps" items={quest.details.steps} icon={ListChecks} />
              <DetailList title="Success criteria" items={quest.details.successCriteria} icon={ShieldCheck} />
              <DetailList title="Manual evidence" items={quest.details.evidence} icon={FileCheck} />
              <DetailList title="Notes" items={quest.details.notes} icon={Info} />
            </div>

            {!quest.details.evidence?.length && quest.evidence && (
              <p className="quest-evidence mt-4 flex items-start gap-1.5 text-sm text-muted-foreground">
                <FileCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                <span><strong>Evidence:</strong> {quest.evidence}</span>
              </p>
            )}

            <div className="quest-footer mt-4 flex items-center justify-end border-t pt-3">
              {quest.isTemplate ? (
                <p className="text-xs text-muted-foreground">
                  A mission is created from this protocol for each identified repair need.
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => onToggle(quest.id)}
                  aria-pressed={quest.completed}
                  className={cn(
                    'quest-action flex min-h-10 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold',
                    quest.completed
                      ? 'border-accent/50 bg-accent text-accent-foreground'
                      : 'border-border bg-secondary hover:bg-secondary/70',
                  )}
                >
                  <Check className="size-4" aria-hidden="true" />
                  {quest.completed ? 'Completed — undo' : 'Mark complete'}
                </button>
              )}
            </div>
            {message?.id === quest.id && (
              <p role="status" className="mt-2 text-right text-xs leading-relaxed text-muted-foreground">
                {message.text}
              </p>
            )}
          </article>
        </li>
      ))}
    </ul>
  )
}
