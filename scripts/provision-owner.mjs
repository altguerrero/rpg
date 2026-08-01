import { randomUUID } from "node:crypto"
import { Client } from "pg"
import { hashPassword } from "better-auth/crypto"

const ownerEmail = process.env.BETTER_AUTH_OWNER_EMAIL?.trim().toLowerCase()
const ownerName = process.env.BETTER_AUTH_OWNER_NAME?.trim()
const ownerPassword = process.env.BETTER_AUTH_OWNER_PASSWORD

if (!ownerEmail || !ownerName || !ownerPassword) {
  throw new Error(
    "Set BETTER_AUTH_OWNER_EMAIL, BETTER_AUTH_OWNER_NAME, and BETTER_AUTH_OWNER_PASSWORD before provisioning.",
  )
}

if (ownerPassword.length < 8) {
  throw new Error("BETTER_AUTH_OWNER_PASSWORD must be at least 8 characters.")
}

const client = new Client({ connectionString: process.env.DATABASE_URL })

try {
  await client.connect()
  await client.query("BEGIN")

  const { rows } = await client.query('SELECT id FROM "user" LIMIT 1')
  if (rows.length > 0) {
    throw new Error(
      "Provisioning aborted: the database already contains a user. No data was changed.",
    )
  }

  const userId = randomUUID()
  const now = new Date()
  const passwordHash = await hashPassword(ownerPassword)

  await client.query(
    `INSERT INTO "user" (id, name, email, "emailVerified", "createdAt", "updatedAt")
     VALUES ($1, $2, $3, true, $4, $4)`,
    [userId, ownerName, ownerEmail, now],
  )

  await client.query(
    `INSERT INTO account (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
     VALUES ($1, $2, 'credential', $2, $3, $4, $4)`,
    [randomUUID(), userId, passwordHash, now],
  )

  await client.query("COMMIT")
  console.log("Owner account provisioned successfully.")
} catch (error) {
  await client.query("ROLLBACK").catch(() => {})
  throw error
} finally {
  await client.end()
}
