'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Logo from '@/components/Logo';
import BookingDetails from '@/components/booking/BookingDetails';
import BookingIcon, { BookingIconName, GoogleMeetIcon } from '@/components/booking/BookingIcon';
import MonthPicker from '@/components/booking/MonthPicker';
import WeekGrid from '@/components/booking/WeekGrid';
import {
  addDays,
  BOOKING,
  dateKeyFormatter,
  formatDate,
  formatDay,
  formatTime,
  getOpenSlots,
  ordinalDay,
} from '@/data/booking';

type View = 'month' | 'week' | 'columns';

const VIEWS: { view: View; icon: BookingIconName; label: string }[] = [
  { view: 'month', icon: 'calendar', label: 'Month view' },
  { view: 'week', icon: 'grid', label: 'Week view' },
  { view: 'columns', icon: 'columns', label: 'Column view' },
];

export default function Booking() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const timesRef = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(() => new Date());
  const [width, setWidth] = useState(() => window.innerWidth);
  const [timeZone, setTimeZone] = useState(() => Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [use24Hours, setUse24Hours] = useState(false);
  const [pickedView, setPickedView] = useState<View>('month');
  const [pickedDay, setPickedDay] = useState('');
  const [slot, setSlot] = useState<Date | null>(null);

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    // Times that have become too soon drop off while the page stays open.
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => {
      window.removeEventListener('resize', onResize);
      window.clearInterval(timer);
    };
  }, []);

  const timeZones = useMemo(
    () => Array.from(new Set([timeZone, ...Intl.supportedValuesOf('timeZone')])).sort(),
    [timeZone]
  );
  const openSlots = useMemo(() => getOpenSlots(now, timeZone), [now, timeZone]);
  const openDays = useMemo(() => Array.from(openSlots.keys()), [openSlots]);
  const today = dateKeyFormatter(timeZone)(now);
  const lastDay = openDays[openDays.length - 1];

  // The picked day, or the next open one when that day is closed or out of range.
  const day = openDays.find((openDay) => openDay >= pickedDay) ?? lastDay;
  const dayIndex = openDays.indexOf(day);

  // The week and column views need more room than a phone has.
  const view = width < 900 ? 'month' : pickedView;
  const columnCount = Math.min(6, Math.floor((width - 340) / 180));
  const visibleDays =
    view === 'week'
      ? Array.from({ length: 7 }, (_, index) => addDays(day, index))
      : openDays.slice(dayIndex, dayIndex + columnCount);
  const lastVisibleDay = visibleDays[visibleDays.length - 1];

  const showEarlier = () =>
    setPickedDay(view === 'week' ? addDays(day, -7) : openDays[Math.max(0, dayIndex - columnCount)]);
  const showLater = () => setPickedDay(addDays(lastVisibleDay, 1));

  const pickDay = (picked: string) => {
    setPickedDay(picked);
    // On small screens the times sit below the calendar. Stay put when only the month changes.
    if (picked.slice(0, 7) === day.slice(0, 7)) {
      requestAnimationFrame(() => timesRef.current?.scrollIntoView({ block: 'nearest' }));
    }
  };

  const goBack = () => {
    setSlot(null);
    requestAnimationFrame(() => titleRef.current?.focus());
  };

  const info = (
    <div className="booking-info">
      <span className="booking-avatar">
        <Logo height={23} />
      </span>
      <p className="booking-host">{BOOKING.host}</p>
      <h1 className="booking-title" ref={titleRef} tabIndex={-1}>
        {BOOKING.title}
      </h1>
      <ul className="booking-facts">
        {slot && (
          <li className="booking-chosen">
            <BookingIcon name="calendar" />
            <span>
              {formatDate(slot, timeZone)}
              <br />
              {formatTime(slot, timeZone, use24Hours)}
            </span>
          </li>
        )}
        <li>
          <BookingIcon name="clock" />
          {BOOKING.minutes} min
        </li>
        <li>
          <GoogleMeetIcon />
          {BOOKING.place}
        </li>
        <li>
          <BookingIcon name="globe" />
          {slot ? (
            timeZone
          ) : (
            <select
              className="booking-zone"
              aria-label="Time zone"
              value={timeZone}
              onChange={(event) => setTimeZone(event.target.value)}
            >
              {timeZones.map((zone) => (
                <option key={zone}>{zone}</option>
              ))}
            </select>
          )}
        </li>
      </ul>
    </div>
  );

  const clockSwitch = (
    <div className="booking-switch" role="group" aria-label="Time format">
      <button type="button" aria-pressed={!use24Hours} onClick={() => setUse24Hours(false)}>
        12h
      </button>
      <button type="button" aria-pressed={use24Hours} onClick={() => setUse24Hours(true)}>
        24h
      </button>
    </div>
  );

  const viewSwitch = (
    <div className="booking-switch booking-views" role="group" aria-label="Calendar view">
      {VIEWS.map((item) => (
        <button
          key={item.view}
          type="button"
          aria-pressed={item.view === view}
          aria-label={item.label}
          title={item.label}
          onClick={() => setPickedView(item.view)}
        >
          <BookingIcon name={item.icon} />
        </button>
      ))}
    </div>
  );

  const monthPicker = <MonthPicker day={day} today={today} openDays={openDays} onPick={pickDay} />;

  const renderSlots = (openDay: string) => (
    <ul className="booking-slots">
      {openSlots.get(openDay)?.map((time) => (
        <li key={time.getTime()}>
          <button type="button" className="booking-slot" onClick={() => setSlot(time)}>
            {formatTime(time, timeZone, use24Hours)}
          </button>
        </li>
      ))}
    </ul>
  );

  if (slot || view === 'month') {
    return (
      <div className="booking-page">
        {!slot && viewSwitch}
        <div className={slot ? 'booking-card is-details' : 'booking-card'}>
          {info}
          {slot ? (
            <BookingDetails slot={slot} timeZone={timeZone} use24Hours={use24Hours} onBack={goBack} />
          ) : (
            <>
              {monthPicker}
              <div className="booking-times" ref={timesRef}>
                <div className="booking-times-head">
                  <h2 aria-live="polite">
                    {formatDay(day, { weekday: 'short' })} <span>{ordinalDay(day)}</span>
                  </h2>
                  {clockSwitch}
                </div>
                {renderSlots(day)}
              </div>
            </>
          )}
        </div>
        <Link href="/" className="booking-home" aria-label="CeloraIT home">
          CeloraIT
        </Link>
      </div>
    );
  }

  const isOneYear = day.slice(0, 4) === lastVisibleDay.slice(0, 4);
  const formatShort = (date: string) => formatDay(date, { month: 'short', day: 'numeric' });

  return (
    <div className="booking-wide">
      <aside className="booking-side">
        {info}
        {monthPicker}
      </aside>

      <section className="booking-range">
        <header className="booking-range-head">
          <h2 aria-live="polite">
            {formatShort(day)}
            {!isOneYear && <span>, {day.slice(0, 4)}</span>} - {formatShort(lastVisibleDay)}
            <span>, {lastVisibleDay.slice(0, 4)}</span>
          </h2>
          <button
            type="button"
            className="booking-arrow"
            onClick={showEarlier}
            disabled={dayIndex === 0}
            aria-label="Earlier days"
          >
            <BookingIcon name="previous" />
          </button>
          <button
            type="button"
            className="booking-arrow"
            onClick={showLater}
            disabled={lastVisibleDay >= lastDay}
            aria-label="Later days"
          >
            <BookingIcon name="next" />
          </button>
          {clockSwitch}
          {viewSwitch}
        </header>

        {view === 'week' ? (
          <WeekGrid
            days={visibleDays}
            today={today}
            now={now}
            openSlots={openSlots}
            timeZone={timeZone}
            use24Hours={use24Hours}
            onPick={setSlot}
          />
        ) : (
          <div className="booking-columns" style={{ gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))` }}>
            {visibleDays.map((openDay) => (
              <div key={openDay}>
                <h3 className={openDay === today ? 'is-today' : undefined}>
                  {formatDay(openDay, { weekday: 'short' })} <b>{ordinalDay(openDay)}</b>,{' '}
                  {formatDay(openDay, { month: 'short' })}
                </h3>
                {renderSlots(openDay)}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
