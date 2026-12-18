import React from 'react';
import { Hero, Journey, Marquee, AntiAgency, Stats, FAQ, CTA } from '../components/Sections';
import { FestiveBanner } from '../components/FestiveBanner';

export const Home = () => {
  return (
    <>
      <FestiveBanner />
      <Hero />
      <Journey />
      <Marquee />
      <AntiAgency />
      <Stats />
      <FAQ />
      <CTA />
    </>
  );
};
