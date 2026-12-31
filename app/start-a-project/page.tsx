import type { Metadata, Viewport } from 'next';
import dynamic from 'next/dynamic';
import { Inter } from 'next/font/google';
import { BOOKING } from '@/data/booking';
import './booking.css';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

// Open times depend on the visitor's clock and time zone, so the calendar is drawn in their browser.
const Booking = dynamic(() => import('@/components/booking/Booking'), {
  ssr: false,
  loading: () => (
    <div className="booking-page">
      <div className="booking-card" />
    </div>
  ),
});

export const metadata: Metadata = {
  title: 'Start a Project — CeloraIT',
  description: `Pick a time for a ${BOOKING.minutes}-minute ${BOOKING.place} call with the CeloraIT team about your project.`,
};

export const viewport: Viewport = {
  themeColor: '#111111',
  width: 'device-width',
  initialScale: 1,
};

export default function StartAProjectPage() {
  return (
    <main className={`booking ${inter.className}`}>
      <Booking />
      <noscript>
        The calendar needs JavaScript. You can also write to us at {BOOKING.email}.
      </noscript>
    </main>
  );
}
