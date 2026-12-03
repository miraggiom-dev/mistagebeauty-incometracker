/**
 * Business calendar for Mistage Beauty.
 * A working week always runs Tuesday through Saturday and is never split
 * when it crosses a calendar-month boundary. Sunday and Monday are off days.
 */
export type DateKey = `${number}-${number}-${number}`;

const toLocalDate = (dateKey: string): Date => {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
};

const toDateKey = (date: Date): DateKey => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}` as DateKey;
};

/** Returns the Tuesday on or before the supplied date. */
export function getWorkWeekStart(dateKey: string): DateKey {
  const date = toLocalDate(dateKey);
  const daysSinceTuesday = (date.getDay() - 2 + 7) % 7;
  date.setDate(date.getDate() - daysSinceTuesday);
  return toDateKey(date);
}

/** Returns the Saturday belonging to the same Tuesday–Saturday work week. */
export function getWorkWeekEnd(dateKey: string): DateKey {
  const start = toLocalDate(getWorkWeekStart(dateKey));
  start.setDate(start.getDate() + 4);
  return toDateKey(start);
}

/** Returns all five working dates for the week containing dateKey. */
export function getWorkWeekDates(dateKey: string): DateKey[] {
  const start = toLocalDate(getWorkWeekStart(dateKey));
  return Array.from({ length: 5 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return toDateKey(date);
  });
}

/** True only for Tuesday through Saturday. */
export function isWorkingDay(dateKey: string): boolean {
  const day = toLocalDate(dateKey).getDay();
  return day >= 2 && day <= 6;
}

/** Calendar-month membership is based on the transaction date, not week start. */
export function belongsToMonth(dateKey: string, monthKey: string): boolean {
  return dateKey.slice(0, 7) === monthKey;
}
