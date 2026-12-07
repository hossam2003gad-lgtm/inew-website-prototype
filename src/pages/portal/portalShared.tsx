import { useState, type ReactNode } from "react";
import { Lock, ShieldAlert } from "lucide-react";
import { useI18n } from "../../context/I18nContext";
import type { PortalRole } from "../../types/auth";
import type { WorkflowStatus } from "../../types/cms";
import type { LocaleCode, LocalizedString } from "../../types/i18n";

export function InewStarburstLogo({
  size = 32,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  // 12-ray geometric starburst mark faithful to INEW's brand identity
  const rays = Array.from({ length: 12 }, (_, idx) => idx * 30);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="20" cy="20" r="19" fill="#FFD357" />
      <g transform="translate(20 20)">
        {rays.map((deg) => (
          <polygon
            key={deg}
            points="-1.6,-4 0,-15.5 1.6,-4"
            fill="#1C2124"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx="0" cy="0" r="4.2" fill="#1C2124" />
        <circle cx="0" cy="0" r="1.8" fill="#FFD357" />
      </g>
    </svg>
  );
}

const ROLE_STYLES: Record<PortalRole, { label: string; cls: string }> = {
  admin: {
    label: "Super Admin",
    cls: "bg-[#FFF6DC] text-[#1C2124] border border-[#FFD357]",
  },
  editor: {
    label: "Editorial Lead",
    cls: "bg-[#E0F2FE] text-[#0369A1] border border-[#0369A1]/25",
  },
  researcher: {
    label: "Monitor Researcher",
    cls: "bg-[#DCFCE7] text-[#15803D] border border-[#15803D]/25",
  },
  member: {
    label: "Member Contributor",
    cls: "bg-[#F3F4F6] text-[#2C3236] border border-[#1C2124]/15",
  },
};

export function RoleBadge({
  role,
  className = "",
}: {
  role: PortalRole;
  className?: string;
}) {
  const meta = ROLE_STYLES[role] ?? ROLE_STYLES.member;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${meta.cls} ${className}`}
    >
      {meta.label}
    </span>
  );
}

const WORKFLOW_STYLES: Record<WorkflowStatus, string> = {
  draft: "bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/40",
  in_review: "bg-[#E0F2FE] text-[#0369A1] border border-[#0369A1]/30",
  scheduled: "bg-[#EDE9FE] text-[#5B21B6] border border-[#7C3AED]/30",
  published: "bg-[#DCFCE7] text-[#15803D] border border-[#15803D]/30",
  archived: "bg-[#F3F4F6] text-[#4B5358] border border-[#1C2124]/15",
};

export function WorkflowBadge({
  status,
  className = "",
}: {
  status: WorkflowStatus;
  className?: string;
}) {
  const { pack } = useI18n();
  const labels: Record<WorkflowStatus, string> = {
    draft: pack.portal.statusDraft,
    in_review: pack.portal.statusInReview,
    scheduled: pack.portal.statusScheduled,
    published: pack.portal.statusPublished,
    archived: pack.portal.statusArchived,
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${WORKFLOW_STYLES[status]} ${className}`}
    >
      {labels[status]}
    </span>
  );
}

export function PortalHero({
  eyebrow,
  title,
  subtitle,
  badge,
  actions,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  badge?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-[#1C2124]/12 bg-[#1C2124] p-5 sm:p-6 lg:p-7 text-[#FAF8F4] shadow-sm">
      {/* Subtle restrained starburst geometric watermark */}
      <div
        className="pointer-events-none absolute -end-10 -top-10 opacity-10"
        aria-hidden="true"
      >
        <InewStarburstLogo size={180} />
      </div>
      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD357]/35 bg-[#FFD357]/12 px-3 py-1 text-xs font-bold text-[#FFD357]">
              {eyebrow}
            </span>
            {badge}
          </div>
          <h1 className="mt-3 font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-[#FAF8F4]/80 leading-relaxed">{subtitle}</p>
        </div>
        {actions && (
          <div className="flex shrink-0 flex-wrap items-center gap-2 rounded-2xl border border-white/15 bg-white/8 p-2 backdrop-blur-xs">
            {actions}
          </div>
        )}
      </div>
    </section>
  );
}

export function RestrictedNotice({
  message,
  requiredRoles,
}: {
  message?: string;
  requiredRoles?: string;
}) {
  const { pack } = useI18n();
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-2xl border border-[#F59E0B]/40 bg-[#FFFBEB] px-4 py-3.5 text-sm text-[#78350F]"
    >
      <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" aria-hidden="true" />
      <div className="min-w-0">
        <div className="font-bold flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{message ?? pack.portal.restrictedNotice}</span>
        </div>
        {requiredRoles && (
          <p className="mt-0.5 text-xs text-[#92400E]">
            Permitted roles: {requiredRoles}. Use the topbar Role Switcher to preview permissions.
          </p>
        )}
      </div>
    </div>
  );
}

export function MultilingualLocalizedInput({
  label,
  value,
  onChange,
  disabled = false,
  multiline = false,
  placeholder = "",
}: {
  label: string;
  value: LocalizedString;
  onChange: (next: LocalizedString) => void;
  disabled?: boolean;
  multiline?: boolean;
  placeholder?: string;
}) {
  const { localesMeta } = useI18n();
  const [activeLoc, setActiveLoc] = useState<LocaleCode>("en");

  const currentVal = value[activeLoc] ?? "";
  const isRtlLoc = activeLoc === "ar";

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
          {label}
        </label>
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label={`${label} language selector`}>
          {localesMeta.map((m) => {
            const filled = Boolean(value[m.code]?.trim());
            const active = activeLoc === m.code;
            return (
              <button
                key={m.code}
                type="button"
                onClick={() => setActiveLoc(m.code)}
                className={`rounded-lg px-2 py-0.5 text-[11px] font-bold transition-colors ${
                  active
                    ? "bg-[#1C2124] text-[#FFD357]"
                    : filled
                    ? "bg-[#DCFCE7] text-[#15803D] hover:bg-[#BBF7D0]"
                    : "bg-[#FAF8F4] text-[#4B5358] border border-[#1C2124]/15 hover:bg-[#FFF6DC]"
                }`}
              >
                {m.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {multiline ? (
        <textarea
          rows={2}
          dir={isRtlLoc ? "rtl" : "ltr"}
          value={currentVal}
          disabled={disabled}
          placeholder={placeholder || `Enter ${activeLoc.toUpperCase()} text...`}
          onChange={(e) =>
            onChange({
              ...value,
              [activeLoc]: e.target.value,
            })
          }
          className="w-full rounded-xl border border-[#1C2124]/20 bg-white px-3.5 py-2 text-base md:text-sm text-[#1C2124] disabled:bg-[#F3F4F6] disabled:text-[#4B5358]"
        />
      ) : (
        <input
          type="text"
          dir={isRtlLoc ? "rtl" : "ltr"}
          value={currentVal}
          disabled={disabled}
          placeholder={placeholder || `Enter ${activeLoc.toUpperCase()} text...`}
          onChange={(e) =>
            onChange({
              ...value,
              [activeLoc]: e.target.value,
            })
          }
          className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 bg-white px-3.5 py-2 text-base md:text-sm text-[#1C2124] disabled:bg-[#F3F4F6] disabled:text-[#4B5358]"
        />
      )}
    </div>
  );
}
