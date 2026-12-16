// Hand-drawn marks in the same ink as the 3D plot: slightly uneven strokes, round caps.
const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };

function Icon({ children, className = 'h-7 w-7' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <g {...stroke}>{children}</g>
    </svg>
  );
}

export const Speech = (p) => (
  <Icon {...p}>
    <path d="M5.5 8.2c.3-2 1.6-2.9 3.7-3l13.6-.3c2.2 0 3.6 1.1 3.7 3.2l.1 8.4c0 2.1-1.3 3.3-3.5 3.4l-8.3.2-5.6 4.6.6-4.7c-2.6-.1-4.3-1.1-4.4-3.4z" />
    <path d="M11 12.6h10.4M11 16.1h6.3" />
  </Icon>
);
export const Moon = (p) => (
  <Icon {...p}>
    <path d="M20.6 5.4c-5.8.4-9.9 5.1-9.6 10.8.4 5.4 4.9 9.4 10.3 9.3 2.4-.1 4.3-.9 5.9-2.3-6.4.3-10.4-4.6-10.3-9.6.1-3.5 1.6-6.2 3.7-8.2z" />
    <path d="M6.2 7.5l.1 3.1M4.7 9.1l3.1-.1M8.4 19.6l.1 2.2M7.4 20.7h2.2" />
  </Icon>
);
export const Magnifier = (p) => (
  <Icon {...p}>
    <path d="M13.8 5.3c4.6-.2 8.3 3.3 8.4 7.9.1 4.5-3.5 8.3-8 8.3-4.6.1-8.3-3.4-8.4-7.9-.1-4.4 3.5-8.1 8-8.3z" />
    <path d="M20.1 19.8l6.6 6.9M10.4 11.4c.6-1.6 1.9-2.6 3.6-2.8" />
  </Icon>
);
export const Pencil = (p) => (
  <Icon {...p}>
    <path d="M6.1 25.9l1.3-5.6L21.6 6.2c1-1 2.6-1 3.6 0l.7.7c1 1 1 2.5 0 3.6L11.7 24.6z" />
    <path d="M19.2 8.6l4.3 4.3M7.4 20.3l4.3 4.3" />
  </Icon>
);
export const Blocks = (p) => (
  <Icon {...p}>
    <path d="M4.8 15.6l11.3.1.1 10.6-11.2-.1zM16.1 15.7l11.1.2-.1 10.5-10.9-.1zM10.5 5.2l11.2.2-.1 10.3-11.1-.1z" />
  </Icon>
);
export const Flag = (p) => (
  <Icon {...p}>
    <path d="M7.6 27.4L7.2 4.6" />
    <path d="M7.4 5.6c3.6-1.6 6.4.7 9.6.5 2.6-.2 4.6-1.3 7.6-1.2l-.4 10.6c-3 .1-5 1.1-7.6 1.3-3.2.2-6-2-9.1-.6" />
  </Icon>
);

export const Ruler = (p) => (
  <Icon {...p}>
    <path d="M4.6 20.8L20.9 4.7l6.6 6.5-16.4 16.2z" />
    <path d="M9.4 16.1l2.3 2.4M12.6 12.9l1.6 1.7M15.8 9.7l2.4 2.4M19 6.6l1.5 1.6" />
  </Icon>
);
export const Bolt = (p) => (
  <Icon {...p}>
    <path d="M18.4 3.8L7.3 17.6l7.4.2-2.2 10.5 11.6-14.6-7.6-.1z" />
  </Icon>
);
export const PriceTag = (p) => (
  <Icon {...p}>
    <path d="M4.9 6.3l.4 9.1 12.1 12.2c.8.8 2 .8 2.8 0l7.3-7.4c.8-.8.8-2 0-2.8L15.3 5.3l-9.1-.3c-.8 0-1.3.5-1.3 1.3z" />
    <path d="M10.6 10.9c.1-.7.6-1.1 1.3-1 .6.1 1 .7.9 1.3-.1.6-.7 1-1.3.9-.6-.1-1-.6-.9-1.2z" />
  </Icon>
);
export const Smile = (p) => (
  <Icon {...p}>
    <path d="M15.6 4.4c6.3-.3 11.6 4.6 11.9 10.9.2 6.2-4.6 11.6-10.9 11.9C10.3 27.5 5 22.7 4.6 16.4 4.4 10.2 9.3 4.8 15.6 4.4z" />
    <path d="M11.2 19.3c2.7 2.9 7.2 3 10.1.1M12 12.6v.9M19.6 12.3v.9" />
  </Icon>
);

// Curved hand-drawn arrow for margin notes. Points right-down by default.
export function Arrow({ className = '', flip = false, up = false }) {
  return (
    <svg viewBox="0 0 120 80" className={className} style={{ transform: `scale(${flip ? -1 : 1}, ${up ? -1 : 1})` }} aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path data-draw d="M6 10c28-6 58 2 76 20 10 10 16 24 19 38" />
        <path d="M89 58l12 12 7-15" />
      </g>
    </svg>
  );
}

// Underline that draws itself in (stroke-dash animated by GSAP via [data-draw]).
export function Squiggle({ className = '', color = 'currentColor' }) {
  return (
    <svg viewBox="0 0 200 16" preserveAspectRatio="none" className={className} aria-hidden="true">
      <path data-draw d="M3 10.5C28 4.6 49 13.8 74 8.4s45-6.2 70-.8c18 3.9 34 3.6 53-2.1" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

// Loose ellipse scribbled around a word.
export function Ring({ className = '', color = 'currentColor' }) {
  return (
    <svg viewBox="0 0 200 80" preserveAspectRatio="none" className={className} aria-hidden="true">
      <path data-draw d="M152 9C108-1 34 4 12 27c-17 18 8 40 62 45 55 5 113-6 120-31 5-19-27-31-75-33" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

// Marker swipe behind a phrase.
export function MarkerSwipe({ color }) {
  return (
    <svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">
      <path data-swipe d="M4 9c40-5 92-6 190-3 3 9 2 20-2 28-62 3-128 4-187 1-4-9-5-17-1-26z" fill={color} />
    </svg>
  );
}

// Hand-cut edge where the page meets the charcoal band.
export function TornEdge({ flip = false, className = '' }) {
  return (
    <svg viewBox="0 0 1440 40" preserveAspectRatio="none" className={`block h-6 w-full lg:h-10 ${className}`} style={flip ? { transform: 'scaleY(-1)' } : undefined} aria-hidden="true">
      <path d="M0 40V22c60-8 110 6 180-2s120-14 200-6 140 12 230 3 150-16 240-8 120 12 210 4 140-12 220-5 100 9 160 2V40z" fill="var(--graphite)" />
    </svg>
  );
}
