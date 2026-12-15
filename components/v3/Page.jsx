'use client';

import PlotScene from './PlotScene';
import { Hero, Manifesto, Services, Process, useReveal } from './Sections';

export default function Page() {
  useReveal();
  return (
    <>
      <PlotScene />
      <main>
        <Hero />
        <Manifesto />
        <Services />
        <Process />
      </main>
    </>
  );
}
