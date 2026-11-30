import { ChevronLeft, ChevronRight } from "lucide-react";
import type { HeroNavigationProps } from "./hero.types";

const previousClass =
  "absolute bottom-2 left-4 flex size-8 cursor-pointer items-center justify-center rounded-full bg-white/20 text-white shadow-md backdrop-blur-sm lg:bottom-auto lg:left-3 lg:top-1/2 lg:size-10 lg:-translate-y-1/2";

const nextClass =
  "absolute bottom-2 right-4 flex size-8 cursor-pointer items-center justify-center rounded-full bg-white/20 text-white shadow-md backdrop-blur-sm lg:bottom-auto lg:right-3 lg:top-1/2 lg:size-10 lg:-translate-y-1/2";

function PreviousButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label="Slide Sebelumnya"
      onClick={onClick}
      className={previousClass}
    >
      <ChevronLeft size={20} />
    </button>
  );
}

function NextButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label="Slide Selanjutnya"
      onClick={onClick}
      className={nextClass}
    >
      <ChevronRight size={20} />
    </button>
  );
}

export default function HeroNavigation(props: HeroNavigationProps) {
  return (
    <>
      <PreviousButton onClick={props.onPrevious} />
      <NextButton onClick={props.onNext} />
    </>
  );
}