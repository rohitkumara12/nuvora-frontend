import { BadgeCheck } from 'lucide-react';

function ProductTitle() {
  return (
    <div className="flex items-center gap-2 text-[#003C21]">
      <BadgeCheck size={24} className="shrink-0" />
      <h2 className="text-xl font-bold leading-tight sm:text-2xl lg:text-[32px]">
        Produk Pilihan di Toko Terdekat
      </h2>
    </div>
  );
}

function ProductSubtitle({ storeName }: { storeName: string }) {
  return (
    <p className="text-sm text-[#647067]">
      Menampilkan produk segar yang tersedia di{' '}
      <span className="font-semibold text-[#003C21]">{storeName}.</span> Stok
      diperbarui otomatis.
    </p>
  );
}

export default function ProductHeader({ storeName }: { storeName: string }) {
  return (
    <div className="flex flex-col gap-1">
      <ProductTitle />
      <ProductSubtitle storeName={storeName} />
    </div>
  );
}