const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-10" → "Oct 2026". */
export function formatMonth(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  if (!y || !m || m < 1 || m > 12) throw new Error(`Bad month: ${ym}`);
  return `${MONTHS[m - 1]} ${y}`;
}

/** "Oct 2025 – present", "May – Aug 2026", "Oct 2026". */
export function formatRange(start: string, end?: string): string {
  if (!end) return formatMonth(start);
  if (end === 'present') return `${formatMonth(start)} – present`;
  const [sy] = start.split('-');
  const [ey] = end.split('-');
  if (sy === ey) return `${formatMonth(start).split(' ')[0]} – ${formatMonth(end)}`;
  return `${formatMonth(start)} – ${formatMonth(end)}`;
}

/** "2026-06-01T22:01:01Z" → "Jun 1, 2026" (UTC, so builds are deterministic). */
export function formatDay(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) throw new Error(`Bad date: ${iso}`);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}
