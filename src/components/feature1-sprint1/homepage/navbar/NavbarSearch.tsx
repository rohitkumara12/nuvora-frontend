import { Search } from 'lucide-react';

function SearchInput() {
  return (
    <input
      type="search"
      aria-label="Cari produk"
      placeholder="Cari sayur, buah, bumbu dapur..."
      className="h-full w-full pl-12 pr-4 text-sm text-[#111827] outline-none placeholder:text-[#9CA3AF]"
    />
  );
}

export default function NavbarSearch() {
  return (
    <div className="relative flex h-11 w-full items-center rounded-lg border border-[#E5E7EB] bg-[#F9FAFB]">
      <Search
        size={20}
        strokeWidth={1.8}
        className="absolute left-4 text-[#9CA3AF]"
      />
      <SearchInput />
    </div>
  );
}