"use client";

import { useState } from "react";
import { slides } from "./hero/hero.constants";
import HeroContent from "./hero/HeroContent";
import HeroImage from "./hero/HeroImage";
import HeroIndicators from "./hero/HeroIndicators";
import HeroNavigation from "./hero/HeroNavigation";

const sectionClass =
  "mx-auto w-full max-w-[1280px] px-4 pb-6 pt-4 md:px-8 lg:px-12";

const containerClass =
  "relative overflow-hidden rounded-2xl bg-linear-to-r from-[#033D26] to-[#075638] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1),0_8px_10px_-6px_rgba(0,0,0,0.1)]";

const gridClass =
  "grid grid-cols-1 pb-12 md:grid-cols-12 md:items-center lg:min-h-[452px] lg:pb-0";

function HeroSlideContent({ current }: { current: number }) {
  return (
    <div className={gridClass}>
      <HeroContent slide={slides[current]} />
      <HeroImage image={slides[current].image} />
    </div>
  );
}

function useHeroCarousel() {
  const [current, setCurrent] = useState(0);
  const onPrevious = () =>
    setCurrent((index) => (index - 1 + slides.length) % slides.length);
  const onNext = () =>
    setCurrent((index) => (index + 1) % slides.length);

  return { current, setCurrent, onPrevious, onNext };
}

export default function Hero() {
  const { current, setCurrent, ...navigation } = useHeroCarousel();

  return (
    <section className={sectionClass}>
      <div className={containerClass}>
        <HeroSlideContent current={current} />
        <HeroIndicators current={current} onChange={setCurrent} />
        <HeroNavigation {...navigation} />
      </div>
    </section>
  );
}