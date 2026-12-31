import { FormEvent, useEffect, useRef, useState } from 'react';
import { BOOKING, formatDate, formatTime } from '@/data/booking';

interface BookingDetailsProps {
  slot: Date;
  timeZone: string;
  use24Hours: boolean;
  onBack: () => void;
}

/** Collects the visitor's details, then hands a finished email to their email app. */
export default function BookingDetails({ slot, timeZone, use24Hours, onBack }: BookingDetailsProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [idea, setIdea] = useState('');
  const [isPrepared, setIsPrepared] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    headingRef.current?.focus();
  }, [isPrepared]);

  const describe = (zone: string) => `${formatDate(slot, zone)} at ${formatTime(slot, zone, use24Hours)} (${zone})`;

  const subject = `${BOOKING.title}: call request from ${name}`;
  const message = [
    'Hi CeloraIT team,',
    '',
    `I would like to start a project and book a ${BOOKING.minutes}-minute call on ${BOOKING.place}.`,
    '',
    `Time: ${describe(timeZone)}`,
    ...(timeZone === BOOKING.timeZone ? [] : [`Your time: ${describe(BOOKING.timeZone)}`]),
    `Name: ${name}`,
    `Email: ${email}`,
    ...(idea.trim() ? ['', 'About the project:', idea.trim()] : []),
  ].join('\r\n');
  const mailLink = `mailto:${BOOKING.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;

  const prepareEmail = (event: FormEvent) => {
    event.preventDefault();
    setIsPrepared(true);
    setIsCopied(false);
    const link = document.createElement('a');
    link.href = mailLink;
    link.click();
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(`To: ${BOOKING.email}\r\nSubject: ${subject}\r\n\r\n${message}`);
      setIsCopied(true);
    } catch {
      // The browser refused clipboard access: the address stays visible for writing by hand.
    }
  };

  if (isPrepared) {
    return (
      <div className="booking-details">
        <h2 ref={headingRef} tabIndex={-1}>
          One last step: send the email
        </h2>
        <p>
          Your email app should have opened with everything filled in. Press Send there, and we will reply to confirm your
          time with a {BOOKING.place} link.
        </p>
        <p>
          Nothing opened? Copy the details and send them to <strong>{BOOKING.email}</strong>.
        </p>
        <div className="booking-actions">
          <button type="button" className="booking-button" onClick={() => setIsPrepared(false)}>
            Back
          </button>
          <button type="button" className="booking-button" onClick={copyMessage}>
            <span aria-live="polite">{isCopied ? 'Copied' : 'Copy the details'}</span>
          </button>
          <a className="booking-button is-primary" href={mailLink}>
            Open the email again
          </a>
        </div>
      </div>
    );
  }

  return (
    <form className="booking-details" onSubmit={prepareEmail}>
      <h2 className="booking-hidden" ref={headingRef} tabIndex={-1}>
        Your details
      </h2>
      <label htmlFor="booking-name">Your name *</label>
      <input
        id="booking-name"
        autoComplete="name"
        maxLength={80}
        value={name}
        onChange={(event) => setName(event.target.value)}
        required
      />
      <label htmlFor="booking-email">Email address *</label>
      <input
        id="booking-email"
        type="email"
        autoComplete="email"
        maxLength={120}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />
      <label htmlFor="booking-idea">What would you like to build?</label>
      <textarea
        id="booking-idea"
        rows={4}
        maxLength={500}
        value={idea}
        onChange={(event) => setIdea(event.target.value)}
      />
      <div className="booking-actions">
        <button type="button" className="booking-button" onClick={onBack}>
          Back
        </button>
        <button type="submit" className="booking-button is-primary">
          Request this time
        </button>
      </div>
    </form>
  );
}
