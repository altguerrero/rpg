'use client'

import { useRef, useTransition } from 'react'
import { addEvidence } from '@/app/actions/rpg'
import { Plus } from 'lucide-react'

const categories = [
  'general',
  'pronunciation',
  'vocabulary',
  'grammar',
  'listening',
  'reading',
  'speaking',
  'writing',
  'boss fight',
]

export function EvidenceForm() {
  const formRef = useRef<HTMLFormElement>(null)
  const [isPending, startPending] = useTransition()

  return (
    <form
      ref={formRef}
      action={(formData) => {
        startPending(async () => {
          await addEvidence(formData)
          formRef.current?.reset()
        })
      }}
      className="game-card evidence-form flex flex-col gap-3 rounded-xl border p-5"
    >
      <div className="panel-heading">
        <p className="game-section-kicker">Archive entry</p>
        <h2>Log new evidence <span>(+5 XP)</span></h2>
      </div>
      <div className="evidence-title-row flex flex-col gap-3 sm:flex-row">
        <label className="flex-1">
          <span className="sr-only">Evidence title</span>
          <input
            type="text"
            name="title"
            required
            maxLength={200}
            placeholder="What did you accomplish? e.g. ELSA score 88% on TH sound"
            className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </label>
        <label>
          <span className="sr-only">Category</span>
          <select
            name="category"
            className="w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm capitalize focus:outline-none focus:ring-2 focus:ring-ring sm:w-auto"
          >
            {categories.map((c) => (
              <option key={c} value={c} className="capitalize">
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        <span className="sr-only">Notes</span>
        <textarea
          name="notes"
          rows={2}
          maxLength={2000}
          placeholder="Optional notes: where is the proof stored? (Obsidian note, screenshot folder, recording...)"
          className="evidence-notes w-full rounded-md border border-input bg-secondary px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </label>
      <button
        type="submit"
        disabled={isPending}
        className="evidence-submit flex items-center justify-center gap-2 self-start rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
      >
        <Plus className="size-4" aria-hidden="true" />
        {isPending ? 'Logging...' : 'Log evidence'}
      </button>
    </form>
  )
}
