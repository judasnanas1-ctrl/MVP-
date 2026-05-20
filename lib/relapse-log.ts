export const RELAPSE_LOG_STORAGE_KEY = "relapseLog"

export interface RelapseEntry {
  id: string
  trigger: string
  occurredAt: string
  streakDays: number
  streakHours: number
  streakMinutes: number
}

export function loadRelapses(): RelapseEntry[] {
  if (typeof window === "undefined") return []
  const saved = localStorage.getItem(RELAPSE_LOG_STORAGE_KEY)
  if (!saved) return []
  try {
    return JSON.parse(saved) as RelapseEntry[]
  } catch {
    return []
  }
}

export function saveRelapse(
  entry: Omit<RelapseEntry, "id">
): RelapseEntry {
  const newEntry: RelapseEntry = { ...entry, id: Date.now().toString() }
  const entries = [...loadRelapses(), newEntry]
  localStorage.setItem(RELAPSE_LOG_STORAGE_KEY, JSON.stringify(entries))
  return newEntry
}

export function getRelapsesSorted(): RelapseEntry[] {
  return loadRelapses().sort(
    (a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
  )
}

export function formatRelapseDate(iso: string): string {
  return new Date(iso).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function formatStreakBeforeRelapse(entry: RelapseEntry): string {
  const parts: string[] = []
  if (entry.streakDays > 0) parts.push(`${entry.streakDays} j`)
  if (entry.streakHours > 0) parts.push(`${entry.streakHours} h`)
  if (entry.streakMinutes > 0 || parts.length === 0) parts.push(`${entry.streakMinutes} min`)
  return parts.join(" ")
}
