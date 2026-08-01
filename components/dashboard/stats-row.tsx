import { CheckCircle2, ScrollText, Skull, Swords } from 'lucide-react'

export function StatsRow({
  quests,
  bosses,
  checkIns,
  evidence,
}: {
  quests: { done: number; total: number }
  bosses: { done: number; total: number }
  checkIns: number
  evidence: number
}) {
  const stats = [
    {
      label: 'Quests',
      value: `${quests.done}/${quests.total}`,
      icon: Swords,
    },
    {
      label: 'Bosses',
      value: `${bosses.done}/${bosses.total}`,
      icon: Skull,
    },
    {
      label: 'Training results',
      value: String(checkIns),
      icon: CheckCircle2,
    },
    {
      label: 'Evidence',
      value: String(evidence),
      icon: ScrollText,
    },
  ]

  return (
    <section aria-label="Campaign stats" className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {stats.map(({ label, value, icon: Icon }) => (
        <div
          key={label}
          data-stat={label.toLowerCase()}
          className="game-stat-card flex min-h-20 items-center gap-3 rounded-xl border p-4"
        >
          <span className="game-stat-icon">
            <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />
          </span>
          <div>
            <p className="font-mono text-lg font-bold leading-tight">{value}</p>
            <p className="game-stat-label text-xs text-muted-foreground">{label}</p>
          </div>
        </div>
      ))}
    </section>
  )
}
