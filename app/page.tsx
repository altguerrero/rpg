import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { XpPanel } from '@/components/dashboard/xp-panel'
import { AttributesGrid } from '@/components/dashboard/attributes-grid'
import { StatsRow } from '@/components/dashboard/stats-row'
import {
  getAttributes,
  getPlayer,
  getStats,
  getStreak,
} from '@/lib/queries'
import { getTrainingOverview } from '@/lib/training-service'
import { Radio } from 'lucide-react'

export default async function DashboardPage() {
  const [playerRow, attrs, stats, streak, training] =
    await Promise.all([
      getPlayer(),
      getAttributes(),
      getStats(),
      getStreak(),
      getTrainingOverview(),
    ])
  const dailyDone = training.loadout.blocks.filter((block) => block.status === 'completed').length

  return (
    <div className="game-page flex flex-col gap-5 md:gap-6">
      <header className="game-page-heading">
        <div>
          <p className="game-section-kicker">Mission control // Player 01</p>
          <h1>Command center</h1>
          <p>Track your current run, train your stats and prepare for the next boss.</p>
        </div>
        <div className="game-page-signal">
          <Radio className="size-4" aria-hidden="true" />
          <span>System online</span>
        </div>
      </header>
      <XpPanel
        name={playerRow.name}
        xp={playerRow.xp}
        trainingXp={playerRow.trainingXp}
        campaignXp={playerRow.campaignXp}
        streak={streak}
      />
      <StatsRow
        quests={stats.quests}
        bosses={stats.bosses}
        checkIns={stats.checkIns}
        evidence={stats.evidence}
      />
      <div className="dashboard-primary-grid grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
        <AttributesGrid items={attrs} />
        <section
          aria-label="Today's routines"
            className="game-card routine-card p-5 sm:p-6"
        >
          <div className="panel-heading mb-4 flex items-center justify-between gap-2">
            <div>
              <p className="game-section-kicker">Adaptive loadout // World {training.world.num}</p>
              <h2>Today&apos;s highest-value training</h2>
            </div>
            <span className="panel-counter font-mono text-xs">
              {dailyDone}/{training.loadout.blocks.length} resolved
            </span>
          </div>
          <ol className="dashboard-loadout-preview">
            {training.loadout.blocks.slice(0, 3).map((block) => (
              <li key={block.id} data-category={block.category}>
                <div>
                  <span>{block.category.replace('_', ' ')}</span>
                  <strong>{block.name}</strong>
                  <small>{block.selectionReasons[0]}</small>
                </div>
                <p>{block.selectedMinutes}m <span>+{block.potentialXp} XP</span></p>
              </li>
            ))}
          </ol>
          <Link
            href="/routines"
            className="game-secondary-action mt-4 flex min-h-10 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold"
          >
            Open adaptive loadout
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  )
}
