import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { getFocusableElements, trapFocusKeyDown, useBodyScrollLock } from "./scrollLock";

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  side?: "start" | "end";
  theme?: "light" | "dark";
  widthClass?: string;
  children: ReactNode;
  footer?: ReactNode;
  closeLabel?: string;
}

export function Drawer({
  open,
  onClose,
  title,
  side = "end",
  theme = "light",
  widthClass = "w-[min(22rem,calc(100vw-2rem))]",
  children,
  footer,
  closeLabel = "Close navigation drawer",
}: DrawerProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previousActiveRef = useRef<HTMLElement | null>(null);

  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return;
    previousActiveRef.current = document.activeElement as HTMLElement | null;

    const raf = window.requestAnimationFrame(() => {
      const focusables = getFocusableElements(panelRef.current);
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        panelRef.current?.focus();
      }
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
        return;
      }
      trapFocusKeyDown(e, panelRef.current);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener("keydown", handleKeyDown);
      previousActiveRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const isDark = theme === "dark";
  const dockClass = side === "start" ? "justify-start" : "justify-end";
  const borderClass = side === "start" ? "border-e" : "border-s";

  return createPortal(
    <div
      className={`fixed inset-0 z-[85] flex ${dockClass} bg-[#1C2124]/60 backdrop-blur-xs`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`relative h-[100dvh] ${widthClass} flex flex-col ${borderClass} ${
          isDark
            ? "border-white/10 bg-[#1C2124] text-[#FAF8F4]"
            : "border-[#1C2124]/15 bg-[#FAF8F4] text-[#1C2124]"
        } shadow-2xl outline-none pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)]`}
      >
        <div
          className={`flex items-center justify-between gap-3 px-4 py-3.5 border-b ${
            isDark ? "border-white/10 bg-[#14181B]" : "border-[#1C2124]/10 bg-white"
          }`}
        >
          <h2 id={titleId} className="font-editorial text-lg font-bold truncate">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className={`shrink-0 inline-flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
              isDark
                ? "text-[#FAF8F4] hover:bg-white/10 border border-white/15"
                : "text-[#1C2124] hover:bg-[#FFF6DC] border border-[#1C2124]/15 bg-white"
            }`}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          {children}
        </div>

        {footer && (
          <div
            className={`px-4 py-3 border-t ${
              isDark ? "border-white/10 bg-[#14181B]" : "border-[#1C2124]/10 bg-white"
            }`}
          >
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
