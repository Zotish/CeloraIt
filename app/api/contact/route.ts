import { NextResponse } from 'next/server';
import { CONTACT_LIMITS } from '@/data/contact';

type Field = keyof typeof CONTACT_LIMITS;

const FIELDS = Object.keys(CONTACT_LIMITS) as Field[];
const MAX_BODY_LENGTH = 20_000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

/** Returns only the known fields as trimmed text, or null when any of them is not acceptable. */
function readInquiry(text: string): Record<Field, string> | null {
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof body !== 'object' || body === null) return null;

  const inquiry = {} as Record<Field, string>;
  for (const field of FIELDS) {
    const value = (body as Record<string, unknown>)[field] ?? '';
    if (typeof value !== 'string' || value.length > CONTACT_LIMITS[field]) return null;
    inquiry[field] = value.trim();
  }
  return inquiry;
}

export async function POST(request: Request) {
  // Browsers do not let other websites send JSON here, so this also stops cross-site posts.
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return fail(415, 'Please send the inquiry as JSON.');
  }

  const text = await request.text();
  if (text.length > MAX_BODY_LENGTH) {
    return fail(413, 'The inquiry is too long.');
  }

  const inquiry = readInquiry(text);
  if (!inquiry) {
    return fail(400, 'The inquiry could not be read.');
  }
  if (!inquiry.name || !inquiry.message || !EMAIL_PATTERN.test(inquiry.email)) {
    return fail(400, 'Name, a valid email, and message are required.');
  }

  // In production, integrate with SendGrid, Resend, or database
  console.log('[CeloraIT Inquiry Received]:', { ...inquiry, timestamp: new Date().toISOString() });

  return NextResponse.json({
    success: true,
    message: 'Inquiry received successfully. Our team will contact you within 24 hours.',
  });
}
