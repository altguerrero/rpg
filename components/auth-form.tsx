"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  Crosshair,
  KeyRound,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
  Swords,
  Zap,
} from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"

export function AuthForm() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const { error } = await authClient.signIn.email({ email, password })

    setLoading(false)

    if (error) {
      setError(error.message ?? "Something went wrong")
      return
    }

    router.push("/")
    router.refresh()
  }

  return (
    <main className="auth-screen -mx-4 -mt-6 -mb-24 md:-mx-8 md:-mt-8">
      <div className="auth-scanlines" aria-hidden="true" />
      <div className="auth-grid">
        <section className="auth-hero" aria-label="Campaign briefing">
          <div className="auth-brandline">
            <div className="auth-brandmark">
              <Swords className="size-6" aria-hidden="true" />
            </div>
            <div>
              <p className="auth-kicker">Learning RPG</p>
              <p className="auth-brand-subtitle">English mastery system</p>
            </div>
          </div>

          <div className="auth-hero-copy">
            <div className="auth-status-pill">
              <span className="auth-status-dot" aria-hidden="true" />
              <span>Campaign online</span>
            </div>
            <p className="auth-eyebrow">Player 01 // Solo campaign</p>
            <h1>
              Enter the
              <span>arena.</span>
            </h1>
            <p className="auth-hero-description">
              Your next English level is waiting. Load your save and keep
              building the skills that defeat every boss.
            </p>
          </div>

          <div className="auth-quest-card">
            <div className="auth-quest-icon">
              <Sparkles className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="auth-card-label">Active quest</p>
              <p className="auth-quest-title">Resume your mastery run</p>
            </div>
            <ArrowRight className="ml-auto size-4 text-primary" aria-hidden="true" />
          </div>

          <div className="auth-stats" aria-label="Campaign features">
            <div>
              <Zap aria-hidden="true" />
              <span>Earn XP</span>
            </div>
            <div>
              <Crosshair aria-hidden="true" />
              <span>Track quests</span>
            </div>
            <div>
              <ShieldCheck aria-hidden="true" />
              <span>Own the run</span>
            </div>
          </div>
        </section>

        <Card className="auth-panel">
          <div className="auth-panel-topline">
            <span>Access gate</span>
            <span className="auth-panel-code">AUTH // 001</span>
          </div>

          <div className="auth-panel-heading">
            <div className="auth-panel-icon">
              <KeyRound className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="auth-kicker">Secure login</p>
              <h2>Load your account</h2>
            </div>
          </div>
          <p className="auth-panel-description">
            Sign in to continue your English mastery run.
          </p>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-field">
              <Label htmlFor="email">Owner email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="hero@campaign.com"
                aria-invalid={Boolean(error)}
              />
            </div>
            <div className="auth-field">
              <Label htmlFor="password">Access code</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="current-password"
                placeholder="••••••••"
                aria-invalid={Boolean(error)}
              />
            </div>

            {error && (
              <div className="auth-error" role="alert" aria-live="polite">
                <Crosshair className="size-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <Button type="submit" disabled={loading} className="auth-submit">
              {loading ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                  Syncing save...
                </>
              ) : (
                <>
                  Enter campaign
                  <ArrowRight className="size-4" aria-hidden="true" />
                </>
              )}
            </Button>
          </form>

          <div className="auth-panel-footer">
            <ShieldCheck className="size-4" aria-hidden="true" />
            <span>Private owner access // Registration disabled</span>
          </div>
        </Card>
      </div>
    </main>
  )
}
