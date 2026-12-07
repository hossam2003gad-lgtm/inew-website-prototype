import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  group?: string;
  badge?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  label?: string;
  ariaLabel?: string;
  disabled?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  className?: string;
  triggerClassName?: string;
  id?: string;
}

export function Select({
  value,
  onChange,
  options,
  placeholder = "Select...",
  label,
  ariaLabel,
  disabled = false,
  searchable,
  searchPlaceholder = "Filter options...",
  className = "",
  triggerClassName = "",
  id: providedId,
}: SelectProps) {
  const autoId = useId();
  const selectId = providedId ?? autoId;
  const listboxId = `${selectId}-listbox`;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightIdx, setHighlightIdx] = useState(0);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    width: number;
    placement: "bottom" | "top";
  }>({ top: 0, left: 0, width: 240, placement: "bottom" });

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectedOption = options.find((o) => o.value === value);
  const showSearch = searchable ?? options.length > 5;

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        (o.description?.toLowerCase().includes(q) ?? false) ||
        (o.group?.toLowerCase().includes(q) ?? false)
    );
  }, [options, query]);

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isRtl = document.documentElement.dir === "rtl";
    const width = Math.max(rect.width, 220);
    const maxDropdownH = 300;
    const spaceBelow = vh - rect.bottom;
    const spaceAbove = rect.top;
    const placement: "bottom" | "top" =
      spaceBelow < 240 && spaceAbove > spaceBelow ? "top" : "bottom";

    const rawLeft = isRtl ? rect.right - width : rect.left;
    const clampedLeft = Math.max(8, Math.min(rawLeft, vw - width - 8));
    const top =
      placement === "bottom"
        ? Math.min(vh - 80, rect.bottom + 6)
        : Math.max(8, rect.top - Math.min(maxDropdownH, options.length * 44 + 64) - 6);

    setCoords({ top, left: clampedLeft, width, placement });
  };

  useEffect(() => {
    if (!open) return;
    updatePosition();
    const idx = Math.max(
      0,
      filteredOptions.findIndex((o) => o.value === value && !o.disabled)
    );
    setHighlightIdx(idx);

    if (showSearch) {
      window.requestAnimationFrame(() => searchRef.current?.focus());
    }

    const onResizeOrScroll = () => updatePosition();
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
        setQuery("");
      }
    };

    window.addEventListener("resize", onResizeOrScroll);
    window.addEventListener("scroll", onResizeOrScroll, true);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      window.removeEventListener("resize", onResizeOrScroll);
      window.removeEventListener("scroll", onResizeOrScroll, true);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [open, showSearch]);

  const commitSelection = (opt: SelectOption) => {
    if (opt.disabled) return;
    onChange(opt.value);
    setOpen(false);
    setQuery("");
    triggerRef.current?.focus();
  };

  const moveHighlight = (delta: number) => {
    if (filteredOptions.length === 0) return;
    let next = highlightIdx;
    for (let i = 0; i < filteredOptions.length; i += 1) {
      next = (next + delta + filteredOptions.length) % filteredOptions.length;
      if (!filteredOptions[next].disabled) {
        setHighlightIdx(next);
        optionRefs.current[next]?.scrollIntoView({ block: "nearest" });
        break;
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      setQuery("");
      triggerRef.current?.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      moveHighlight(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      moveHighlight(-1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const opt = filteredOptions[highlightIdx];
      if (opt) commitSelection(opt);
    } else if (e.key === "Tab") {
      setOpen(false);
      setQuery("");
    }
  };

  return (
    <div className={`relative ${className}`} onKeyDown={handleKeyDown}>
      {label && (
        <label
          htmlFor={selectId}
          className="mb-1.5 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]"
        >
          {label}
        </label>
      )}
      <button
        ref={triggerRef}
        id={selectId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-label={ariaLabel ?? label}
        onClick={() => !disabled && setOpen((v) => !v)}
        className={`flex w-full min-h-[44px] items-center justify-between gap-2 rounded-xl border border-[#1C2124]/20 bg-white px-3.5 py-2 text-start text-sm font-medium text-[#1C2124] shadow-xs hover:border-[#1C2124]/40 disabled:bg-[#F3F4F6] disabled:text-[#4B5358] disabled:cursor-not-allowed transition-colors ${triggerClassName}`}
      >
        <span className="flex items-center gap-2 truncate">
          {selectedOption?.icon}
          <span className="truncate">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#4B5358] transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            data-placement={coords.placement}
            style={{
              position: "fixed",
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: `${coords.width}px`,
            }}
            className="z-[95] overflow-hidden rounded-2xl border border-[#1C2124]/15 bg-white text-[#1C2124] shadow-2xl"
          >
            {showSearch && (
              <div className="border-b border-[#1C2124]/10 p-2 bg-[#FAF8F4]">
                <div className="relative flex items-center">
                  <Search
                    className="pointer-events-none absolute start-2.5 h-4 w-4 text-[#4B5358]"
                    aria-hidden="true"
                  />
                  <input
                    ref={searchRef}
                    type="text"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setHighlightIdx(0);
                    }}
                    placeholder={searchPlaceholder}
                    aria-label={searchPlaceholder}
                    className="w-full rounded-lg border border-[#1C2124]/15 bg-white py-1.5 ps-8 pe-2.5 text-base md:text-sm text-[#1C2124] placeholder:text-[#4B5358]"
                  />
                </div>
              </div>
            )}

            <div className="max-h-64 overflow-y-auto overscroll-contain p-1.5">
              {filteredOptions.length === 0 ? (
                <div className="px-3 py-4 text-center text-xs text-[#4B5358]">
                  No matching options
                </div>
              ) : (
                filteredOptions.map((opt, idx) => {
                  const selected = opt.value === value;
                  const highlighted = idx === highlightIdx;
                  const prevGroup = idx > 0 ? filteredOptions[idx - 1].group : undefined;
                  const showGroup = opt.group && opt.group !== prevGroup;

                  return (
                    <div key={`${opt.value}-${idx}`}>
                      {showGroup && (
                        <div className="px-2.5 pt-2 pb-1 text-[11px] font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                          {opt.group}
                        </div>
                      )}
                      <button
                        ref={(el) => {
                          optionRefs.current[idx] = el;
                        }}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        disabled={opt.disabled}
                        onMouseEnter={() => setHighlightIdx(idx)}
                        onClick={() => commitSelection(opt)}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-start text-sm transition-colors ${
                          selected
                            ? "bg-[#FFF6DC] font-bold text-[#1C2124]"
                            : highlighted
                            ? "bg-[#FAF8F4] text-[#1C2124]"
                            : "text-[#2C3236]"
                        } ${opt.disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            {opt.icon}
                            <span className="truncate">{opt.label}</span>
                            {opt.badge && (
                              <span className="rounded-full bg-[#1C2124]/10 px-2 py-0.5 text-[11px] font-semibold">
                                {opt.badge}
                              </span>
                            )}
                          </div>
                          {opt.description && (
                            <p className="mt-0.5 line-clamp-2 text-xs text-[#4B5358]">
                              {opt.description}
                            </p>
                          )}
                        </div>
                        {selected && (
                          <Check className="h-4 w-4 shrink-0 text-[#0369A1]" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
