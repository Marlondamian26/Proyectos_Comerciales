import { useEffect, type RefObject } from "react";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function useDrawerFocusManagement(
  isOpen: boolean,
  drawerRef: RefObject<HTMLElement | null>,
  onClose: () => void
) {
  useEffect(() => {
    const drawer = drawerRef.current;
    if (!isOpen || !drawer) return;

    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const getFocusableElements = () =>
      Array.from(drawer.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
    const focusableElements = getFocusableElements();
    (focusableElements[0] ?? drawer).focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;
      const currentFocusableElements = getFocusableElements();
      const first = currentFocusableElements[0];
      const last = currentFocusableElements[currentFocusableElements.length - 1];

      if (!first || !last) {
        event.preventDefault();
        drawer.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const handleFocusIn = (event: FocusEvent) => {
      if (event.target instanceof Node && !drawer.contains(event.target)) {
        (getFocusableElements()[0] ?? drawer).focus();
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 1024) onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("focusin", handleFocusIn);
    window.addEventListener("resize", handleResize);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("focusin", handleFocusIn);
      window.removeEventListener("resize", handleResize);
      if (window.innerWidth < 1024 && previousFocus?.isConnected) {
        previousFocus.focus();
      }
    };
  }, [drawerRef, isOpen, onClose]);
}
