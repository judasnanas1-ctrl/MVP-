export const DAY_COUNTER_STORAGE_KEY = "dayCounter"

export interface DayCounterData {
  startDate: string
  isRunning: boolean
}

export function loadDayCounter(): DayCounterData | null {
  if (typeof window === "undefined") return null
  const saved = localStorage.getItem(DAY_COUNTER_STORAGE_KEY)
  if (!saved) return null
  try {
    const data = JSON.parse(saved) as DayCounterData
    if (!data.startDate || typeof data.isRunning !== "boolean") return null
    return data
  } catch {
    return null
  }
}

export function saveDayCounter(data: DayCounterData): void {
  localStorage.setItem(DAY_COUNTER_STORAGE_KEY, JSON.stringify(data))
}

export function clearDayCounter(): void {
  localStorage.removeItem(DAY_COUNTER_STORAGE_KEY)
}

export interface ElapsedTime {
  days: number
  hours: number
  minutes: number
}

export function getElapsedTime(startDate: Date, now = new Date()): ElapsedTime {
  const diffMs = Math.max(0, now.getTime() - startDate.getTime())
  const totalMinutes = Math.floor(diffMs / 60_000)
  const days = Math.floor(totalMinutes / (60 * 24))
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60)
  const minutes = totalMinutes % 60
  return { days, hours, minutes }
}
