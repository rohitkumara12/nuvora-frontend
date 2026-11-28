"use client";

import { useState } from "react";
import Link from "next/link";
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
} from "lucide-react";

const categories = [
  { id: "all", name: "Semua", icon: LayoutGrid },
  { id: "vegetables", name: "Sayur Segar", icon: Leaf },
  { id: "fruits", name: "Buah Pilihan", icon: Apple },
  { id: "meat", name: "Daging & Unggas", icon: Beef },
  { id: "seafood", name: "Ikan & Seafood", icon: Fish },
  { id: "dairy", name: "Susu & Telur", icon: Egg },
  { id: "spices", name: "Bumbu Dapur", icon: CookingPot },
  { id: "groceries", name: "Kebutuhan Pokok", icon: Wheat },
];

interface CategoryButtonProps {
  name: string;
  icon: LucideIcon;
  isActive: boolean;
  onClick: () => void;
}

function CategoryHeader() {
  return (
    <div className="flex w-full items-center justify-between gap-3">
      <h2 className="text-base sm:text-lg font-semibold leading-6 tracking-[-0.09px] text-[#003C21]">
        Kategori Populer
      </h2>

      <Link
        href="/products"
        className="flex shrink-0 items-center gap-0.5 whitespace-nowrap text-xs font-semibold leading-4 tracking-[0.24px] text-[#003C21] hover:underline"
      >
        Lihat Semua
        <ArrowRight size={11} />
      </Link>
    </div>
  );
}

function CategoryButton({
  name,
  icon: Icon,
  isActive,
  onClick,
}: CategoryButtonProps) {
  const buttonColor = isActive
    ? "bg-[#003C21] text-white"
    : "bg-white text-[#003C21] hover:bg-green-50";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      className={`flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-3 sm:px-4 py-2.5 text-xs font-semibold leading-4 tracking-[0.24px] shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors ${buttonColor}`}
    >
      <Icon
        size={13.5}
        className={
          isActive ? "text-[#A3F849]" : "text-[#003C21]"
        }
      />
      {name}
    </button>
  );
}

export default function Categories() {
  const [activeCategory, setActiveCategory] = useState("all");

  return (
    <section className="mx-auto w-full min-w-0 max-w-[1280px] px-4 md:px-8 lg:px-12 py-3">
      <div className="flex w-full min-w-0 flex-col gap-2">
        <CategoryHeader />

        <div className="flex w-full min-w-0 gap-2 overflow-x-auto pb-2">
          {categories.map((category) => (
            <CategoryButton
              key={category.id}
              name={category.name}
              icon={category.icon}
              isActive={activeCategory === category.id}
              onClick={() => setActiveCategory(category.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}