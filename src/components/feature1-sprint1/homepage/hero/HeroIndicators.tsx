import { slides } from "./hero.constants";
import type { HeroIndicatorsProps } from "./hero.types";

const containerClass =
  "absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 lg:bottom-4 lg:left-16 lg:translate-x-0";

interface IndicatorProps {
  index: number;
  active: boolean;
  onChange: (index: number) => void;
}

function getIndicatorClass(active: boolean) {
  const base = "h-2 cursor-pointer rounded-full transition-all";
  const style = active ? "w-6 bg-[#A3F849]" : "w-2 bg-white/40";

  return `${base} ${style}`;
}

function HeroIndicator({ index, active, onChange }: IndicatorProps) {
  return (
    <button
      type="button"
      aria-label={`Tampilkan slide ${index + 1}`}
      aria-current={active}
      onClick={() => onChange(index)}
      className={getIndicatorClass(active)}
    />
  );
}

export default function HeroIndicators(props: HeroIndicatorsProps) {
  return (
    <div className={containerClass}>
      {slides.map((_, index) => (
        <HeroIndicator
          key={index}
          index={index}
          active={props.current === index}
          onChange={props.onChange}
        />
      ))}
    </div>
  );
}