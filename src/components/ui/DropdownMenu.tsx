import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export interface DropdownMenuProps {
  label: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: "start" | "end";
  triggerClassName?: string;
  panelClassName?: string;
  hoverOpen?: boolean;
  showChevron?: boolean;
  ariaLabel?: string;
  children: (close: () => void) => ReactNode;
}

export function DropdownMenu({
  label,
  open: controlledOpen,
  onOpenChange,
  align = "start",
  triggerClassName = "",
  panelClassName = "",
  hoverOpen = true,
  showChevron = true,
  ariaLabel,
  children,
}: DropdownMenuProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : internalOpen;
  const setOpen = (next: boolean) => {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const panelId = useId();

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => setOpen(false), 140);
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isOpen]);

  useEffect(() => () => clearCloseTimer(), []);

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      window.requestAnimationFrame(() => {
        const firstLink = panelRef.current?.querySelector<HTMLElement>("a[href], button:not([disabled])");
        firstLink?.focus();
      });
    } else if (e.key === "Escape" && isOpen) {
      e.preventDefault();
      setOpen(false);
    }
  };

  const handlePanelKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!panelRef.current) return;
    const items = Array.from(
      panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")
    );
    if (items.length === 0) return;
    const idx = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(idx + 1) % items.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (idx <= 0) {
        triggerRef.current?.focus();
      } else {
        items[(idx - 1 + items.length) % items.length]?.focus();
      }
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1]?.focus();
    }
  };

  const alignClass = align === "end" ? "end-0" : "start-0";

  return (
    <div
      ref={containerRef}
      className="relative inline-block"
      onMouseEnter={
        hoverOpen
          ? () => {
              clearCloseTimer();
              setOpen(true);
            }
          : undefined
      }
      onMouseLeave={hoverOpen ? scheduleClose : undefined}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-haspopup="menu"
        aria-label={ariaLabel}
        onClick={() => setOpen(!isOpen)}
        onKeyDown={handleTriggerKeyDown}
        className={`inline-flex items-center gap-1.5 min-h-[40px] rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${triggerClassName}`}
      >
        <span>{label}</span>
        {showChevron && (
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        )}
      </button>

      {isOpen && (
        <div
          ref={panelRef}
          id={panelId}
          role="menu"
          onKeyDown={handlePanelKeyDown}
          onMouseEnter={hoverOpen ? clearCloseTimer : undefined}
          onMouseLeave={hoverOpen ? scheduleClose : undefined}
          className={`absolute top-full ${alignClass} z-50 mt-2 rounded-2xl border border-[#1C2124]/15 bg-white text-[#1C2124] shadow-xl ${panelClassName}`}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}
