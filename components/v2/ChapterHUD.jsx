'use client';

import { useEffect, useState } from 'react';

const NAMES = ['The mark', 'Manifesto', 'Services', 'Process', 'The stack', 'Ground rules', 'Let’s talk'];

// Fixed chapter readout, synced to the particle field's current shape.
export default function ChapterHUD() {
  const [chapter, setChapter] = useState(0);

  useEffect(() => {
    const on = (e) => setChapter(Math.max(0, Math.min(NAMES.length - 1, e.detail)));
    window.addEventListener('chapterchange', on);
    return () => window.removeEventListener('chapterchange', on);
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed bottom-8 right-12 z-30 hidden items-center gap-4 md:flex">
      <span className="t-label tabular-nums text-bone">
        {String(chapter + 1).padStart(2, '0')}
        <span className="text-ash"> / {String(NAMES.length).padStart(2, '0')}</span>
      </span>
      <span className="h-px w-10 bg-white/25" />
      <span key={chapter} className="t-label animate-hud text-ash">
        {NAMES[chapter]}
      </span>
    </div>
  );
}
