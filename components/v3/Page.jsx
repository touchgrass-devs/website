'use client';

import PlotScene from './PlotScene';
import { Hero, Marquee, Manifesto, Services, Process, Stack, Rules, useReveal } from './Sections';

// Displacement filters that give every UI edge (.sk) the same wobble as the 3D ink.
function InkFilters() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <filter id="sk-rough" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" />
        <feDisplacementMap in="SourceGraphic" scale="3.2" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="sk-rough2" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="11" />
        <feDisplacementMap in="SourceGraphic" scale="4.5" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}

export default function Page() {
  useReveal();
  return (
    <>
      <InkFilters />
      <PlotScene />
      <main>
        <Hero />
        <Marquee />
        <Manifesto />
        <Services />
        <Process />
        <Stack />
        <Rules />
      </main>
    </>
  );
}
