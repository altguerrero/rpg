import 'server-only'

import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { player } from '@/lib/db/schema'
import { requireOwnerSession } from '@/lib/auth'
export { assertOwnedEntity } from '@/lib/training-security'

export async function requireOwnedPlayer() {
  const session = await requireOwnerSession()
  const [ownedPlayer] = await db
    .select()
    .from(player)
    .where(eq(player.ownerUserId, session.user.id))
  if (!ownedPlayer) throw new Error('No training profile belongs to this account.')
  return ownedPlayer
}
