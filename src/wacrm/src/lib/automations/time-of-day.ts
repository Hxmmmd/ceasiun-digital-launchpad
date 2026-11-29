export const LEGACY_CONDITION_TIMEZONE = 'UTC'

export function isValidTimeZone(timeZone: unknown): timeZone is string {
  if (typeof timeZone !== 'string' || timeZone.trim() === '') return false
  try {
    new Intl.DateTimeFormat('en-US', { timeZone })
    return true
  } catch {
    return false
  }
}

export function minutesInTimeZone(now: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0) % 24
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0)
  return hour * 60 + minute
}

function parseClock(s: string): number {
  const [h, m] = s.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

export function isWithinTimeWindow(
  window: string | undefined,
  now: Date,
  timeZone: string | undefined,
): boolean {
  const [from, to] = (window ?? '').split('-')
  if (!from || !to) return false
  const zone = timeZone ?? LEGACY_CONDITION_TIMEZONE
  if (!isValidTimeZone(zone)) return false
  const mins = minutesInTimeZone(now, zone)
  const f = parseClock(from)
  const t = parseClock(to)
  return f <= t ? mins >= f && mins < t : mins >= f || mins < t
}

const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
}

export function isWithinBusinessHours(
  window: string | undefined,
  now: Date,
  timeZone: string | undefined,
  daysOfWeek: unknown,
): boolean {
  if (!Array.isArray(daysOfWeek) || daysOfWeek.length === 0 || !isValidClockWindow(window) || !isWithinTimeWindow(window, now, timeZone)) return false
  if (daysOfWeek.some((day) => !Number.isInteger(day) || day < 0 || day > 6)) return false
  const zone = timeZone ?? LEGACY_CONDITION_TIMEZONE
  const weekdayLabel = new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'short' }).format(now)
  const weekday = WEEKDAY_INDEX[weekdayLabel]
  if (weekday === undefined) return false

  const [from, to] = (window ?? '').split('-')
  const start = parseClock(from)
  const end = parseClock(to)
  const minute = minutesInTimeZone(now, zone)
  // For overnight ranges, early-morning time belongs to the day the range began.
  const businessDay = start > end && minute < end ? (weekday + 6) % 7 : weekday
  return daysOfWeek.includes(businessDay)
}

function isValidClockWindow(window: string | undefined): boolean {
  if (typeof window !== 'string') return false
  const match = /^(\d{2}):(\d{2})-(\d{2}):(\d{2})$/.exec(window)
  if (!match) return false
  const [, startHour, startMinute, endHour, endMinute] = match.map(Number)
  return startHour <= 23 && startMinute <= 59 && endHour <= 23 && endMinute <= 59
}

export function browserTimeZone(): string {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
    return isValidTimeZone(zone) ? zone : LEGACY_CONDITION_TIMEZONE
  } catch {
    return LEGACY_CONDITION_TIMEZONE
  }
}

export function listTimeZones(current?: string): string[] {
  const supported =
    typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : []
  const zones = new Set<string>([LEGACY_CONDITION_TIMEZONE, ...supported])
  if (current && isValidTimeZone(current)) zones.add(current)
  return [...zones]
}

export function withConditionTimezone(
  stepConfig: Record<string, unknown>,
  timeZone: string,
): Record<string, unknown> {
  if (!['time_of_day', 'business_hours'].includes(String(stepConfig.subject)) || stepConfig.timezone) return stepConfig
  return { ...stepConfig, timezone: timeZone }
}

export function editConditionConfig(
  current: Record<string, unknown>,
  patch: Record<string, unknown>,
  timeZone: string,
): Record<string, unknown> {
  return withConditionTimezone({ ...current, ...patch }, timeZone)
}
