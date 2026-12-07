import { useId, useState } from "react";
import type { GlossaryEntry } from "../data/inewData";

interface GlossaryTermProps {
  termKey: string;
  glossary: GlossaryEntry[];
  children?: string;
}

export function GlossaryTerm({ termKey, glossary, children }: GlossaryTermProps) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();
  const entry = glossary.find((g) => g.term.toLowerCase() === termKey.toLowerCase());
  const label = children ?? termKey;

  if (!entry) {
    return <span>{label}</span>;
  }

  return (
    <span
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-describedby={open ? tooltipId : undefined}
        aria-expanded={open}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
        className="inline border-b-2 border-dotted border-[#0369A1] font-semibold text-[#1C2124] hover:bg-[#FFF6DC] focus-visible:bg-[#FFF6DC] px-0.5 rounded-xs transition-colors cursor-help"
      >
        {label}
      </button>
      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-40 w-72 sm:w-80 rounded-xl bg-[#1C2124] text-[#FAF8F4] p-3.5 text-xs leading-relaxed shadow-xl border border-white/10 text-left"
        >
          <span className="block font-bold text-[#FFD357] uppercase tracking-wider text-[10px] mb-1">
            Glossary · {entry.term}
          </span>
          <span className="block font-medium text-white mb-1">{entry.shortDef}</span>
          <span className="block text-[#C6C8C9] text-[11px]">{entry.fullDef}</span>
        </span>
      )}
    </span>
  );
}
