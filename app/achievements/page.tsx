import { Lock, Trophy } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getAchievements } from '@/lib/queries'

export const metadata = { title: 'Achievements — Learning RPG' }
export const dynamic = 'force-dynamic'

const tierStyles: Record<string, string> = {
  bronze: 'text-[oklch(0.7_0.1_55)]',
  silver: 'text-muted-foreground',
  gold: 'text-primary',
  platinum: 'text-accent',
  secret: 'text-foreground',
}

const tierOrder = ['bronze', 'silver', 'gold', 'platinum', 'secret']

export default async function AchievementsPage() {
  const achievements = await getAchievements()
  const unlockedCount = achievements.filter((a) => a.unlockedAt).length

  return (
    <div className="game-page achievements-page flex flex-col gap-6 md:gap-7">
      <header className="game-page-heading">
        <div>
          <p className="game-section-kicker">Records // Trophy archive</p>
          <h1>Trophy hall</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {unlockedCount} of {achievements.length} unlocked. Achievements are
            earned automatically as you train, complete quests and defeat bosses.
          </p>
        </div>
      </header>

      {tierOrder.map((tier) => {
        const items = achievements.filter((a) => a.tier === tier)
        if (items.length === 0) return null
        return (
          <section
            key={tier}
            data-tier={tier}
            aria-label={`${tier} achievements`}
            className="achievement-tier"
          >
            <h2
              className={cn(
                'achievement-tier-heading mb-3 text-sm font-bold uppercase tracking-widest',
                tierStyles[tier],
              )}
            >
              {tier}
            </h2>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((a) => {
                const unlocked = Boolean(a.unlockedAt)
                const hidden = a.secret && !unlocked
                return (
                  <li
                    key={a.id}
                    data-state={unlocked ? 'completed' : 'locked'}
                    data-tier={tier}
                    className={cn(
                      'game-card achievement-card flex h-full items-start gap-3 rounded-xl border p-4',
                      unlocked
                        ? 'border-primary/40 bg-primary/5'
                        : 'border-border bg-card opacity-70',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border',
                        unlocked
                          ? 'border-primary/50 bg-primary/15 text-primary'
                          : 'border-border bg-secondary text-muted-foreground',
                      )}
                    >
                      {unlocked ? (
                        <Trophy className="size-4" />
                      ) : (
                        <Lock className="size-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold">
                        {hidden ? '???' : a.title}
                      </h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                        {hidden
                          ? 'A secret achievement. Keep playing to reveal it.'
                          : a.description}
                      </p>
                      <p className="mt-1 font-mono text-xs font-bold text-primary">
                        +{a.xp} XP
                        {unlocked && a.unlockedAt && (
                          <span className="ml-2 font-sans font-normal text-muted-foreground">
                            {new Date(a.unlockedAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </span>
                        )}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
