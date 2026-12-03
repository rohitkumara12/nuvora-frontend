import { BadgeCheck } from "lucide-react";
import HeroActions from "./HeroActions";
import type { HeroSlide } from "./hero.types";

const contentClass =
  "flex flex-col items-start justify-center gap-3 p-5 sm:p-6 md:col-span-7 md:py-8 lg:py-12 lg:pl-16 lg:pr-6";

const badgeClass =
  "mb-2 flex items-center gap-1 rounded-full bg-[#A3F849] px-3 py-1 text-[9px] font-bold text-[#06472E] sm:text-[10px]";

const titleClass =
  "text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl xl:text-5xl";

function HeroBadge({ badge }: { badge: string }) {
  return (
    <div className={badgeClass}>
      <BadgeCheck size={14} className="shrink-0" /> {badge}
    </div>
  );
}

export default function HeroContent({ slide }: { slide: HeroSlide }) {
  return (
    <div className={contentClass}>
      <HeroBadge badge={slide.badge} />
      <h1 className={titleClass}>{slide.title}</h1>
      <p className="text-sm leading-relaxed text-white/65 lg:text-base">
        {slide.description}
      </p>
      <HeroActions />
    </div>
  );
}