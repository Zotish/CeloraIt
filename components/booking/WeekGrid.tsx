import { useEffect, useRef } from 'react';
import { formatDay, formatTime, minutesIntoDay, ordinalDay, BOOKING } from '@/data/booking';

const HOURS = Array.from({ length: 23 }, (_, index) => index + 1);
const HOUR_HEIGHT = 58;

const toPixels = (minutes: number) => (minutes / 60) * HOUR_HEIGHT;

interface WeekGridProps {
  days: string[];
  today: string;
  now: Date;
  openSlots: Map<string, Date[]>;
  timeZone: string;
  use24Hours: boolean;
  onPick: (slot: Date) => void;
}

/** Seven days side by side: open times are clear, everything else is hatched. */
export default function WeekGrid({ days, today, now, openSlots, timeZone, use24Hours, onPick }: WeekGridProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const currentMinutes = minutesIntoDay(now, timeZone);

  const firstDayWithSlots = days.find((day) => openSlots.has(day));
  const firstSlot = firstDayWithSlots && openSlots.get(firstDayWithSlots)?.[0];
  const firstMinutes = firstSlot ? minutesIntoDay(firstSlot, timeZone) : 0;

  // Start just above the first open time instead of at midnight.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: toPixels(firstMinutes - 60) });
  }, [firstMinutes]);

  return (
    <div className="booking-week" ref={scrollRef} tabIndex={-1}>
      <div className="booking-week-head">
        <span />
        {days.map((day) => (
          <span key={day} className={day === today ? 'is-today' : undefined}>
            {formatDay(day, { weekday: 'short' })} <b>{ordinalDay(day)}</b>
          </span>
        ))}
      </div>

      <div className="booking-week-grid" style={{ height: toPixels(24 * 60) }}>
        <div className="booking-week-hours" aria-hidden="true">
          {HOURS.filter((hour) => Math.abs(hour * 60 - currentMinutes) > 14).map((hour) => (
            <span key={hour} style={{ top: toPixels(hour * 60) }}>
              {formatTime(new Date(Date.UTC(2000, 0, 1, hour)), 'UTC', use24Hours)}
            </span>
          ))}
        </div>

        {days.map((day) => (
          <div key={day} className="booking-week-day">
            {openSlots.get(day)?.map((slot) => {
              const time = formatTime(slot, timeZone, use24Hours);
              return (
                <button
                  key={slot.getTime()}
                  type="button"
                  className="booking-week-slot"
                  style={{ top: toPixels(minutesIntoDay(slot, timeZone)), height: toPixels(BOOKING.minutes) }}
                  onClick={() => onPick(slot)}
                  aria-label={`${formatDay(day, { weekday: 'long', month: 'long', day: 'numeric' })}, ${time}`}
                >
                  {time}
                </button>
              );
            })}
          </div>
        ))}

        <div className="booking-week-lines" style={{ backgroundSize: `100% ${HOUR_HEIGHT}px` }} />
        <div className="booking-week-now" style={{ top: toPixels(currentMinutes) }} aria-hidden="true">
          <span>{formatTime(now, timeZone, use24Hours)}</span>
        </div>
      </div>
    </div>
  );
}
