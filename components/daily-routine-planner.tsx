'use client'

import { useEffect, useMemo, useState } from 'react'
import { Gauge, Sparkles } from 'lucide-react'
import { buildDailyPlan, type PlannerRoutine } from '@/lib/daily-planner'
import { RoutineChecklist } from '@/components/routine-checklist'

const STORAGE_KEY = 'learning-rpg:daily-minutes'
const PRESETS = [10, 20, 30, 45, 60]

export function DailyRoutinePlanner({ routines }: { routines: PlannerRoutine[] }) {
  const [availableMinutes, setAvailableMinutes] = useState(30)

  useEffect(() => {
    const stored = Number(window.localStorage.getItem(STORAGE_KEY))
    // Hydrate the user preference after mount to keep server rendering stable.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (Number.isFinite(stored) && stored >= 5) setAvailableMinutes(stored)
  }, [])

  const plan = useMemo(
    () => buildDailyPlan(routines, availableMinutes),
    [routines, availableMinutes],
  )

  function updateMinutes(value: number) {
    const next = Math.min(240, Math.max(5, Math.round(value / 5) * 5))
    setAvailableMinutes(next)
    window.localStorage.setItem(STORAGE_KEY, String(next))
  }

  return (
    <div className="daily-planner">
      <div className="daily-planner-controls">
        <div>
          <p className="game-section-kicker">Adaptive loadout</p>
          <h3>How much time do you have today?</h3>
          <p className="daily-planner-copy">
            The plan protects recall and pronunciation first, then balances input
            and output with the time left.
          </p>
        </div>
        <label className="daily-minutes-field">
          <span className="sr-only">Available minutes today</span>
          <input
            type="number"
            min={5}
            max={240}
            step={5}
            value={availableMinutes}
            onChange={(event) => updateMinutes(Number(event.target.value))}
            aria-label="Available minutes today"
          />
          <span>min</span>
        </label>
      </div>

      <div className="daily-presets" aria-label="Quick time presets">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            className={preset === availableMinutes ? 'is-active' : undefined}
            onClick={() => updateMinutes(preset)}
          >
            {preset}m
          </button>
        ))}
      </div>

      <div className="daily-plan-summary">
        <div className="daily-plan-summary-main">
          <Gauge className="size-4 text-primary" aria-hidden="true" />
          <span>{plan.headline}</span>
        </div>
        <span className="daily-plan-budget font-mono">
          {plan.plannedMinutes}/{plan.availableMinutes} min
        </span>
      </div>

      <div
        className="daily-plan-progress"
        role="progressbar"
        aria-valuenow={plan.plannedMinutes}
        aria-valuemin={0}
        aria-valuemax={plan.availableMinutes}
        aria-label={`Daily plan uses ${plan.plannedMinutes} of ${plan.availableMinutes} minutes`}
      >
        <div
          className="daily-plan-progress-fill"
          style={{ width: `${Math.min(100, (plan.plannedMinutes / plan.availableMinutes) * 100)}%` }}
        />
      </div>

      <div className="daily-plan-method">
        <Sparkles className="size-3.5" aria-hidden="true" />
        <span>Method: retrieval + pronunciation + meaningful input + real output</span>
      </div>

      <RoutineChecklist items={plan.routines} />
    </div>
  )
}
