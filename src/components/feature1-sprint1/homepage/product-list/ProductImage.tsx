import Image from 'next/image';
import type { ProductProps } from './product-list.types';
import { getBadgeColor } from './product-list.utils';

function ProductPhoto({ product }: ProductProps) {
  return (
    <Image
      src={product.image}
      alt={product.name}
      fill
      className="object-contain"
      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 284px"
    />
  );
}

function PrimaryBadge({ badge }: { badge: string }) {
  return (
    <span
      className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold ${getBadgeColor(badge)}`}
    >
      {badge}
    </span>
  );
}

function SecondaryBadge({ badge }: { badge?: string }) {
  if (!badge) return null;

  return (
    <span className="absolute right-2 top-2 rounded-full bg-[#EAF7DE] px-2 py-0.5 text-[10px] font-semibold text-[#003C21]">
      {badge}
    </span>
  );
}

export default function ProductImage({ product }: ProductProps) {
  return (
    <div className="relative aspect-square w-full bg-white">
      <ProductPhoto product={product} />
      <PrimaryBadge badge={product.badge} />
      <SecondaryBadge badge={product.secondaryBadge} />
    </div>
  );
}