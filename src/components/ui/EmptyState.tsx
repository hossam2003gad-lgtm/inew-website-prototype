import type { ReactNode } from "react";
import { SearchX } from "lucide-react";

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#1C2124]/20 bg-[#FAF8F4] px-6 py-10 text-center ${className}`}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF6DC] text-[#1C2124] border border-[#FFD357]">
        {icon ?? <SearchX className="h-6 w-6" aria-hidden="true" />}
      </div>
      <h3 className="mt-4 font-editorial text-lg font-bold text-[#1C2124]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#4B5358] leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 min-h-[44px] rounded-xl bg-[#1C2124] px-4 py-2 text-sm font-bold text-[#FFD357] hover:bg-[#2C3236] transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
