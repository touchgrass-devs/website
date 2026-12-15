'use client';

import PlotScene from './PlotScene';
import { Hero, Services, useReveal } from './Sections';

export default function Page() {
  useReveal();
  return (
    <>
      <PlotScene />
      <main>
        <Hero />
        <Services />
      </main>
    </>
  );
}
