import Link from 'next/link';
import { Search, ShoppingCart } from 'lucide-react';
import Image from 'next/image';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 flex flex-col items-start w-full h-fit border-b border-[#E5E7EB] bg-white">
      {/* MAIN CONTAINER */}
      <div className="w-full max-w-7xl mx-auto">
        {/* NAVBAR CONTAINER */}
        <div className="flex flex-wrap lg:flex-nowrap items-center justify-between w-full h-fit gap-6 px-4 md:px-8 py-4">
          {/* LEFT CONTAINER */}
          <div className="flex items-center w-fit h-fit gap-10">
            {/* NUVORA LOGO */}
            <Link href="/" className="flex items-center w-fit h-fit">
              <Image
                src="/NuVora Leaf Logo.png"
                alt="Nuvora Logo"
                width={120}
                height={40}
                className="w-30 h-auto object-contain"
              />
            </Link>

            {/* NAVIGATION */}
            <nav className="hidden lg:flex items-center w-fit h-fit gap-6">
              {/* BERANDA */}
              <Link
                href="/"
                className="w-fit h-fit font-semibold text-sm text-[#166534] leading-5"
              >
                Beranda
              </Link>

              {/* PRODUK */}
              <Link
                href="/#products"
                className="w-fit h-fit font-medium text-sm text-[#4B5563] leading-5 hover:text-[#166534]"
              >
                Produk
              </Link>

              {/* PROMO SPESIAL */}
              <Link
                href="/#promo"
                className="w-fit h-fit font-medium text-sm text-[#4B5563] leading-5 whitespace-nowrap hover:text-[#166534]"
              >
                Promo Spesial
              </Link>
            </nav>
          </div>

          {/* CENTER CONTAINER */}
          <div className="order-last lg:order-none flex flex-col items-start w-full lg:flex-1 h-fit">
            {/* SEARCH CONTAINER */}
            <div className="relative flex items-center w-full h-11 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB]">
              {/* SEARCH ICON */}
              <Search
                size={20}
                strokeWidth={1.8}
                className="absolute left-4 text-[#9CA3AF]"
              />

              {/* SEARCH INPUT */}
              <input
                type="search"
                aria-label="Cari produk"
                placeholder="Cari sayur, buah, bumbu dapur..."
                className="w-full h-full pl-12 pr-4 font-normal text-sm text-[#111827] placeholder:text-[#9CA3AF] outline-none"
              />
            </div>
          </div>

          {/* RIGHT CONTAINER */}
          <div className="flex items-center w-fit h-fit gap-3 md:gap-5">
            {/* SHOPPING CART */}
            <Link
              href="/cart"
              aria-label="Keranjang belanja"
              className="relative flex items-center justify-center w-10 h-10"
            >
              <ShoppingCart
                size={24}
                strokeWidth={1.8}
                className="text-[#374151]"
              />

              {/* CART BADGE */}
              <div className="absolute top-0 right-0 flex items-center justify-center w-4.5 h-4.5 rounded-full bg-[#166534] shadow-sm">
                <span className="font-semibold text-[10px] text-white leading-none">
                  0
                </span>
              </div>
            </Link>

            {/* LOGIN BUTTON */}
            <Link
              href="/login"
              className="flex items-center justify-center w-fit h-10 px-4 md:px-6 rounded-lg border border-[#166534] font-semibold text-sm text-[#166534] hover:bg-[#F0FDF4]"
            >
              Masuk
            </Link>

            {/* REGISTER BUTTON */}
            <Link
              href="/register"
              className="flex items-center justify-center w-fit h-10 px-4 md:px-6 rounded-lg bg-[#166534] font-semibold text-sm text-white hover:bg-[#14532D]"
            >
              Daftar
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
