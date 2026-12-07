import { useId, useRef, useState } from "react";
import { ANATOMY_LAYERS } from "../../data/declaration";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { GlossaryRichText } from "../ui";

export function CityExplainer() {
  const { cmsState } = useCms();
  const { locale, pack, isRtl } = useI18n();

  const [layerIdx, setLayerIdx] = useState(0);
  const [hotspotIdx, setHotspotIdx] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();

  const layer = ANATOMY_LAYERS[layerIdx] ?? ANATOMY_LAYERS[0];
  const hotspot = layer.hotspots[hotspotIdx] ?? layer.hotspots[0];

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let nextIdx = -1;
    if (e.key === "ArrowRight") {
      nextIdx = isRtl
        ? (idx - 1 + ANATOMY_LAYERS.length) % ANATOMY_LAYERS.length
        : (idx + 1) % ANATOMY_LAYERS.length;
    } else if (e.key === "ArrowLeft") {
      nextIdx = isRtl
        ? (idx + 1) % ANATOMY_LAYERS.length
        : (idx - 1 + ANATOMY_LAYERS.length) % ANATOMY_LAYERS.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = ANATOMY_LAYERS.length - 1;
    }
    if (nextIdx !== -1) {
      e.preventDefault();
      setLayerIdx(nextIdx);
      setHotspotIdx(0);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const tabId = (idx: number) => `${baseId}-layer-tab-${idx}`;
  const panelId = (idx: number) => `${baseId}-layer-panel-${idx}`;

  return (
    <section
      id="city-explainer"
      aria-labelledby="city-explainer-heading"
      className="py-12 sm:py-16 border-t border-[#1C2124]/10 bg-[#FAF8F4]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.14em] rtl:tracking-normal text-[#0369A1] mb-2">
            {pack.explainer.kicker}
          </p>
          <h2
            id="city-explainer-heading"
            className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C2124]"
          >
            {pack.explainer.heading}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#4B5358] leading-relaxed">
            {pack.explainer.desc}
          </p>
        </div>

        {/* WAI-ARIA Time Layer Tablist */}
        <div
          role="tablist"
          aria-label={pack.explainer.heading}
          className="flex flex-wrap gap-2.5 mb-6"
        >
          {ANATOMY_LAYERS.map((l, idx) => {
            const active = idx === layerIdx;
            return (
              <button
                key={l.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={tabId(idx)}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={panelId(idx)}
                tabIndex={active ? 0 : -1}
                onClick={() => {
                  setLayerIdx(idx);
                  setHotspotIdx(0);
                }}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`min-h-[44px] rounded-xl border px-4 py-2 text-xs sm:text-sm font-bold transition-colors ${
                  active
                    ? "border-[#1C2124] bg-[#1C2124] text-[#FFD357]"
                    : "border-[#1C2124]/15 bg-white text-[#1C2124] hover:bg-[#FFF6DC]"
                }`}
              >
                {l.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Active Layer Tabpanel */}
        <div
          id={panelId(layerIdx)}
          role="tabpanel"
          aria-labelledby={tabId(layerIdx)}
          tabIndex={0}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch outline-none"
        >
          {/* Architectural Urban Street Diagram (Non-Graphic Structural Harm) */}
          <div className="lg:col-span-7 rounded-2xl border border-[#1C2124]/15 bg-[#1C2124] p-4 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#D1D5DB] mb-3">
              <span>
                <strong className="text-[#FFD357]">{layer.when}</strong>
              </span>
              <span>{pack.explainer.hotspotsHeading}</span>
            </div>

            {/* Clean Architectural Street Canvas with HTML Translated Building Badges */}
            <div className="relative w-full aspect-[16/9] overflow-hidden rounded-xl border border-white/10 bg-[#182026]">
              <svg
                viewBox="0 0 800 450"
                className="w-full h-full block"
                role="img"
                aria-label={`${pack.explainer.heading} — ${layer.when}`}
              >
                <defs>
                  <linearGradient id="streetSky" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={
                        layerIdx === 0
                          ? "#1E293B"
                          : layerIdx === 1
                          ? "#172029"
                          : "#14181D"
                      }
                    />
                    <stop offset="100%" stopColor="#2C353D" />
                  </linearGradient>
                </defs>

                {/* Sky & Roadway */}
                <rect x="0" y="0" width="800" height="350" fill="url(#streetSky)" />
                <rect x="0" y="340" width="800" height="110" fill="#111518" />
                <line
                  x1="0"
                  y1="370"
                  x2="800"
                  y2="370"
                  stroke="#64748B"
                  strokeDasharray="16 12"
                  strokeWidth="2.5"
                />

                {/* Building 1: District Hospital */}
                <g opacity={layerIdx === 1 ? 0.65 : 0.94}>
                  <polygon points="195,135 222,120 222,325 195,340" fill="#262C30" />
                  <polygon points="45,135 72,120 222,120 195,135" fill="#525B61" />
                  <rect
                    x="45"
                    y="135"
                    width="150"
                    height="205"
                    rx="2"
                    fill="#3D4448"
                    stroke="#6B7280"
                    strokeWidth="1.4"
                  />
                  <rect
                    x="108"
                    y="152"
                    width="24"
                    height="8"
                    fill={layerIdx === 1 ? "#EF4444" : "#E0F2FE"}
                  />
                  <rect
                    x="116"
                    y="144"
                    width="8"
                    height="24"
                    fill={layerIdx === 1 ? "#EF4444" : "#E0F2FE"}
                  />
                  {[200, 240, 280].map((y) => (
                    <g key={y}>
                      <rect
                        x="65"
                        y={y}
                        width="26"
                        height="22"
                        fill={layerIdx === 1 ? "#1C2124" : "#FFE29A"}
                        opacity="0.78"
                      />
                      <rect
                        x="107"
                        y={y}
                        width="26"
                        height="22"
                        fill={layerIdx === 1 ? "#1C2124" : "#FFE29A"}
                        opacity="0.78"
                      />
                      <rect
                        x="149"
                        y={y}
                        width="26"
                        height="22"
                        fill={layerIdx === 1 ? "#1C2124" : "#FFE29A"}
                        opacity="0.78"
                      />
                    </g>
                  ))}
                </g>

                {/* Building 2: Apartments & Water Pump */}
                <g opacity={layerIdx === 0 ? 0.95 : 0.52}>
                  <polygon points="415,100 444,82 444,322 415,340" fill="#1A1F23" />
                  <polygon points="235,100 264,82 444,82 415,100" fill="#464E54" />
                  <rect
                    x="235"
                    y="100"
                    width="180"
                    height="240"
                    rx="2"
                    fill="#2C3236"
                    stroke="#6B7280"
                    strokeWidth="1.4"
                  />
                  {[145, 190, 235, 280].map((y) => (
                    <g key={y}>
                      <rect
                        x="255"
                        y={y}
                        width="32"
                        height="24"
                        fill={layerIdx === 0 ? "#FFD357" : "#181C1F"}
                        opacity="0.74"
                      />
                      <rect
                        x="308"
                        y={y}
                        width="32"
                        height="24"
                        fill={layerIdx === 0 ? "#FFD357" : "#181C1F"}
                        opacity="0.74"
                      />
                      <rect
                        x="361"
                        y={y}
                        width="32"
                        height="24"
                        fill={layerIdx === 0 ? "#FFD357" : "#181C1F"}
                        opacity="0.74"
                      />
                    </g>
                  ))}
                </g>

                {/* Layer 0: Blast & Fragmentation Radius */}
                {layerIdx === 0 && (
                  <g>
                    <circle cx="305" cy="225" r="76" fill="#FFD357" opacity="0.18" />
                    <circle
                      cx="305"
                      cy="225"
                      r="76"
                      fill="none"
                      stroke="#FFD357"
                      strokeDasharray="6 4"
                      strokeWidth="1.5"
                    />
                    <circle cx="305" cy="225" r="32" fill="#EF4444" opacity="0.35" />
                  </g>
                )}

                {/* Layer 1+: Severed Utility & Rubble */}
                {layerIdx >= 1 && (
                  <g>
                    <polygon points="240,340 295,295 360,315 415,340" fill="#4B5358" />
                    <line
                      x1="200"
                      y1="315"
                      x2="440"
                      y2="315"
                      stroke="#38BDF8"
                      strokeWidth="2.5"
                      strokeDasharray="6 6"
                      opacity="0.7"
                    />
                  </g>
                )}

                {/* Building 3: School & Market */}
                <g opacity={layerIdx === 0 ? 0.95 : layerIdx === 1 ? 0.68 : 0.56}>
                  <polygon points="620,150 644,136 644,326 620,340" fill="#23292D" />
                  <polygon points="460,150 484,136 644,136 620,150" fill="#525B61" />
                  <rect
                    x="460"
                    y="150"
                    width="160"
                    height="190"
                    rx="2"
                    fill="#3D4448"
                    stroke="#6B7280"
                    strokeWidth="1.4"
                  />

                  <polygon points="760,205 780,192 780,327 760,340" fill="#1A1F23" />
                  <polygon points="645,205 665,192 780,192 760,205" fill="#464E54" />
                  <rect
                    x="645"
                    y="205"
                    width="115"
                    height="135"
                    rx="2"
                    fill="#2C3236"
                    stroke="#6B7280"
                    strokeWidth="1.4"
                  />
                </g>

                {/* Layer 2: Unexploded Ordnance (UXO) Hazards */}
                {layerIdx === 2 && (
                  <g>
                    <circle cx="235" cy="316" r="11" fill="#DC2626" />
                    <text
                      x="235"
                      y="320"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="12"
                      fontWeight="800"
                    >
                      !
                    </text>
                    <circle cx="425" cy="318" r="11" fill="#DC2626" />
                    <text
                      x="425"
                      y="322"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="12"
                      fontWeight="800"
                    >
                      !
                    </text>
                  </g>
                )}
              </svg>

              {/* Translated Responsive HTML Building Labels (Legible on 360px & RTL) */}
              <div
                style={{ left: "15%", top: "24%" }}
                className="pointer-events-none -translate-x-1/2 absolute rounded bg-[#1C2124]/85 px-2 py-0.5 text-[10px] sm:text-xs font-bold text-white border border-white/15 whitespace-nowrap"
              >
                {pack.explainer.streetLabelHospital}
              </div>
              <div
                style={{ left: "41%", top: "16%" }}
                className="pointer-events-none -translate-x-1/2 absolute rounded bg-[#1C2124]/85 px-2 py-0.5 text-[10px] sm:text-xs font-bold text-[#FFD357] border border-white/15 whitespace-nowrap"
              >
                {pack.explainer.streetLabelApartments}
              </div>
              <div
                style={{ left: "67%", top: "27%" }}
                className="pointer-events-none -translate-x-1/2 absolute rounded bg-[#1C2124]/85 px-2 py-0.5 text-[10px] sm:text-xs font-bold text-white border border-white/15 whitespace-nowrap"
              >
                {pack.explainer.streetLabelSchool}
              </div>
              <div
                style={{ left: "88%", top: "39%" }}
                className="pointer-events-none -translate-x-1/2 absolute rounded bg-[#1C2124]/85 px-2 py-0.5 text-[10px] sm:text-xs font-bold text-white border border-white/15 whitespace-nowrap"
              >
                {pack.explainer.streetLabelMarket}
              </div>

              {/* Distinct Numbered Hotspot Pins */}
              {layer.hotspots.map((h, idx) => {
                const active = idx === hotspotIdx;
                return (
                  <button
                    key={h.id}
                    type="button"
                    aria-label={`${h.buildingTag} — ${h.title}`}
                    aria-pressed={active}
                    onClick={() => setHotspotIdx(idx)}
                    style={{ left: `${h.x}%`, top: `${h.y}%` }}
                    className={`absolute pin-float h-8 w-8 rounded-full font-extrabold text-xs flex items-center justify-center shadow-lg border-2 transition-transform ${
                      active
                        ? "bg-[#FFD357] text-[#1C2124] border-white scale-110 ring-4 ring-[#FFD357]/35"
                        : "bg-white text-[#1C2124] border-[#1C2124] hover:scale-105"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-xs text-[#D1D5DB] leading-relaxed">
              {layer.summary}
            </p>
          </div>

          {/* Hotspot Explanation & Source Panel */}
          <div className="lg:col-span-5 rounded-2xl border border-[#1C2124]/15 bg-white p-6 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <span className="rounded-full border border-[#FFD357] bg-[#FFF6DC] px-3 py-1 text-xs font-bold text-[#1C2124]">
                  {hotspot.buildingTag} · 0{hotspotIdx + 1}
                </span>

                <div className="flex gap-1.5" role="group" aria-label={pack.explainer.hotspotsHeading}>
                  {layer.hotspots.map((h, idx) => (
                    <button
                      key={h.id}
                      type="button"
                      aria-label={`${idx + 1}: ${h.title}`}
                      aria-pressed={idx === hotspotIdx}
                      onClick={() => setHotspotIdx(idx)}
                      className={`h-8 w-8 rounded-lg text-xs font-bold border transition-colors ${
                        idx === hotspotIdx
                          ? "bg-[#1C2124] text-[#FFD357] border-[#1C2124]"
                          : "bg-[#FAF8F4] text-[#2C3236] border-[#1C2124]/15 hover:bg-[#FFF6DC]"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              <h3
                className="font-editorial text-2xl font-bold text-[#1C2124]"
                aria-live="polite"
              >
                {hotspot.title}
              </h3>

              <p className="mt-3 text-sm sm:text-base text-[#2C3236] leading-relaxed">
                <GlossaryRichText
                  text={hotspot.body}
                  glossary={cmsState.glossary}
                  locale={locale}
                  tooltipPrefix={pack.common.glossaryTooltipPrefix}
                />
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-[#1C2124]/10 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                {pack.explainer.sourceLabel}
              </div>
              <div className="text-xs font-semibold text-[#0369A1]">
                {hotspot.source}
              </div>
              <p className="text-xs text-[#4B5358] leading-relaxed">
                {pack.explainer.ethicalNote}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
