/** A local calendar day in the form YYYY-MM-DD. */
export type DateKey = string

const LOCALE = 'en-US'

export function toKey(d: Date): DateKey {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function fromKey(key: DateKey): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const todayKey = (): DateKey => toKey(new Date())

export function addDays(key: DateKey, n: number): DateKey {
  const d = fromKey(key)
  d.setDate(d.getDate() + n)
  return toKey(d)
}

export function isValidKey(key: string | undefined): key is DateKey {
  return !!key && /^\d{4}-\d{2}-\d{2}$/.test(key) && toKey(fromKey(key)) === key
}

/** "Today", "Tomorrow", "Yesterday" or null. */
export function relativeLabel(key: DateKey): string | null {
  const today = todayKey()
  if (key === today) return 'Today'
  if (key === addDays(today, 1)) return 'Tomorrow'
  if (key === addDays(today, -1)) return 'Yesterday'
  return null
}

export function formatLong(key: DateKey): string {
  return fromKey(key).toLocaleDateString(LOCALE, { weekday: 'long', month: 'long', day: 'numeric' })
}

export function formatShort(key: DateKey): string {
  const d = fromKey(key)
  const sameYear = d.getFullYear() === new Date().getFullYear()
  return d.toLocaleDateString(LOCALE, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: sameYear ? undefined : 'numeric',
  })
}

export function formatMonth(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' })
}
