'use client';

import ParticleField from './ParticleField';
import ChapterHUD from './ChapterHUD';
import ContactV2 from './ContactV2';
import { Hero, Manifesto, Services, Process, Expertise, Philosophy, Faq, Footer, useReveal } from './Sections';

export default function Page() {
  useReveal();
  return (
    <>
      <ParticleField />
      <ChapterHUD />
      <main className="relative z-10">
        <Hero />
        <Manifesto />
        <Services />
        <Process />
        <Expertise />
        <Philosophy />
        <Faq />
        <ContactV2 />
      </main>
      <Footer />
    </>
  );
}
