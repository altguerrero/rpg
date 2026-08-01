import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { AppNav } from '@/components/app-nav'
import './globals.css'

export const metadata: Metadata = {
  title: 'Learning RPG — English Mastery Campaign',
  description:
    'A single-player RPG for mastering English from A0 to C2. Track XP, attributes, daily routines, worlds, quests and boss fights.',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#14161f',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background">
      <body
        // Browser extensions may inject shortcut/accessibility attributes here
        // before React hydrates (for example, `cz-shortcut-listen`).
        suppressHydrationWarning
        className="min-h-screen font-sans antialiased"
      >
        <AppNav />
        <main className="game-main mx-auto w-full max-w-[90rem] px-4 pb-20 pt-5 sm:px-5 md:px-8 md:pt-7 xl:px-10">
          {children}
        </main>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
