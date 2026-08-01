import { EvidenceForm } from '@/components/evidence-form'
import { EvidenceList } from '@/components/evidence-list'
import { getEvidence } from '@/lib/queries'
import { FileCheck2, ShieldCheck, Sparkles, Target } from 'lucide-react'

export const metadata = { title: 'Evidence Log — Learning RPG' }
export const dynamic = 'force-dynamic'

export default async function EvidencePage() {
  const evidence = await getEvidence()
  const categoryCount = new Set(evidence.map((item) => item.category)).size

  return (
    <div className="game-page flex flex-col gap-5 md:gap-6">
      <header className="game-page-heading">
        <div>
          <p className="game-section-kicker">Archive // Proof of progress</p>
          <h1>Evidence log</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Proof of progress. Log scores, recordings, notes and milestones so
            your journey is verifiable — no evidence, no victory.
          </p>
        </div>
      </header>

      <div className="evidence-layout">
        <EvidenceForm />

        <aside className="game-card evidence-briefing" aria-label="Evidence briefing">
          <div className="evidence-briefing-heading">
            <div className="game-stat-icon">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="game-section-kicker">Proof protocol</p>
              <h2>Build your case</h2>
            </div>
          </div>
          <p className="evidence-briefing-copy">
            Every entry makes your progress visible. Store the result, the
            source and the next move so your run stays verifiable.
          </p>

          <div className="evidence-metrics">
            <div>
              <FileCheck2 className="size-4" aria-hidden="true" />
              <span>
                <strong>{evidence.length}</strong>
                <small>proofs logged</small>
              </span>
            </div>
            <div>
              <Target className="size-4" aria-hidden="true" />
              <span>
                <strong>{categoryCount}</strong>
                <small>skill areas</small>
              </span>
            </div>
          </div>

          <div className="evidence-tip">
            <Sparkles className="size-4" aria-hidden="true" />
            <p>
              <strong>Good evidence</strong>
              <span>score, recording, screenshot, written sample or feedback.</span>
            </p>
          </div>
        </aside>
      </div>

      <section aria-label="Logged evidence" className="evidence-feed">
        <div className="panel-heading">
          <div>
            <p className="game-section-kicker">Archive // Timeline</p>
            <h2>Logged evidence</h2>
          </div>
          <span className="panel-counter font-mono text-xs">
            {evidence.length} entries
          </span>
        </div>
        <EvidenceList
          items={evidence.map((e) => ({
            id: e.id,
            title: e.title,
            notes: e.notes,
            category: e.category,
            createdAt: e.createdAt.toISOString(),
          }))}
        />
      </section>
    </div>
  )
}
