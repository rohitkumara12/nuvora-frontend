'use client';

import { useState } from 'react';
import NavbarLogo from './navbar/NavbarLogo';
import NavbarSearch from './navbar/NavbarSearch';
import NavbarAction from './navbar/NavbarAction';
import DesktopNavigation from './navbar/DesktopNavigation';
import MobileNavigation, { MobileMenuButton } from './navbar/MobileNavigation';
import type { MobileMenuProps } from './navbar/navbar.types';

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

// NAVBAR CONTENT
function NavbarContent({ isOpen, onToggle }: MobileMenuProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-8 lg:flex-nowrap lg:gap-6 lg:py-4">
      <NavbarLeft isOpen={isOpen} onToggle={onToggle} />
      <div className="order-last w-full min-w-0 lg:order-0 lg:flex-1">
        <NavbarSearch />
      </div>
      <NavbarAction />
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