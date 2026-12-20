import Form from 'next/form';
import { Search } from 'lucide-react';

function SearchInput() {
  return (
    <input
      type="search"
      name="search"
      maxLength={100}
      enterKeyHint="search"
      aria-label="Cari produk"
      placeholder="Cari sayur, buah, bumbu dapur..."
      className="h-full w-full bg-transparent pl-12 pr-4 text-sm text-[#111827] outline-none placeholder:text-[#9CA3AF]"
    />
  );
}

/** Submit → /products?search=... (navigasi client, lokasi terpilih tetap). */
export default function NavbarSearch() {
  return (
    <Form
      action="/products"
      role="search"
      className="relative flex h-11 w-full items-center rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] focus-within:border-[#003C21] focus-within:ring-2 focus-within:ring-[#003C21]/20"
    >
      <Search
        size={20}
        strokeWidth={1.8}
        aria-hidden
        className="pointer-events-none absolute left-4 text-[#9CA3AF]"
      />
      <SearchInput />
    </Form>
  );
}
