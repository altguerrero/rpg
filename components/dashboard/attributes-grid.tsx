import { attributeRank } from '@/lib/leveling'

interface Attribute {
  id: number
  key: string
  name: string
  value: number
}

export function AttributesGrid({ items }: { items: Attribute[] }) {
  const max = Math.max(...items.map((a) => a.value), 50)

  return (
    <section aria-label="Attributes" className="game-card attributes-card p-5 sm:p-6">
      <div className="panel-heading mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="game-section-kicker">Character build</p>
          <h2>Attributes</h2>
        </div>
        <span className="panel-counter font-mono text-xs">{items.length} stats</span>
      </div>
      <ul className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
        {items.map((attr) => {
          const pct = Math.max((attr.value / max) * 100, 2)
          return (
            <li key={attr.id} className="attribute-row flex items-center gap-3">
              <span
                aria-hidden="true"
                className="attribute-rank flex size-9 shrink-0 items-center justify-center rounded-md border font-mono text-sm font-bold text-primary"
              >
                {attributeRank(attr.value)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="truncate text-sm">{attr.name}</span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {attr.value}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={attr.value}
                  aria-valuemin={0}
                  aria-valuemax={max}
                  aria-label={`${attr.name}: ${attr.value} points, rank ${attributeRank(attr.value)}`}
                  className="game-progress h-2 w-full overflow-hidden rounded-full"
                >
                  <div
                    className="attribute-progress-fill h-full rounded-full bg-accent"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
