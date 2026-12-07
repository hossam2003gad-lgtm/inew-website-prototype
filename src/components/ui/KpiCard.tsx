import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

export interface KpiCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon?: ReactNode;
  accent?: "yellow" | "sky" | "emerald" | "red";
  badge?: string;
  onClick?: () => void;
  className?: string;
}

const ACCENT_BAR: Record<NonNullable<KpiCardProps["accent"]>, string> = {
  yellow: "from-[#FFD357] to-[#D97706]",
  sky: "from-[#0369A1] to-[#0284C7]",
  emerald: "from-[#15803D] to-[#16A34A]",
  red: "from-[#B91C1C] to-[#DC2626]",
};

const ICON_BG: Record<NonNullable<KpiCardProps["accent"]>, string> = {
  yellow: "bg-[#FFF6DC] text-[#1C2124] border border-[#FFD357]",
  sky: "bg-[#E0F2FE] text-[#0369A1] border border-[#0369A1]/20",
  emerald: "bg-[#DCFCE7] text-[#15803D] border border-[#15803D]/20",
  red: "bg-[#FEE2E2] text-[#B91C1C] border border-[#B91C1C]/20",
};

export function KpiCard({
  label,
  value,
  sublabel,
  icon,
  accent = "yellow",
  badge,
  onClick,
  className = "",
}: KpiCardProps) {
  const interactiveProps = onClick
    ? {
        role: "button" as const,
        tabIndex: 0,
        onClick,
        onKeyDown: (e: React.KeyboardEvent) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick();
          }
        },
      }
    : {};

  return (
    <div
      {...interactiveProps}
      className={`group relative overflow-hidden rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs transition-all ${
        onClick
          ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-3 focus-visible:outline-[#0369A1]"
          : ""
      } ${className}`}
    >
      <div
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r rtl:bg-gradient-to-l ${ACCENT_BAR[accent]}`}
      />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
              {label}
            </span>
            {badge && (
              <span className="rounded-full bg-[#FAF8F4] border border-[#1C2124]/10 px-2 py-0.5 text-[11px] font-semibold text-[#1C2124]">
                {badge}
              </span>
            )}
          </div>
          <div className="mt-2 font-editorial text-3xl font-extrabold tabular-nums text-[#1C2124]">
            {value}
          </div>
          {sublabel && (
            <p className="mt-1.5 text-xs text-[#4B5358] leading-relaxed">{sublabel}</p>
          )}
        </div>
        {icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${ICON_BG[accent]}`}
          >
            {icon}
          </div>
        )}
      </div>
      {onClick && (
        <div className="mt-3 flex items-center justify-end text-xs font-bold text-[#0369A1]">
          <ArrowUpRight className="h-4 w-4 rtl:rotate-180 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

export interface DonutKpiCardProps {
  label: string;
  percent: number;
  sublabel: string;
  colorHex?: string;
}

export function DonutKpiCard({
  label,
  percent,
  sublabel,
  colorHex = "#0369A1",
}: DonutKpiCardProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-[#1C2124]/12 bg-white p-4 shadow-xs">
      <div className="relative h-16 w-16 shrink-0">
        <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90" aria-hidden="true">
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="#E5E7EB"
            strokeWidth="7"
          />
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke={colorHex}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-sm font-extrabold tabular-nums text-[#1C2124]">
          {clamped}%
        </div>
      </div>
      <div className="min-w-0">
        <div className="text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
          {label}
        </div>
        <div className="mt-0.5 text-sm font-semibold text-[#1C2124] leading-snug">
          {sublabel}
        </div>
      </div>
    </div>
  );
}
