'use client';

import ParticleField from './ParticleField';
import ChapterHUD from './ChapterHUD';
import ContactV2 from './ContactV2';
import { Hero, Services, Expertise, Philosophy, Footer, useReveal } from './Sections';

export default function Page() {
  useReveal();
  return (
    <>
      <ParticleField />
      <ChapterHUD />
      <main className="relative z-10">
        <Hero />
        <Services />
        <Expertise />
        <Philosophy />
        <ContactV2 />
      </main>
      <Footer />
    </>
  );
}
