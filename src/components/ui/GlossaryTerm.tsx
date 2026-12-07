import { Fragment, useEffect, useId, useRef, useState } from "react";
import type { GlossaryEntry } from "../../types/cms";
import type { LocaleCode } from "../../types/i18n";

export interface GlossaryTermProps {
  termKey: string;
  glossary: GlossaryEntry[];
  locale?: LocaleCode;
  tooltipPrefix?: string;
  children?: string;
}

export function GlossaryTerm({
  termKey,
  glossary,
  locale = "en",
  tooltipPrefix = "Glossary",
  children,
}: GlossaryTermProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ align: "center" | "start" | "end" }>({ align: "center" });
  const tooltipId = useId();
  const wrapperRef = useRef<HTMLSpanElement | null>(null);

  const entry = glossary.find(
    (g) =>
      g.term.toLowerCase() === termKey.toLowerCase() ||
      (g.localizedTerm?.[locale]?.toLowerCase() === termKey.toLowerCase())
  );
  const label = children ?? termKey;

  useEffect(() => {
    if (!open || !wrapperRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    if (rect.left < 150) {
      setCoords({ align: document.documentElement.dir === "rtl" ? "end" : "start" });
    } else if (vw - rect.right < 150) {
      setCoords({ align: document.documentElement.dir === "rtl" ? "start" : "end" });
    } else {
      setCoords({ align: "center" });
    }

    const handleOutside = (e: MouseEvent | FocusEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("focusin", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("focusin", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  if (!entry) {
    return <span>{label}</span>;
  }

  const displayTerm = entry.localizedTerm?.[locale] ?? entry.term;
  const displayShort = entry.localizedShortDef?.[locale] ?? entry.shortDef;
  const displayFull = entry.localizedFullDef?.[locale] ?? entry.fullDef;

  const alignClass =
    coords.align === "start"
      ? "start-0"
      : coords.align === "end"
      ? "end-0"
      : "left-1/2 -translate-x-1/2";

  return (
    <span
      ref={wrapperRef}
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-describedby={open ? tooltipId : undefined}
        aria-expanded={open}
        onFocus={() => setOpen(true)}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="inline border-b-2 border-dotted border-[#0369A1] font-semibold text-current hover:bg-[#FFF6DC] hover:text-[#1C2124] focus-visible:bg-[#FFF6DC] focus-visible:text-[#1C2124] px-0.5 rounded-xs transition-colors cursor-help"
      >
        {label}
      </button>
      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className={`absolute bottom-full ${alignClass} mb-2 z-50 w-[min(20rem,calc(100vw-2rem))] rounded-xl bg-[#1C2124] text-[#FAF8F4] p-3.5 text-xs leading-relaxed shadow-xl border border-white/15 text-start`}
        >
          <span className="block font-bold text-[#FFD357] uppercase tracking-wider rtl:tracking-normal text-[11px] mb-1">
            {tooltipPrefix} · {displayTerm}
          </span>
          <span className="block font-semibold text-white mb-1">{displayShort}</span>
          <span className="block text-[#D1D5DB] text-xs">{displayFull}</span>
        </span>
      )}
    </span>
  );
}

export interface GlossaryRichTextProps {
  text: string;
  glossary: GlossaryEntry[];
  locale?: LocaleCode;
  tooltipPrefix?: string;
}

export function GlossaryRichText({
  text,
  glossary,
  locale = "en",
  tooltipPrefix = "Glossary",
}: GlossaryRichTextProps) {
  if (!text || glossary.length === 0) return <>{text}</>;

  const terms = glossary
    .map((g) => g.localizedTerm?.[locale] ?? g.term)
    .filter((t) => t.trim().length > 2)
    .sort((a, b) => b.length - a.length);

  if (terms.length === 0) return <>{text}</>;

  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const regex = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, idx) => {
        const matched = glossary.find(
          (g) =>
            g.term.toLowerCase() === part.toLowerCase() ||
            g.localizedTerm?.[locale]?.toLowerCase() === part.toLowerCase()
        );
        if (!matched) return <Fragment key={idx}>{part}</Fragment>;
        return (
          <GlossaryTerm
            key={idx}
            termKey={matched.term}
            glossary={glossary}
            locale={locale}
            tooltipPrefix={tooltipPrefix}
          >
            {part}
          </GlossaryTerm>
        );
      })}
    </>
  );
}
