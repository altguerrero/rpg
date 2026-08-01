import { AdaptiveTrainingPlanner } from '@/components/adaptive-training-planner'
import { getTrainingOverview } from '@/lib/training-service'

export const metadata = { title: 'Routines — Learning RPG' }

export default async function RoutinesPage() {
  const overview = await getTrainingOverview()

  return (
    <div className="game-page flex flex-col gap-6 md:gap-7">
      <header className="game-page-heading">
        <div>
          <p className="game-section-kicker">Adaptive engine // Training protocol</p>
          <h1>Today&apos;s training plan</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            A focused recommendation for your current world, measured needs and real conditions—not a universal checklist.
          </p>
        </div>
      </header>
      <AdaptiveTrainingPlanner initialOverview={overview} />
    </div>
  )
}
