import { useEffect, useRef } from 'react';

interface UseFocusTrapOptions {
  isOpen: boolean;
  onClose?: () => void;
}

export const useFocusTrap = <T extends HTMLElement>({ isOpen, onClose }: UseFocusTrapOptions) => {
  const containerRef = useRef<T | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement;
      document.body.style.overflow = 'hidden';
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus();
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !containerRef.current) return;

    const container = containerRef.current;

    const getMenuItems = () => {
      const currentElement = document.activeElement as HTMLElement;
      const currentSubmenu = currentElement?.closest('[role="menu"]');
      const isInSubmenu = currentSubmenu && currentSubmenu !== container.querySelector('[role="menu"]');
   
      const searchContainer = isInSubmenu ? currentSubmenu : container;

      const allElements = searchContainer?.querySelectorAll<HTMLElement>(
        'button[role="menuitem"], [role="menuitem"], [role="button"], button, [tabindex="0"]'
      );

      return Array.from(allElements || []).filter(el => {
        const style = window.getComputedStyle(el);
        return style.display !== 'none' && style.visibility !== 'hidden';
      });
    };

    const getFocusableElements = () => {
      return Array.from(container.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      ));
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const currentElement = document.activeElement as HTMLElement;
      const currentSubmenu = currentElement?.closest('[role="menu"]');
      const isInSubmenu = currentSubmenu && currentSubmenu !== container.querySelector('[role="menu"]');
      
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && isOpen) {
        e.preventDefault();
        e.stopPropagation();
      }

      switch (e.key) {
        case 'Tab': {
          const menuItems = getMenuItems();
          const focusableElements = getFocusableElements();
          const firstFocusable = focusableElements[0];
          const lastFocusable = focusableElements[focusableElements.length - 1];

          if (isInSubmenu) {
            if (!e.shiftKey && currentElement === menuItems[menuItems.length - 1]) {
              const parentButton = currentSubmenu.previousElementSibling as HTMLElement;
              if (parentButton) {
                setTimeout(() => {
                  parentButton.click(); 
                }, 0);
              }
              return;
            }
            return; 
          }

          if (e.shiftKey) {
            if (currentElement === firstFocusable) {
              e.preventDefault();
              lastFocusable.focus();
            }
          } else {
            if (currentElement === lastFocusable) {
              e.preventDefault();
              firstFocusable.focus();
            }
          }
          break;
        }

        case 'Escape':
          if (isInSubmenu) {
            e.preventDefault();
            const parentButton = currentSubmenu.previousElementSibling as HTMLElement;
            if (parentButton) {
              parentButton.click(); 
              parentButton.focus();
              return;
            }
          } else if (onClose) {
            e.preventDefault();
            onClose();
          }
          break;

        case 'ArrowDown':
        case 'ArrowUp': {
          const menuItems = getMenuItems();
          const currentIndex = menuItems.indexOf(currentElement);
          let newIndex;
          
          if (e.key === 'ArrowDown') {
            newIndex = (currentIndex + 1) % menuItems.length;
          } else {
            newIndex = (currentIndex - 1 + menuItems.length) % menuItems.length;
          }
          
          menuItems[newIndex].focus();
          break;
        }

        case 'ArrowRight': {
          if (currentElement.getAttribute('aria-haspopup') === 'true' && 
              currentElement.getAttribute('aria-expanded') === 'false') {
            e.preventDefault();
            currentElement.click();
          }
          break;
        }

        case 'ArrowLeft': {
          if (isInSubmenu) {
            e.preventDefault();
            const parentButton = currentSubmenu.previousElementSibling as HTMLElement;
            if (parentButton) {
              parentButton.click(); 
              parentButton.focus();
            }
          }
          break;
        }
      }
    };

    container.addEventListener('keydown', handleKeyDown);

    const preventArrowScroll = (e: KeyboardEvent) => {
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && isOpen) {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', preventArrowScroll, { capture: true });

    getFocusableElements()[0]?.focus();

    return () => {
      container.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keydown', preventArrowScroll, { capture: true });
    };
  }, [isOpen, onClose]);

  return containerRef;
}; 