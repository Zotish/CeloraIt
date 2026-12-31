/** Everything about the "Start a Project" call that the team may want to change. */
export const BOOKING = {
  title: 'Start a Project',
  host: 'Team CeloraIT',
  email: 'info@celorait.com',
  minutes: 40,
  place: 'Google Meet',

  // Working hours, in Bangladesh time. Bangladesh has no daylight saving, so the offset is fixed.
  timeZone: 'Asia/Dhaka',
  utcOffsetHours: 6,
  opensAtHour: 9,
  closesAtHour: 18,
  closedWeekdays: [5], // 0 is Sunday, so 5 is Friday

  // How soon, and how far ahead, a visitor can pick a time.
  noticeHours: 12,
  daysAhead: 60,
};

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** The date in a time zone, written as YYYY-MM-DD. */
export function dateKeyFormatter(timeZone: string) {
  const format = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });
  return (date: Date) => {
    const parts = Object.fromEntries(format.formatToParts(date).map(({ type, value }) => [type, value]));
    return `${parts.year}-${parts.month}-${parts.day}`;
  };
}

/** Every open start time, grouped by its date in the visitor's own time zone. */
export function getOpenSlots(now: Date, visitorTimeZone: string): Map<string, Date[]> {
  const toDateKey = dateKeyFormatter(visitorTimeZone);
  const offset = BOOKING.utcOffsetHours * HOUR;
  const today = Math.floor((now.getTime() + offset) / DAY) * DAY - offset;
  const earliest = now.getTime() + BOOKING.noticeHours * HOUR;
  const slots = new Map<string, Date[]>();

  for (let day = 0; day <= BOOKING.daysAhead; day++) {
    const midnight = today + day * DAY;
    const weekday = new Date(midnight + offset).getUTCDay();
    if (BOOKING.closedWeekdays.includes(weekday)) continue;

    const closes = midnight + BOOKING.closesAtHour * HOUR;
    const length = BOOKING.minutes * MINUTE;
    for (let start = midnight + BOOKING.opensAtHour * HOUR; start + length <= closes; start += length) {
      if (start < earliest) continue;
      const slot = new Date(start);
      const key = toDateKey(slot);
      slots.set(key, [...(slots.get(key) ?? []), slot]);
    }
  }

  return slots;
}

/** Moves a date written as YYYY-MM-DD forward or back. */
export function addDays(dateKey: string, days: number) {
  return new Date(Date.parse(`${dateKey}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);
}

/** How many minutes after midnight a moment is, in the given time zone. */
export function minutesIntoDay(date: Date, timeZone: string) {
  const [hours, minutes] = formatTime(date, timeZone, true).split(':').map(Number);
  return hours * 60 + minutes;
}

/** Formats a date written as YYYY-MM-DD, which belongs to no particular time zone. */
export function formatDay(dateKey: string, options: Intl.DateTimeFormatOptions) {
  return new Date(`${dateKey}T00:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', ...options });
}

/** "2nd" for 2027-01-02. */
export function ordinalDay(dateKey: string) {
  const day = Number(dateKey.slice(8));
  const isTeen = day > 10 && day < 14;
  return `${day}${(!isTeen && ['', 'st', 'nd', 'rd'][day % 10]) || 'th'}`;
}

/** "9:00am" or "09:00", in the given time zone. */
export function formatTime(date: Date, timeZone: string, use24Hours: boolean) {
  if (use24Hours) {
    return date.toLocaleTimeString('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  }
  return date
    .toLocaleTimeString('en-US', { timeZone, hour: 'numeric', minute: '2-digit', hour12: true })
    .replace(/\s/g, '')
    .toLowerCase();
}

/** "Saturday, January 2, 2027", in the given time zone. */
export function formatDate(date: Date, timeZone: string) {
  return date.toLocaleDateString('en-US', {
    timeZone,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}
