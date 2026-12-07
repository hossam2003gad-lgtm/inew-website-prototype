import { useId, useRef, type ReactNode } from "react";

export interface TabItem {
  id: string;
  label: string;
  badge?: string | number;
  icon?: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  variant?: "pills" | "underline" | "dark";
  ariaLabel?: string;
  className?: string;
  panelClassName?: string;
}

export function Tabs({
  items,
  activeId,
  onChange,
  variant = "pills",
  ariaLabel = "Section tabs",
  className = "",
  panelClassName = "",
}: TabsProps) {
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const isRtl = document.documentElement.dir === "rtl";
    const enabledIndices = items
      .map((item, idx) => (!item.disabled ? idx : -1))
      .filter((idx) => idx !== -1);
    if (enabledIndices.length === 0) return;

    const currentPos = enabledIndices.indexOf(index);
    let targetPos = -1;

    if (e.key === "ArrowRight") {
      targetPos = isRtl
        ? (currentPos - 1 + enabledIndices.length) % enabledIndices.length
        : (currentPos + 1) % enabledIndices.length;
    } else if (e.key === "ArrowLeft") {
      targetPos = isRtl
        ? (currentPos + 1) % enabledIndices.length
        : (currentPos - 1 + enabledIndices.length) % enabledIndices.length;
    } else if (e.key === "Home") {
      targetPos = 0;
    } else if (e.key === "End") {
      targetPos = enabledIndices.length - 1;
    }

    if (targetPos !== -1) {
      e.preventDefault();
      const targetIdx = enabledIndices[targetPos];
      onChange(items[targetIdx].id);
      tabRefs.current[targetIdx]?.focus();
    }
  };

  const activeItem = items.find((i) => i.id === activeId) ?? items[0];

  const listStyle =
    variant === "underline"
      ? "flex overflow-x-auto border-b border-[#1C2124]/15 gap-2"
      : variant === "dark"
      ? "flex flex-wrap gap-2 rounded-2xl bg-[#1C2124] p-1.5"
      : "flex flex-wrap gap-2";

  return (
    <div className={className}>
      <div role="tablist" aria-label={ariaLabel} className={listStyle}>
        {items.map((item, idx) => {
          const selected = item.id === activeItem?.id;
          const tabId = `${baseId}-tab-${item.id}`;
          const panelId = `${baseId}-panel-${item.id}`;

          let btnClass = "";
          if (variant === "underline") {
            btnClass = selected
              ? "border-b-2 border-[#1C2124] text-[#1C2124] font-bold"
              : "border-b-2 border-transparent text-[#4B5358] hover:text-[#1C2124] font-semibold";
          } else if (variant === "dark") {
            btnClass = selected
              ? "bg-[#FFD357] text-[#1C2124] font-bold shadow-xs"
              : "text-[#FAF8F4]/80 hover:text-white hover:bg-white/10 font-semibold";
          } else {
            btnClass = selected
              ? "bg-[#1C2124] text-[#FFD357] font-bold shadow-xs"
              : "border border-[#1C2124]/15 bg-white text-[#2C3236] hover:bg-[#FFF6DC] font-semibold";
          }

          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={tabId}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              disabled={item.disabled}
              onClick={() => !item.disabled && onChange(item.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${btnClass}`}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                    selected
                      ? variant === "dark"
                        ? "bg-[#1C2124]/15 text-[#1C2124]"
                        : "bg-white/15 text-current"
                      : "bg-[#1C2124]/10 text-[#4B5358]"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeItem && activeItem.content != null && (
        <div
          id={`${baseId}-panel-${activeItem.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeItem.id}`}
          tabIndex={0}
          className={`mt-4 outline-none ${panelClassName}`}
        >
          {activeItem.content}
        </div>
      )}
    </div>
  );
}
