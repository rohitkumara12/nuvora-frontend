"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, ShoppingCart, Menu, X } from "lucide-react";

const navigation = [
  { label: "Beranda", href: "/" },
  { label: "Produk", href: "/#products" },
  { label: "Promo Spesial", href: "/#promo" },
];

type NavigationItem = (typeof navigation)[number];

interface NavigationLinkProps {
  item: NavigationItem;
  isActive: boolean;
  onClose?: () => void;
}

interface MobileMenuProps {
  isOpen: boolean;
  onToggle: () => void;
}

// NUVORA LOGO
function NavbarLogo() {
  return (
    <Link href="/" className="flex shrink-0 items-center">
      <Image
        src="/NuVora Leaf Logo.png"
        alt="Nuvora Logo"
        width={120}
        height={40}
        className="h-auto w-24 object-contain sm:w-30"
      />
    </Link>
  );
}

// DESKTOP NAVIGATION LINK
function DesktopNavigationLink({ item, isActive }: NavigationLinkProps) {
  return (
    <Link key={item.label} href={item.href}
      className={`whitespace-nowrap text-sm leading-5 hover:text-[#166534] ${
        isActive
          ? "font-semibold text-[#166534]"
          : "font-medium text-[#4B5563]"
      }`}>
      {item.label}
    </Link>
  );
}

// DESKTOP NAVIGATION
function DesktopNavigation() {
  return (
    <nav className="hidden items-center gap-6 lg:flex">
      {navigation.map((item, index) => (
        <DesktopNavigationLink
          key={item.label}
          item={item}
          isActive={index === 0}
        />
      ))}
    </nav>
  );
}

// SEARCH BAR
function SearchBar() {
  return (
    <div className="relative flex h-11 w-full items-center rounded-lg border border-[#E5E7EB] bg-[#F9FAFB]">
      <Search size={20} strokeWidth={1.8}
        className="absolute left-4 text-[#9CA3AF]" />
      <input
        type="search"
        aria-label="Cari produk"
        placeholder="Cari sayur, buah, bumbu dapur..."
        className="h-full w-full pl-12 pr-4 text-sm text-[#111827] outline-none placeholder:text-[#9CA3AF]"
      />
    </div>
  );
}

// SHOPPING CART
function CartButton() {
  return (
    <Link href="/cart" aria-label="Keranjang belanja"
      className="relative flex h-10 w-10 shrink-0 items-center justify-center">
      <ShoppingCart size={24} strokeWidth={1.8}
        className="text-[#374151]" />
      <div className="absolute right-0 top-0 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#166534] shadow-sm">
        <span className="text-[10px] font-semibold leading-none text-white">
          0
        </span>
      </div>
    </Link>
  );
}

// LOGIN AND REGISTER BUTTONS
function AuthButtons() {
  return (
    <div className="flex w-full items-center gap-3 lg:w-fit lg:gap-5">
      <Link href="/login"
        className="flex h-10 flex-1 items-center justify-center rounded-lg border border-[#166534] px-4 text-sm font-semibold text-[#166534] hover:bg-[#F0FDF4] md:px-6">
        Masuk
      </Link>
      <Link href="/register"
        className="flex h-10 flex-1 items-center justify-center rounded-lg bg-[#166534] px-4 text-sm font-semibold text-white hover:bg-[#14532D] md:px-6">
        Daftar
      </Link>
    </div>
  );
}

// MOBILE MENU BUTTON
function MobileMenuButton({ isOpen, onToggle }: MobileMenuProps) {
  return (
    <button type="button" onClick={onToggle}
      aria-label={isOpen ? "Tutup menu" : "Buka menu"}
      aria-expanded={isOpen}
      aria-controls="mobile-navigation"
      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center text-[#166534] lg:hidden">
      {isOpen ? <X size={24} /> : <Menu size={24} />}
    </button>
  );
}

// MOBILE NAVIGATION LINK
function MobileNavigationLink({ item, isActive, onClose }: NavigationLinkProps) {
  return (
    <Link href={item.href} onClick={onClose}
      className={`rounded-lg px-3 py-2.5 text-sm ${
        isActive
          ? "bg-[#F0FDF4] font-semibold text-[#166534]"
          : "font-medium text-[#4B5563]"
      }`}>
      {item.label}
    </Link>
  );
}

// MOBILE NAVIGATION
function MobileNavigation({ onClose }: { onClose: () => void }) {
  return (
    <nav id="mobile-navigation"
      className="flex flex-col gap-3 border-t border-[#E5E7EB] px-4 py-4 md:px-8 lg:hidden">
      {navigation.map((item, index) => (
        <MobileNavigationLink
          key={item.label} item={item}
          isActive={index === 0} onClose={onClose}
        />
      ))}
      <AuthButtons />
    </nav>
  );
}

// LEFT CONTAINER
function NavbarLeft({ isOpen, onToggle }: MobileMenuProps) {
  return (
    <div className="flex items-center gap-2 lg:gap-10">
      <MobileMenuButton isOpen={isOpen} onToggle={onToggle} />
      <NavbarLogo />
      <DesktopNavigation />
    </div>
  );
}

// RIGHT CONTAINER
function NavbarRight() {
  return (
    <div className="flex items-center gap-3 md:gap-5">
      <CartButton />
      <div className="hidden lg:flex">
        <AuthButtons />
      </div>
    </div>
  );
}

// NAVBAR CONTENT
function NavbarContent({ isOpen, onToggle }: MobileMenuProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-8 lg:flex-nowrap lg:gap-6 lg:py-4">
      <NavbarLeft isOpen={isOpen} onToggle={onToggle} />
      <div className="order-last w-full min-w-0 lg:order-none lg:flex-1">
        <SearchBar />
      </div>
      <NavbarRight />
    </div>
  );
}

// NAVBAR
export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E5E7EB] bg-white">
      <div className="mx-auto w-full max-w-7xl">
        <NavbarContent isOpen={isOpen} onToggle={() => setIsOpen(!isOpen)} />
        {isOpen && <MobileNavigation onClose={() => setIsOpen(false)} />}
      </div>
    </header>
  );
}
