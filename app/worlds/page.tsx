import Link from 'next/link'
import { Lock, MapPin, Skull, Swords } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getAllBosses, getAllQuests, getWorlds } from '@/lib/queries'

export const metadata = { title: 'Worlds — Learning RPG' }
export const dynamic = 'force-dynamic'

export default async function WorldsPage() {
  const [worlds, quests, bosses] = await Promise.all([
    getWorlds(),
    getAllQuests(),
    getAllBosses(),
  ])

  const progressFor = (worldId: number) => {
    const wq = quests.filter(
      (q) => q.worldId === worldId && q.requiredForCompletion && !q.isTemplate,
    )
    const wb = bosses.filter((b) => b.worldId === worldId)
    const questsDone = wq.filter((q) => q.completed).length
    const bossesDone = wb.filter((b) => b.defeated).length
    const total = wq.length + wb.length
    const done = questsDone + bossesDone
    return {
      questsDone,
      questsTotal: wq.length,
      bossesDone,
      bossesTotal: wb.length,
      pct: total === 0 ? 0 : Math.round((done / total) * 100),
      complete: total > 0 && done === total,
    }
  }

  // A world is unlocked if it's world 1 or the previous world is complete
  const completeByNum = new Map(
    worlds.map((w) => [w.num, progressFor(w.id).complete]),
  )

  return (
    <div className="game-page flex flex-col gap-6 md:gap-7">
      <header className="game-page-heading">
        <div>
          <p className="game-section-kicker">Navigation // World select</p>
          <h1>The campaign map</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Eight worlds from A0 to C2. Complete every quest and defeat both
            bosses to conquer a world.
          </p>
        </div>
      </header>

      <ol className="worlds-grid grid grid-cols-1 gap-4 md:grid-cols-2 xl:gap-5">
        {worlds.map((world) => {
          const p = progressFor(world.id)
          const locked =
            world.num > 1 && !completeByNum.get(world.num - 1)

          return (
            <li key={world.id}>
              <Link
                href={`/worlds/${world.num}`}
                data-state={p.complete ? 'completed' : locked ? 'locked' : 'available'}
                className={cn(
                  'game-card world-card group flex h-full flex-col rounded-xl border p-5',
                  p.complete
                    ? 'border-accent/40 bg-accent/5'
                    : 'border-border bg-card hover:border-primary/40',
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'world-card-index flex size-11 shrink-0 items-center justify-center rounded-lg border font-mono text-sm font-bold',
                        p.complete
                          ? 'border-accent bg-accent text-accent-foreground'
                          : 'border-border bg-secondary text-primary',
                      )}
                    >
                      {world.num}
                    </span>
                    <div>
                      <h2 className="font-bold leading-tight text-balance">
                        {world.title}
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        {world.tagline}
                      </p>
                    </div>
                  </div>
                  <span className="flex items-center gap-1.5">
                    {locked && (
                      <Lock
                        className="size-4 text-muted-foreground"
                        aria-label="Locked: complete the previous world first"
                      />
                    )}
                    <span className="game-badge rounded-md px-2 py-1 font-mono text-xs font-bold text-primary">
                      {world.cefr}
                    </span>
                  </span>
                </div>

                <div className="world-card-meta mt-5 flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Swords className="size-3.5" aria-hidden="true" />
                    {p.questsDone}/{p.questsTotal} core quests
                  </span>
                  <span className="flex items-center gap-1">
                    <Skull className="size-3.5" aria-hidden="true" />
                    {p.bossesDone}/{p.bossesTotal} bosses
                  </span>
                  <span className="ml-auto flex items-center gap-1 font-mono">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {p.pct}%
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={p.pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${world.title} progress: ${p.pct}%`}
                  className="game-progress mt-2.5 h-2 w-full overflow-hidden rounded-full"
                >
                  <div
                    className={cn(
                      'h-full rounded-full transition-all',
                      p.complete ? 'bg-accent' : 'bg-primary',
                    )}
                    style={{ width: `${Math.max(p.pct, 1)}%` }}
                  />
                </div>
              </Link>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
