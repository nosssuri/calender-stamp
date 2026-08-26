export const TIME_ZONE = "Asia/Tokyo";

const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE = /^\d{4}-\d{2}$/;

const MS_PER_DAY = 86_400_000;

/** Asia/Tokyo での「今日」を YYYY-MM-DD で返す。サーバーの TZ に依存しない。 */
export function today(): string {
  return dateFormatter.format(new Date());
}

export function isDateString(value: string): boolean {
  return DATE_RE.test(value) && toDayNumber(value) !== null;
}

export function isMonthString(value: string): boolean {
  return MONTH_RE.test(value) && Number(value.slice(5, 7)) >= 1 && Number(value.slice(5, 7)) <= 12;
}

/** YYYY-MM-DD → 1970-01-01 からの日数。不正な日付（2月30日など）は null。 */
export function toDayNumber(date: string): number | null {
  const [y, m, d] = date.split("-").map(Number);
  const ms = Date.UTC(y, m - 1, d);
  const back = new Date(ms);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== m - 1 || back.getUTCDate() !== d) {
    return null;
  }
  return ms / MS_PER_DAY;
}

export function fromDayNumber(dayNumber: number): string {
  return new Date(dayNumber * MS_PER_DAY).toISOString().slice(0, 10);
}

export function addDays(date: string, days: number): string {
  const n = toDayNumber(date);
  if (n === null) throw new Error(`invalid date: ${date}`);
  return fromDayNumber(n + days);
}

export function monthOf(date: string): string {
  return date.slice(0, 7);
}

export function addMonths(month: string, delta: number): string {
  const y = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7));
  const total = y * 12 + (m - 1) + delta;
  const ny = Math.floor(total / 12);
  const nm = total - ny * 12 + 1;
  return `${String(ny).padStart(4, "0")}-${String(nm).padStart(2, "0")}`;
}

export function daysInMonth(month: string): number {
  const y = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7));
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export function monthStart(month: string): string {
  return `${month}-01`;
}

export function monthEnd(month: string): string {
  return `${month}-${String(daysInMonth(month)).padStart(2, "0")}`;
}

export function monthLabel(month: string): string {
  return `${Number(month.slice(0, 4))}年${Number(month.slice(5, 7))}月`;
}

export type CalendarCell = { date: string; day: number } | null;

/** 月曜始まりの 7 列グリッド。前後の余白は null。 */
export function buildMonthGrid(month: string): CalendarCell[] {
  const first = toDayNumber(monthStart(month));
  if (first === null) throw new Error(`invalid month: ${month}`);
  // 1970-01-01 は木曜。月曜始まりのオフセットに直す。
  const leading = (((first + 3) % 7) + 7) % 7;
  const total = daysInMonth(month);
  const cells: CalendarCell[] = Array.from({ length: leading }, () => null);
  for (let day = 1; day <= total; day += 1) {
    cells.push({ date: `${month}-${String(day).padStart(2, "0")}`, day });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export const WEEKDAY_LABELS = ["月", "火", "水", "木", "金", "土", "日"] as const;
