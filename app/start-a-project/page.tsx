import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import BookingLoader from '@/components/booking/BookingLoader';
import { BOOKING } from '@/data/booking';
import './booking.css';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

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
      <BookingLoader />
      <noscript>
        The calendar needs JavaScript. You can also write to us at {BOOKING.email}.
      </noscript>
    </main>
  );
}
