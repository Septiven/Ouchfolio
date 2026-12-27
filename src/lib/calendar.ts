/** Months are counted from the first one with a price: index 0 is August 2010. */
const FIRST_YEAR = 2010;
const FIRST_MONTH = 7;

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

interface CalendarMonth {
  year: number;
  /** From 0 (January) to 11 (December). */
  month: number;
}

export function monthAt(index: number): CalendarMonth {
  const months = FIRST_MONTH + index;
  return { year: FIRST_YEAR + Math.floor(months / 12), month: months % 12 };
}

export function monthIndex({ year, month }: CalendarMonth): number {
  return (year - FIRST_YEAR) * 12 + month - FIRST_MONTH;
}

/** For example "2018-01". */
export function toIsoMonth(index: number): string {
  const { year, month } = monthAt(index);
  return `${year}-${String(month + 1).padStart(2, "0")}`;
}

/** Reads "2018-01", or returns undefined when the text is not a month. */
export function parseIsoMonth(text: string): number | undefined {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(text);
  return match ? monthIndex({ year: Number(match[1]), month: Number(match[2]) - 1 }) : undefined;
}

/** For example "January 2018". */
export function formatMonth(index: number): string {
  const { year, month } = monthAt(index);
  return `${MONTH_NAMES[month]} ${year}`;
}

/** For example "Jan 2018". */
export function formatShortMonth(index: number): string {
  const { year, month } = monthAt(index);
  return `${MONTH_NAMES[month].slice(0, 3)} ${year}`;
}

/** Turns "2026-05-23" into "23 May 2026". */
export function formatDay(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return `${day} ${MONTH_NAMES[month - 1]} ${year}`;
}
