import { useId } from 'react';

const PIXELS = [
  { x: 0, y: 24, fill: '#00c49f' },
  { x: 10, y: 16, fill: '#00a86b' },
  { x: 10, y: 26, fill: '#0284c7' },
  { x: 18, y: 8, fill: '#00c49f' },
  { x: 20, y: 20, fill: '#00a86b' },
];

/** The pixel "C" from /assets/logo.svg, inlined so it can sit on light or dark backgrounds. */
export default function Logo({ height = 34 }: { height?: number }) {
  const gradientId = `logo-${useId().replace(/:/g, '')}`;

  return (
    <svg
      height={height}
      width={Math.round((height * 70) / 60)}
      viewBox="0 4 70 60"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00c49f" />
          <stop offset="50%" stopColor="#00a86b" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      {PIXELS.map((pixel) => (
        <rect key={`${pixel.x}-${pixel.y}`} {...pixel} width="8" height="8" rx="1.5" />
      ))}
      <path
        d="M46 6C28 6 16 18 16 34s12 28 30 28c12 0 20-8 22-16H55c-2 4-6 7-10 7-11 0-18-8-18-19s7-19 18-19c5 0 9 3 11 7h13C66 12 58 6 46 6Z"
        fill={`url(#${gradientId})`}
      />
    </svg>
  );
}
