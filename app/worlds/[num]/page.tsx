import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Ear,
  Gift,
  ListTree,
  ShieldCheck,
  Target,
} from 'lucide-react'
import { QuestList } from '@/components/quest-list'
import { BossCard } from '@/components/boss-card'
import { getBossesByWorld, getQuestsByWorld, getWorld } from '@/lib/queries'

export default async function WorldDetailPage({
  params,
}: {
  params: Promise<{ num: string }>
}) {
  const { num } = await params
  const worldNum = Number.parseInt(num, 10)
  if (Number.isNaN(worldNum)) notFound()

  const world = await getWorld(worldNum)
  if (!world) notFound()

  const [quests, bosses] = await Promise.all([
    getQuestsByWorld(world.id),
    getBossesByWorld(world.id),
  ])

  const mainQuests = quests.filter((q) => q.kind === 'main')
  const sideQuests = quests.filter((q) => q.kind === 'side')
  const transferQuests = quests.filter((q) => q.kind === 'transfer')
  const repairQuests = quests.filter((q) => q.kind === 'repair')
  const retentionQuests = quests.filter((q) => q.kind === 'retention')
  const extensionQuests = quests.filter((q) => q.kind === 'extension')

  const questItems = (items: typeof quests) => items.map((q) => ({
    id: q.id,
    kind: q.kind,
    title: q.title,
    description: q.description,
    evidence: q.evidence,
    xp: q.xp,
    details: q.details,
    requiredForCompletion: q.requiredForCompletion,
    isTemplate: q.isTemplate,
    completed: q.completed,
  }))

  const infoBlocks = [
    ...(world.targetVariety ? [{
      title: 'Target variety',
      text: world.targetVariety,
      note: world.varietyNote,
      icon: Ear,
    }] : []),
    { title: 'Objective', text: world.objective, note: '', icon: Target },
    { title: 'Rewards', text: world.rewards, note: '', icon: Gift },
    { title: 'Pitfalls', text: world.pitfalls, note: '', icon: AlertTriangle },
    { title: 'Resources', text: world.resources, note: '', icon: BookOpen },
  ]

  return (
    <div className="game-page world-detail flex flex-col gap-6 md:gap-8">
      <div>
        <Link
          href="/worlds"
          className="world-back-link mb-4 inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-muted-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All worlds
        </Link>
        <header className="game-card world-hero rounded-xl border p-5 sm:p-6 md:p-7">
          <div className="flex flex-wrap items-center gap-3">
            <span className="game-badge rounded-md px-2.5 py-1.5 font-mono text-xs font-bold text-primary">
              World {world.num} — {world.cefr}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {world.skills.map((skill) => (
                <span
                  key={skill}
                  className="skill-badge rounded-full px-2.5 py-1 text-xs capitalize text-accent"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
          <h1 className="mt-4 text-2xl font-bold text-balance sm:text-3xl">{world.title}</h1>
          <p className="mt-1 text-base text-muted-foreground">{world.tagline}</p>
          <p className="mt-4 max-w-4xl text-[0.95rem] leading-7 text-muted-foreground">
            {world.story}
          </p>
        </header>
      </div>

      <section aria-label="World briefing" className="world-briefing-grid grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {infoBlocks.map(({ title, text, note, icon: Icon }) => (
          <div key={title} className="game-card world-briefing-card rounded-xl border p-4">
            <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              <Icon className="size-4 text-primary" aria-hidden="true" />
              {title}
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{text}</p>
            {note && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{note}</p>}
          </div>
        ))}
      </section>

      {world.focusAreas.length > 0 && (
        <section aria-label={world.focusTitle || 'Focus areas'} className="game-card rounded-xl border p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <ListTree className="size-5 text-accent" aria-hidden="true" />
            <h2 className="text-lg font-bold">{world.focusTitle || 'Focus areas'}</h2>
          </div>
          {world.focusNote ? (
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{world.focusNote}</p>
          ) : null}
          <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {world.focusAreas.map((item) => (
              <li key={item} className="rounded-lg border border-border bg-secondary/35 p-3 leading-relaxed">
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}

      {world.protocol.length > 0 && (
        <section aria-label="Golden Ear Protocol" className="game-card world-protocol rounded-xl border p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-5 text-accent" aria-hidden="true" />
            <h2 className="text-lg font-bold">Golden Ear Protocol</h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{world.protocolNote}</p>
          <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
            {world.protocol.map((item) => (
              <li key={item} className="rounded-lg border border-border bg-secondary/35 p-3 leading-relaxed">
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-label="Main quests" className="content-section">
        <h2 className="content-section-heading mb-3 text-lg font-bold">Main Quests</h2>
        <QuestList items={questItems(mainQuests)} />
      </section>

      {transferQuests.length > 0 && (
        <section aria-label="Transfer mission" className="content-section">
          <h2 className="content-section-heading mb-3 text-lg font-bold">Transfer Mission</h2>
          <QuestList items={questItems(transferQuests)} />
        </section>
      )}

      <section aria-label="Side quests" className="content-section">
        <h2 className="content-section-heading mb-3 text-lg font-bold">Side Quests</h2>
        <QuestList items={questItems(sideQuests)} />
      </section>

      {repairQuests.length > 0 && (
        <section aria-label="Repair missions" className="content-section">
          <h2 className="content-section-heading mb-3 text-lg font-bold">Repair Missions</h2>
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground">
            Conditional protocols. They repair specific performance failures, create a new transfer task, and do not unlock the world by themselves.
          </p>
          <QuestList items={questItems(repairQuests)} />
        </section>
      )}

      <section aria-label="Boss fights" className="content-section boss-section">
        <h2 className="content-section-heading mb-3 text-lg font-bold">Boss Fights</h2>
        <div className="boss-grid grid grid-cols-1 gap-4 lg:grid-cols-2">
          {bosses.map((boss) => (
            <BossCard
              key={boss.id}
              boss={{
                id: boss.id,
                kind: boss.kind,
                name: boss.name,
                title: boss.title,
                evaluates: boss.evaluates,
                howToDefeat: boss.howToDefeat,
                details: boss.details,
                xp: boss.xp,
                resultOutcome: boss.resultOutcome,
                resultNotes: boss.resultNotes,
                resultData: boss.resultData,
                defeated: boss.defeated,
              }}
            />
          ))}
        </div>
      </section>

      {retentionQuests.length > 0 && (
        <section aria-label="Retention test" className="content-section">
          <h2 className="content-section-heading mb-3 text-lg font-bold">Retention Test</h2>
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground">
            Complete this delayed test after the final boss to prove that the skill survives time, a new task, and unfamiliar material.
          </p>
          <QuestList items={questItems(retentionQuests)} />
        </section>
      )}

      {extensionQuests.length > 0 && (
        <section aria-label="Optional extension track" className="content-section">
          <h2 className="content-section-heading mb-3 text-lg font-bold">Optional Extension Track</h2>
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground">
            This track is separate from mandatory maintenance and has its own evidence and mastery standard.
          </p>
          <QuestList items={questItems(extensionQuests)} />
        </section>
      )}
    </div>
  )
}
