export interface HeroSlide {
  badge: string;
  title: string;
  description: string;
  image: string;
}

export interface HeroIndicatorsProps {
  current: number;
  onChange: (index: number) => void;
}

export interface HeroNavigationProps {
  onPrevious: () => void;
  onNext: () => void;
}