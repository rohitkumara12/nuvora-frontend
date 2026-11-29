import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';

// CART BADGE
function CartBadge() {
  return (
    <div className="absolute right-0 top-0 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#166534] shadow-sm">
      <span className="text-[10px] font-semibold leading-none text-white">
        0
      </span>
    </div>
  );
}

// SHOPPING CART
function CartButton() {
  return (
    <Link
      href="/cart"
      aria-label="Keranjang belanja"
      className="relative flex h-10 w-10 shrink-0 items-center justify-center"
    >
      <ShoppingCart size={24} strokeWidth={1.8} className="text-[#374151]" />
      <CartBadge />
    </Link>
  );
}

// LOGIN BUTTON
function LoginButton() {
  return (
    <Link
      href="/login"
      className="flex h-10 flex-1 items-center justify-center rounded-lg border border-[#166534] px-4 text-sm font-semibold text-[#166534] hover:bg-[#F0FDF4] md:px-6"
    >
      Masuk
    </Link>
  );
}

// REGISTER BUTTON
function RegisterButton() {
  return (
    <Link
      href="/register"
      className="flex h-10 flex-1 items-center justify-center rounded-lg bg-[#166534] px-4 text-sm font-semibold text-white hover:bg-[#14532D] md:px-6"
    >
      Daftar
    </Link>
  );
}

// LOGIN AND REGISTER BUTTONS
export function AuthButtons() {
  return (
    <div className="flex w-full items-center gap-3 lg:w-fit lg:gap-5">
      <LoginButton />
      <RegisterButton />
    </div>
  );
}

// NAVBAR ACTION
export default function NavbarAction() {
  return (
    <div className="flex items-center gap-3 md:gap-5">
      <CartButton />
      <div className="hidden lg:flex">
        <AuthButtons />
      </div>
    </div>
  );
}