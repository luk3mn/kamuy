const MONTHS_PT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const WEEKDAY_PT = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export function dateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function fromKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function daysAgo(n: number, base: Date = new Date()): string {
  return dateKey(addDays(base, -n));
}

/** Monday-based start of the current week. */
export function startOfWeek(base: Date = new Date()): Date {
  const day = base.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  return addDays(base, diff);
}

export function lastNDays(n: number, base: Date = new Date()): string[] {
  return Array.from({ length: n }, (_, i) => daysAgo(n - 1 - i, base));
}

export function shortDate(key: string): string {
  const date = fromKey(key);
  return `${date.getDate()} ${MONTHS_PT[date.getMonth()]}`;
}

export function weekdayLetter(key: string): string {
  return WEEKDAY_PT[fromKey(key).getDay()];
}

export function relativeDay(key: string): string {
  const today = dateKey();
  if (key === today) return 'Hoje';
  if (key === daysAgo(1)) return 'Ontem';
  return shortDate(key);
}

export function isToday(key: string | null | undefined): boolean {
  return key === dateKey();
}

export function greeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('pt-BR').format(value);
}
