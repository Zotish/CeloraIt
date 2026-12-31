'use client';

import dynamic from 'next/dynamic';

// Open times depend on the visitor's clock and time zone, so the calendar is drawn in their browser.
const BookingLoader = dynamic(() => import('@/components/booking/Booking'), {
  ssr: false,
  loading: () => (
    <div className="booking-page">
      <div className="booking-card" />
    </div>
  ),
});

export default BookingLoader;
