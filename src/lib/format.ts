/**
 * Number and date formatting in plain code, always US English and UTC.
 *
 * `toLocaleString` and friends make the browser load its locale data on first
 * use. That took ~35ms on a desktop, several times that on a phone, inside
 * the one task that hydrates the page, to add a comma. Use these in anything
 * that runs while a page loads.
 */
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

/** 2148 → "2,148" */
export const grouped = (n: number) =>
  String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',')

/** 181900 → "181.9k" */
export const compact = (n: number) => {
  if (n < 1000) return String(n)
  // From 999,950 up, rounding to one decimal would give "1000k".
  const [size, unit] = n < 999_950 ? [1000, 'k'] : [1_000_000, 'm']
  return `${Math.round((n / size) * 10) / 10}${unit}`
}

/** "Oct 2" */
export const monthDay = (iso: string) => {
  const date = new Date(iso)
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`
}

/** "Oct 2, 2026" */
export const fullDate = (iso: string) =>
  `${monthDay(iso)}, ${new Date(iso).getUTCFullYear()}`

/** "Oct 2026" */
export const monthYear = (iso: string) => {
  const date = new Date(iso)
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`
}

/** "today", "yesterday", "5 days ago", "last month", "2 years ago" */
export const relativeDate = (iso: string, now = Date.now()) => {
  const days = Math.floor((now - new Date(iso).getTime()) / 86_400_000)
  if (days < 1) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 30) return `${days} days ago`
  const [n, unit] =
    days < 365
      ? [Math.floor(days / 30), 'month']
      : [Math.floor(days / 365), 'year']
  return n === 1 ? `last ${unit}` : `${n} ${unit}s ago`
}
