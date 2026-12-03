import { ShoppingBag, Tag } from "lucide-react";

const shoppingClass =
  "flex items-center justify-center gap-2 rounded-lg bg-[#A3F849] px-4 py-3 text-xs font-bold text-[#06472E] shadow-lg sm:text-sm lg:px-6";

const promoClass =
  "flex items-center justify-center gap-2 rounded-lg bg-white/10 px-4 py-3 text-xs font-medium text-white sm:text-sm lg:px-6";

export default function HeroActions() {
  return (
    <div className="mt-1 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
      <a href="#products" className={shoppingClass}>
        Belanja Sekarang <ShoppingBag size={16} />
      </a>
      <a href="/promo" className={promoClass}>
        Lihat Promo Hari Ini <Tag size={16} />
      </a>
    </div>
  );
}