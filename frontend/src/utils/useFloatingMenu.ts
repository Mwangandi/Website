import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export type FloatingPlacement = {
  openUpward: boolean;
  alignLeft: boolean;
};

export function useFloatingMenu(open: boolean, onClose: () => void) {
  const anchorRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [menuStyles, setMenuStyles] = useState({ top: 0, left: 0 });
  const [placement, setPlacement] = useState<FloatingPlacement>({ openUpward: false, alignLeft: false });

  const updateMenuPosition = useCallback(() => {
    const anchor = anchorRef.current;
    const menu = menuRef.current;
    if (!anchor || !menu) return;

    const rect = anchor.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();
    const margin = 12;

    const spaceRight = window.innerWidth - rect.right;
    const spaceLeft = rect.left;
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    const openLeft = spaceRight < menuRect.width + margin && spaceLeft > menuRect.width + margin;
    const openUpward = spaceBelow < menuRect.height + margin && spaceAbove > menuRect.height + margin;

    const left = openLeft
      ? Math.max(margin, rect.right - menuRect.width)
      : Math.min(Math.max(margin, rect.left), window.innerWidth - menuRect.width - margin);

    const top = openUpward
      ? Math.max(margin, rect.top - menuRect.height - 8)
      : Math.min(Math.max(margin, rect.bottom + 8), window.innerHeight - menuRect.height - margin);

    setMenuStyles({ top, left });
    setPlacement({ openUpward, alignLeft: openLeft });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    updateMenuPosition();
  }, [open, updateMenuPosition]);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        anchorRef.current &&
        !anchorRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!menuRef.current) return;
      const menuItems = Array.from(menuRef.current.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')) as HTMLButtonElement[];
      if (!menuItems.length) return;

      const currentIndex = menuItems.findIndex(item => item === document.activeElement);

      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        anchorRef.current?.focus();
        return;
      }

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        const nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % menuItems.length;
        menuItems[nextIndex].focus();
        return;
      }

      if (event.key === 'ArrowUp') {
        event.preventDefault();
        const nextIndex = currentIndex <= 0 ? menuItems.length - 1 : currentIndex - 1;
        menuItems[nextIndex].focus();
        return;
      }

      if (event.key === 'Tab') {
        onClose();
      }
    };

    const handleWindowChange = () => {
      updateMenuPosition();
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleWindowChange);
    window.addEventListener('scroll', handleWindowChange, true);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleWindowChange);
      window.removeEventListener('scroll', handleWindowChange, true);
    };
  }, [open, onClose, updateMenuPosition]);

  useEffect(() => {
    if (!open || !menuRef.current) return;
    const menuItems = Array.from(menuRef.current.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')) as HTMLButtonElement[];
    if (menuItems.length) {
      menuItems[0].focus();
    }
  }, [open]);

  return {
    anchorRef,
    menuRef,
    menuStyles,
    placement,
    updateMenuPosition,
  };
}
