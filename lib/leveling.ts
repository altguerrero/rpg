export const RANKS = [
  "Novice",
  "Apprentice",
  "Adept",
  "Scholar",
  "Warrior",
  "Veteran",
  "Champion",
  "Master",
  "Grandmaster",
  "Legend",
] as const

/** XP required to go from `level` to `level + 1` */
export function xpForNextLevel(level: number) {
  return level * 100
}

/** Total cumulative XP required to reach `level` */
export function totalXpForLevel(level: number) {
  // sum of 100 * (1 + 2 + ... + (level - 1))
  return (100 * (level - 1) * level) / 2
}

export interface LevelInfo {
  level: number
  rank: string
  currentLevelXp: number
  nextLevelXp: number
  progress: number // 0..1 within current level
}

export function getLevelInfo(xp: number): LevelInfo {
  let level = 1
  while (totalXpForLevel(level + 1) <= xp) level++
  const currentLevelXp = xp - totalXpForLevel(level)
  const nextLevelXp = xpForNextLevel(level)
  const rankIndex = Math.min(Math.floor((level - 1) / 3), RANKS.length - 1)
  return {
    level,
    rank: RANKS[rankIndex],
    currentLevelXp,
    nextLevelXp,
    progress: Math.min(currentLevelXp / nextLevelXp, 1),
  }
}

export function attributeRank(value: number) {
  if (value >= 200) return "S"
  if (value >= 120) return "A"
  if (value >= 70) return "B"
  if (value >= 35) return "C"
  if (value >= 10) return "D"
  return "E"
}
