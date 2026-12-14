const dateFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  month: "short",
  year: "numeric"
});

const shortDateFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric"
});

const numberFormatter = new Intl.NumberFormat("ru-RU");

const MS_PER_MINUTE = 60 * 1000;
const MS_PER_DAY = 24 * 60 * MS_PER_MINUTE;

export function parseDateOnly(value) {
  if (!value) return null;
  const parsed = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatDateOnly(value) {
  const parsed = parseDateOnly(value);
  return parsed ? dateFormatter.format(parsed) : "—";
}

export function formatDateNumeric(value) {
  const parsed = parseDateOnly(value);
  return parsed ? shortDateFormatter.format(parsed) : "—";
}

export function formatNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? numberFormatter.format(number) : "—";
}

// локальная дата, а не UTC: toISOString сам по себе сдвигает день
export function todayIso() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * MS_PER_MINUTE).toISOString().slice(0, 10);
}

export function addDaysIso(days) {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const date = new Date(now.getTime() - offset * MS_PER_MINUTE + days * MS_PER_DAY);
  return date.toISOString().slice(0, 10);
}

export function daysUntil(value) {
  const target = parseDateOnly(value);
  if (!target) return null;
  const today = parseDateOnly(todayIso());
  return Math.round((target.getTime() - today.getTime()) / MS_PER_DAY);
}

export function deadlineLabel(value) {
  const days = daysUntil(value);
  if (days === null) return "—";
  if (days < 0) return `Просрочено на ${Math.abs(days)} дн.`;
  if (days === 0) return "Сегодня";
  if (days === 1) return "Завтра";
  return `Через ${days} дн.`;
}
