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
export function parseDisplayDateToISO(displayDate: string): string {
  const match = displayDate
    .trim()
    .toLowerCase()
    .match(/^(\d{1,2})\s+([a-z]{3}),?\s+(\d{4})$/);

  if (!match) {
    return "2026-12-15";
  }

  const day = match[1].padStart(2, "0");
  const monthIdx = MONTHS_PT_SHORT.indexOf(match[2]);
  const year = match[3];

  if (monthIdx === -1) {
    return "2026-12-15";
  }

  const month = String(monthIdx + 1).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
