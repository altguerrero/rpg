export function assertOwnedEntity(entityPlayerId: number, authenticatedPlayerId: number) {
  if (entityPlayerId !== authenticatedPlayerId) throw new Error('Training entity not found.')
}
