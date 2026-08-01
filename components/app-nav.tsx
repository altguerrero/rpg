'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Repeat,
  Map,
  Trophy,
  ScrollText,
  Swords,
  LogOut,
} from 'lucide-react'
import { authClient } from '@/lib/auth-client'

const links = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/routines', label: 'Routines', icon: Repeat },
  { href: '/worlds', label: 'Worlds', icon: Map },
  { href: '/achievements', label: 'Achievements', icon: Trophy },
  { href: '/evidence', label: 'Evidence', icon: ScrollText },
]

const HIDDEN_ON = ['/sign-in']

export function AppNav() {
  const pathname = usePathname()
  const router = useRouter()

  if (HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return null
  }

  async function handleSignOut() {
    await authClient.signOut()
    router.push('/sign-in')
    router.refresh()
  }

  return (
    <header className="game-nav sticky top-0 z-40">
      <div className="game-nav-inner mx-auto flex w-full max-w-[90rem] items-center justify-between gap-3 px-4 py-2 sm:px-5 md:px-8 xl:px-10">
        <Link href="/" aria-label="Learning RPG dashboard" className="game-nav-brand">
          <span className="game-nav-mark">
            <Swords className="size-4" aria-hidden="true" />
          </span>
          <span>
            <span className="game-nav-title">Learning RPG</span>
            <span className="game-nav-subtitle">Mastery campaign</span>
          </span>
        </Link>
        <div className="hidden items-center gap-2 lg:flex">
          <span className="game-live-dot" aria-hidden="true" />
          <span className="game-nav-status">Live run</span>
        </div>
        <nav aria-label="Main navigation" className="game-nav-menu">
          <ul className="flex items-center gap-1">
            {links.map(({ href, label, icon: Icon }) => {
              const active =
                href === '/' ? pathname === '/' : pathname.startsWith(href)
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'game-nav-link flex min-h-10 items-center gap-2 rounded-md px-3 py-2 text-sm',
                      active
                        ? 'is-active text-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    <span className="game-nav-label">{label}</span>
                  </Link>
                </li>
              )
            })}
            <li>
              <button
                type="button"
                onClick={handleSignOut}
                className="game-nav-link game-nav-logout flex min-h-10 items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
              >
                <LogOut className="size-4" aria-hidden="true" />
                <span className="game-nav-label">Sign out</span>
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
