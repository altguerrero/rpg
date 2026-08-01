'use client'

import { useTransition, useOptimistic } from 'react'
import { toggleRoutine } from '@/app/actions/rpg'
import { cn } from '@/lib/utils'
import { Check, Clock } from 'lucide-react'

export interface RoutineItem {
  id: number
  name: string
  description: string
  tool: string
  minutes: number
  xp: number
  completedToday: boolean
  plannedMinutes?: number
  included?: boolean
  reason?: string
}

export function RoutineChecklist({ items }: { items: RoutineItem[] }) {
  const [optimisticItems, setOptimistic] = useOptimistic(
    items,
    (state, id: number) =>
      state.map((item) =>
        item.id === id ? { ...item, completedToday: !item.completedToday } : item,
      ),
  )
  const [isPending, startPending] = useTransition()

  function onToggle(id: number) {
    startPending(async () => {
      setOptimistic(id)
      await toggleRoutine(id)
    })
  }

  return (
    <ul
      className="routine-list flex flex-col gap-2"
      data-pending={isPending || undefined}
    >
      {optimisticItems.map((item) => (
        <li key={item.id}>
          <button
            type="button"
            onClick={() => onToggle(item.id)}
            aria-pressed={item.completedToday}
            data-state={item.completedToday ? 'completed' : item.included === false ? 'reserve' : 'available'}
            className={cn(
              'routine-item flex w-full items-start gap-3 rounded-lg border p-3 text-left',
              item.included === false && 'routine-item-reserve',
              item.completedToday
                ? 'border-accent/40 bg-accent/10'
                : 'border-border bg-card hover:bg-secondary/50',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'routine-check mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border',
                item.completedToday
                  ? 'border-accent bg-accent text-accent-foreground'
                  : 'border-muted-foreground/40',
              )}
            >
              {item.completedToday && <Check className="size-3.5" />}
            </span>
            <span className="min-w-0 flex-1">
              <span
                className={cn(
                  'routine-item-title block text-sm font-medium',
                  item.completedToday && 'text-muted-foreground line-through',
                )}
              >
                {item.name}
              </span>
              <span className="routine-description mt-1 block text-sm text-muted-foreground">
                {item.description}
              </span>
                <span className="routine-meta mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="size-3" aria-hidden="true" />
                  {item.plannedMinutes && item.plannedMinutes > 0
                    ? item.plannedMinutes
                    : item.minutes}{' '}
                  min
                </span>
                {item.tool && <span>{item.tool}</span>}
                {item.plannedMinutes !== undefined && item.plannedMinutes > 0 && (
                  <span className="routine-plan-tag">planned</span>
                )}
                {item.included === false && !item.completedToday && (
                  <span className="routine-reserve-tag">reserve</span>
                )}
              </span>
            </span>
            <span className="routine-item-xp shrink-0 rounded-md px-2 py-1 font-mono text-xs font-bold text-primary">
              +{item.xp} XP
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
