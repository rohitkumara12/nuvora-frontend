import Link from 'next/link';
import { navigation } from './navbar.constants';
import type { NavigationLinkProps } from './navbar.types';

// DESKTOP NAVIGATION LINK
function DesktopNavigationLink({ item, isActive }: NavigationLinkProps) {
  return (
    <Link
      href={item.href}
      className={`whitespace-nowrap text-sm leading-5 hover:text-[#166534] ${
        isActive ? 'font-semibold text-[#166534]' : 'font-medium text-[#4B5563]'
      }`}
    >
      {item.label}
    </Link>
  );
}

// DESKTOP NAVIGATION
export default function DesktopNavigation() {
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