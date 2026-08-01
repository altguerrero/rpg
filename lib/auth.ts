import { betterAuth } from "better-auth"
import { APIError } from "better-auth/api"
import { headers } from "next/headers"
import { pool } from "@/lib/db"

const ownerEmail = process.env.BETTER_AUTH_OWNER_EMAIL?.trim().toLowerCase()

const configuredTrustedOrigins = [
  process.env.BETTER_AUTH_URL,
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
  process.env.V0_RUNTIME_URL,
  process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : undefined,
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined,
  "http://localhost:3000",
  "http://127.0.0.1:3000",
].filter((origin): origin is string => Boolean(origin))

export const auth = betterAuth({
  database: pool,
  baseURL:
    process.env.BETTER_AUTH_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.V0_RUNTIME_URL),
  emailAndPassword: {
    enabled: true,
    // This app has one pre-provisioned owner account. New accounts must never
    // be created through Better Auth's public sign-up endpoint.
    disableSignUp: true,
    autoSignIn: true,
  },
  databaseHooks: {
    user: {
      create: {
        // Keep the owner restriction server-side even if another creation
        // path is added later.
        before: async (newUser) => {
          if (!ownerEmail || newUser.email.trim().toLowerCase() !== ownerEmail) {
            throw new APIError("FORBIDDEN", {
              message: "This game is limited to its owner account.",
            })
          }
        },
      },
    },
    session: {
      create: {
        // A user that was created before this restriction was enabled must not
        // be able to keep using the app unless it is the configured owner.
        before: async (newSession, context) => {
          if (!ownerEmail || !context) {
            throw new APIError("FORBIDDEN", {
              message: "The owner account is not configured.",
            })
          }

          const user = await context.context.internalAdapter.findUserById(
            newSession.userId,
          )
          if (!user || user.email.trim().toLowerCase() !== ownerEmail) {
            throw new APIError("FORBIDDEN", {
              message: "This game is limited to its owner account.",
            })
          }
        },
      },
    },
  },
  trustedOrigins: async (request) => {
    // The browser may access the same deployment through a local or preview
    // hostname that is not known at build time. Trust only that exact request
    // origin, plus explicitly configured application origins above.
    const requestOrigin = request ? new URL(request.url).origin : undefined
    return [...new Set([...configuredTrustedOrigins, requestOrigin])]
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },
  ...(process.env.NODE_ENV === "development"
    ? {
        advanced: {
          // In dev (v0 preview iframe), force cross-site cookies so the
          // session cookie is stored by the browser.
          defaultCookieAttributes: {
            sameSite: "none" as const,
            secure: true,
          },
        },
      }
    : {}),
})

export async function requireOwnerSession() {
  const currentSession = await auth.api.getSession({ headers: await headers() })
  const email = currentSession?.user.email?.trim().toLowerCase()
  if (!currentSession || !ownerEmail || email !== ownerEmail) {
    throw new Error("Unauthorized")
  }
  return currentSession
}
