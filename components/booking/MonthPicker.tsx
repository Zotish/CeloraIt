import BookingIcon from '@/components/booking/BookingIcon';
import { formatDay } from '@/data/booking';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** The days of a month such as "2027-01", with empty cells before the 1st. */
function getMonthCells(month: string): (string | null)[] {
  const [year, monthNumber] = month.split('-').map(Number);
  const blanks = new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay();
  const length = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const days = Array.from({ length }, (_, index) => `${month}-${String(index + 1).padStart(2, '0')}`);
  return [...Array<null>(blanks).fill(null), ...days];
}

interface MonthPickerProps {
  day: string;
  today: string;
  openDays: string[];
  onPick: (day: string) => void;
}

export default function MonthPicker({ day, today, openDays, onPick }: MonthPickerProps) {
  const month = day.slice(0, 7);
  const months = Array.from(new Set(openDays.map((openDay) => openDay.slice(0, 7))));
  const monthIndex = months.indexOf(month);

  // The first of a month always resolves to that month's first open day.
  const showMonth = (index: number) => onPick(`${months[index]}-01`);

  return (
    <div className="booking-calendar">
      <div className="booking-month">
        <h2 aria-live="polite">
          {formatDay(day, { month: 'long' })} <span>{month.slice(0, 4)}</span>
        </h2>
        <button
          type="button"
          className="booking-arrow"
          onClick={() => showMonth(monthIndex - 1)}
          disabled={monthIndex === 0}
          aria-label="Previous month"
        >
          <BookingIcon name="previous" />
        </button>
        <button
          type="button"
          className="booking-arrow"
          onClick={() => showMonth(monthIndex + 1)}
          disabled={monthIndex === months.length - 1}
          aria-label="Next month"
        >
          <BookingIcon name="next" />
        </button>
      </div>

      <div className="booking-weekdays" aria-hidden="true">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday}>{weekday}</span>
        ))}
      </div>

      <div className="booking-days">
        {getMonthCells(month).map((cell, index) =>
          cell ? (
            <button
              key={cell}
              type="button"
              className={cell === today ? 'booking-day is-today' : 'booking-day'}
              onClick={() => onPick(cell)}
              disabled={!openDays.includes(cell)}
              aria-pressed={cell === day}
              aria-label={formatDay(cell, { weekday: 'long', month: 'long', day: 'numeric' })}
            >
              {Number(cell.slice(8))}
            </button>
          ) : (
            <span key={`blank-${index}`} />
          )
        )}
      </div>
    </div>
  );
}
