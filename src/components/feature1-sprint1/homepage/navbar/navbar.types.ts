import type { navigation } from './navbar.constants';

export type NavigationItem = (typeof navigation)[number];

export interface NavigationLinkProps {
  item: NavigationItem;
  isActive: boolean;
  onClose?: () => void;
}

export interface MobileMenuProps {
  isOpen: boolean;
  onToggle: () => void;
}