import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { navigation } from './navbar.constants';
import type { MobileMenuProps, NavigationLinkProps } from './navbar.types';
import { AuthButtons } from './NavbarAction';

const mobileLinkClass = 'rounded-lg px-3 py-2.5 text-sm';
const activeLinkClass = 'bg-[#F0FDF4] font-semibold text-[#166534]';
const inactiveLinkClass = 'font-medium text-[#4B5563]';

// MOBILE MENU BUTTON
export function MobileMenuButton({ isOpen, onToggle }: MobileMenuProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isOpen ? 'Tutup menu' : 'Buka menu'}
      aria-expanded={isOpen}
      aria-controls="mobile-navigation"
      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center text-[#166534] lg:hidden"
    >
      {isOpen ? <X size={24} /> : <Menu size={24} />}
    </button>
  );
}

// MOBILE NAVIGATION LINK
function MobileNavigationLink(props: NavigationLinkProps) {
  const { item, isActive, onClose } = props;
  const activeClass = isActive ? activeLinkClass : inactiveLinkClass;

  return (
    <Link
      href={item.href}
      onClick={onClose}
      className={`${mobileLinkClass} ${activeClass}`}
    >
      {item.label}
    </Link>
  );
}

// MOBILE NAVIGATION LINKS
function MobileNavigationLinks({ onClose }: { onClose: () => void }) {
  return navigation.map((item, index) => (
    <MobileNavigationLink
      key={item.label}
      item={item}
      isActive={index === 0}
      onClose={onClose}
    />
  ));
}

// MOBILE NAVIGATION
export default function MobileNavigation({ onClose }: { onClose: () => void }) {
  return (
    <nav
      id="mobile-navigation"
      className="flex flex-col gap-3 border-t border-[#E5E7EB] px-4 py-4 md:px-8 lg:hidden"
    >
      <MobileNavigationLinks onClose={onClose} />
      <AuthButtons />
    </nav>
  );
}