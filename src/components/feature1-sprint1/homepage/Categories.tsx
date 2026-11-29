'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  LayoutGrid,
  Leaf,
  Apple,
  Beef,
  Fish,
  Egg,
  CookingPot,
  Wheat,
  type LucideIcon,
} from 'lucide-react';

const categories = [
  { id: 'all', name: 'Semua', icon: LayoutGrid },
  { id: 'vegetables', name: 'Sayur Segar', icon: Leaf },
  { id: 'fruits', name: 'Buah Pilihan', icon: Apple },
  { id: 'meat', name: 'Daging & Unggas', icon: Beef },
  { id: 'seafood', name: 'Ikan & Seafood', icon: Fish },
  { id: 'dairy', name: 'Susu & Telur', icon: Egg },
  { id: 'spices', name: 'Bumbu Dapur', icon: CookingPot },
  { id: 'groceries', name: 'Kebutuhan Pokok', icon: Wheat },
];

interface CategoryButtonProps {
  name: string;
  icon: LucideIcon;
  isActive: boolean;
  onClick: () => void;
}

interface CategoryListProps {
  activeCategory: string;
  onChange: (id: string) => void;
}

const categoryButtonClass =
  'flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-3 sm:px-4 py-2.5 text-xs font-semibold leading-4 tracking-[0.24px] shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors';

function CategoryTitle() {
  return (
    <h2 className="text-base sm:text-lg font-semibold leading-6 tracking-[-0.09px] text-[#003C21]">
      Kategori Populer
    </h2>
  );
}

function CategoryLink() {
  return (
    <Link
      href="/products"
      className="flex shrink-0 items-center gap-0.5 whitespace-nowrap text-xs font-semibold leading-4 tracking-[0.24px] text-[#003C21] hover:underline"
    >
      Lihat Semua
      <ArrowRight size={11} />
    </Link>
  );
}

function CategoryHeader() {
  return (
    <div className="flex w-full items-center justify-between gap-3">
      <CategoryTitle />
      <CategoryLink />
    </div>
  );
}

function getCategoryButtonClass(isActive: boolean) {
  const buttonColor = isActive
    ? 'bg-[#003C21] text-white'
    : 'bg-white text-[#003C21] hover:bg-green-50';

  return `${categoryButtonClass} ${buttonColor}`;
}

function CategoryIcon(props: Pick<CategoryButtonProps, 'icon' | 'isActive'>) {
  const Icon = props.icon;

  return (
    <Icon
      size={13.5}
      className={props.isActive ? 'text-[#A3F849]' : 'text-[#003C21]'}
    />
  );
}

function CategoryButton(props: CategoryButtonProps) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      aria-pressed={props.isActive}
      className={getCategoryButtonClass(props.isActive)}
    >
      <CategoryIcon icon={props.icon} isActive={props.isActive} />
      {props.name}
    </button>
  );
}

function CategoryList(props: CategoryListProps) {
  return (
    <div className="flex w-full min-w-0 gap-2 overflow-x-auto pb-2">
      {categories.map((category) => (
        <CategoryButton
          key={category.id}
          name={category.name}
          icon={category.icon}
          isActive={props.activeCategory === category.id}
          onClick={() => props.onChange(category.id)}
        />
      ))}
    </div>
  );
}

export default function Categories() {
  const [activeCategory, setActiveCategory] = useState('all');

  return (
    <section className="mx-auto w-full min-w-0 max-w-7xl px-4 md:px-8 lg:px-12 py-3">
      <div className="flex w-full min-w-0 flex-col gap-2">
        <CategoryHeader />
        <CategoryList
          activeCategory={activeCategory}
          onChange={setActiveCategory}
        />
      </div>
    </section>
  );
}
