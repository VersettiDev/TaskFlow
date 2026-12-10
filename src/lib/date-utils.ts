const MONTHS_PT_SHORT = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

/**
 * Converte uma data ISO ("YYYY-MM-DD") para o padrão exibido nos cards ("05 nov, 2026").
 */
export function formatDisplayDate(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;

  const [yearStr, monthStr, dayStr] = parts;
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;
  const day = Number(dayStr);

  if (
    Number.isNaN(year) ||
    Number.isNaN(monthIndex) ||
    Number.isNaN(day) ||
    monthIndex < 0 ||
    monthIndex > 11
  ) {
    return isoDate;
  }

  const paddedDay = String(day).padStart(2, "0");
  return `${paddedDay} ${MONTHS_PT_SHORT[monthIndex]}, ${year}`;
}

/**
 * Converte texto exibido ("05 nov, 2026") para ISO ("YYYY-MM-DD") caso não exista dueDateISO salvo.
 */
export function parseDisplayDateToISO(
  displayDate: string,
  fallback = "",
): string {
  const match = displayDate
    .trim()
    .toLowerCase()
    .match(/^(\d{1,2})\s+([a-z]{3}),?\s+(\d{4})$/);

  if (!match) {
    return fallback;
  }

  const day = match[1].padStart(2, "0");
  const monthIdx = MONTHS_PT_SHORT.indexOf(match[2]);
  const year = match[3];

  if (monthIdx === -1) {
    return fallback;
  }

  const month = String(monthIdx + 1).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Valida o dia civil sem conversões UTC ou normalização de datas impossíveis. */
export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return (
    year > 0 && month >= 1 && month <= 12 && day >= 1 && day <= days[month - 1]
  );
}

export function localDateToISO(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function dateFromISO(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(12, 0, 0, 0);
  return date;
}

export function addDaysISO(iso: string, days: number): string {
  const date = dateFromISO(iso);
  date.setDate(date.getDate() + days);
  return localDateToISO(date);
}
