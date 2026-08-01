'use client'

import { useTransition } from 'react'
import { deleteEvidence } from '@/app/actions/rpg'
import { ArchiveX, Trash2 } from 'lucide-react'

export interface EvidenceItem {
  id: number
  title: string
  notes: string
  category: string
  createdAt: string
}

export function EvidenceList({ items }: { items: EvidenceItem[] }) {
  const [isPending, startPending] = useTransition()

  if (items.length === 0) {
    return (
      <div className="evidence-empty">
        <span className="evidence-empty-icon" aria-hidden="true">
          <ArchiveX className="size-6" />
        </span>
        <p className="game-section-kicker">Archive empty // Awaiting first proof</p>
        <h3>No evidence logged yet</h3>
        <p>
          Your first score, recording, screenshot or note will appear here as
          a permanent checkpoint in the campaign.
        </p>
      </div>
    )
  }

  return (
    <ul className="flex flex-col gap-2" data-pending={isPending || undefined}>
      {items.map((item) => (
        <li
          key={item.id}
          className="game-card evidence-entry flex items-start gap-3 rounded-lg border p-4"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold">{item.title}</h3>
              <span className="game-badge rounded-full px-2 py-0.5 font-mono text-xs uppercase tracking-wide text-muted-foreground">
                {item.category}
              </span>
            </div>
            {item.notes && (
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {item.notes}
              </p>
            )}
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              {new Date(item.createdAt).toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={() => startPending(async () => deleteEvidence(item.id))}
            aria-label={`Delete evidence: ${item.title}`}
            className="evidence-delete shrink-0 rounded-lg p-2.5 text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  )
}
