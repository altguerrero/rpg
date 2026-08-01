import { getLevelInfo } from '@/lib/leveling'
import { Flame, Gauge, Sparkles } from 'lucide-react'

export function XpPanel({
  name,
  xp,
  trainingXp,
  campaignXp,
  streak,
}: {
  name: string
  xp: number
  trainingXp?: number
  campaignXp?: number
  streak: number
}) {
  const info = getLevelInfo(xp)

  return (
    <section
      aria-label="Player status"
      className="game-card xp-card p-5 sm:p-6"
    >
      <div className="xp-card-header flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            aria-hidden="true"
            className="xp-level-badge flex size-16 shrink-0 items-center justify-center font-mono text-2xl font-bold text-primary"
          >
            {info.level}
          </div>
          <div>
            <p className="game-section-kicker">Current player</p>
            <h2 className="mt-0.5 text-xl font-bold text-balance sm:text-2xl">{name}</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Level {info.level} — {info.rank}
            </p>
          </div>
        </div>
        <div className="xp-streak flex items-center gap-2 px-4 py-2">
          <Flame
            className={
              streak > 0 ? 'size-5 text-primary' : 'size-5 text-muted-foreground'
            }
            aria-hidden="true"
          />
          <div>
            <p className="font-mono text-lg font-bold leading-none">{streak}</p>
            <p className="text-xs text-muted-foreground">day streak</p>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <div className="xp-progress-meta mb-2 flex items-center justify-between gap-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Gauge className="size-3.5 text-primary" aria-hidden="true" />
            XP {info.currentLevelXp} / {info.nextLevelXp}
          </span>
          <span className="flex items-center gap-1.5 font-mono">
            <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
            {xp.toLocaleString()} total XP
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={Math.round(info.progress * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Level progress: ${Math.round(info.progress * 100)}%`}
          className="xp-progress h-3 w-full overflow-hidden rounded-full"
        >
          <div
            className="xp-progress-fill h-full rounded-full bg-primary transition-all"
            style={{ width: `${Math.max(info.progress * 100, 2)}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {info.nextLevelXp - info.currentLevelXp} XP to level {info.level + 1}
        </p>
        {trainingXp !== undefined && campaignXp !== undefined && (
          <div className="xp-ledger-split" aria-label="XP ledgers">
            <span><strong>{trainingXp.toLocaleString()}</strong> Training XP</span>
            <span><strong>{campaignXp.toLocaleString()}</strong> Campaign XP</span>
            <span><strong>Verified only</strong> Mastery</span>
          </div>
        )}
      </div>
    </section>
  )
}
