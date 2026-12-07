import { useState } from "react";
import { ANATOMY_LAYERS } from "../data/inewData";

export function CityExplainer() {
  const [layerIdx, setLayerIdx] = useState(0);
  const [hotspotIdx, setHotspotIdx] = useState(0);

  const layer = ANATOMY_LAYERS[layerIdx];
  const hotspot = layer.hotspots[hotspotIdx] ?? layer.hotspots[0];

  return (
    <section id="explainer" aria-labelledby="explainer-heading" className="py-16 sm:py-20 bg-[#FAF8F4] border-t border-[#1C2124]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0369A1] mb-2">
            Interactive Visual Explainer · 3 Time Layers
          </p>
          <h2 id="explainer-heading" className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1C2124] tracking-tight">
            What happens when a bomb hits a city
          </h2>
          <p className="mt-2 text-[#4B5358] text-base leading-relaxed">
            One city street across three moments in time—showing structural damage and reverberating civilian harm without graphic victim imagery.
          </p>
        </div>

        {/* Time layer tabs */}
        <div role="tablist" aria-label="Time layers after explosive weapon impact" className="flex flex-wrap gap-2.5 mb-6">
          {ANATOMY_LAYERS.map((l, idx) => {
            const active = idx === layerIdx;
            return (
              <button
                key={l.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => {
                  setLayerIdx(idx);
                  setHotspotIdx(0);
                }}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                  active
                    ? "bg-[#1C2124] text-[#FFD357] border-[#1C2124] shadow-sm"
                    : "bg-white text-[#1C2124] border-[#1C2124]/15 hover:bg-[#FFF6DC]"
                }`}
              >
                {l.tabLabel}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Architectural SVG Street Illustration */}
          <div className="lg:col-span-7 relative rounded-2xl border border-[#1C2124]/15 bg-[#1C2124] overflow-hidden min-h-[340px] flex flex-col justify-between p-4">
            <div className="flex items-center justify-between text-xs text-[#C6C8C9] mb-2">
              <span>
                Layer: <strong className="text-[#FFD357]">{layer.when}</strong>
              </span>
              <span>Select numbered markers (1–4)</span>
            </div>

            <div className="relative w-full aspect-[16/9]">
              <svg viewBox="0 0 800 450" className="w-full h-full rounded-xl" role="img" aria-label={`Architectural street diagram during ${layer.when}`}>
                {/* Sky shifts across time layers */}
                <rect
                  x="0"
                  y="0"
                  width="800"
                  height="360"
                  fill={layerIdx === 0 ? "#2D363C" : layerIdx === 1 ? "#242B30" : "#1F2428"}
                />
                {/* Ground & Street */}
                <rect x="0" y="340" width="800" height="110" fill="#14181B" />
                <line x1="0" y1="360" x2="800" y2="360" stroke="#4B5358" strokeDasharray="16 12" strokeWidth="3" />

                {/* Building 1: District Hospital (left) */}
                <g opacity={layerIdx === 0 ? 0.95 : layerIdx === 1 ? 0.55 : 0.65}>
                  <rect x="45" y="135" width="150" height="205" rx="4" fill="#3D4448" stroke="#6B7280" strokeWidth="1.5" />
                  <rect x="108" y="152" width="24" height="8" fill={layerIdx === 1 ? "#EF4444" : "#E0F2FE"} />
                  <rect x="116" y="144" width="8" height="24" fill={layerIdx === 1 ? "#EF4444" : "#E0F2FE"} />
                  <text x="120" y="192" textAnchor="middle" fill="#E5E7EB" fontSize="11" fontWeight="700">HOSPITAL</text>
                  {[205, 245, 285].map((y) => (
                    <g key={y}>
                      <rect x="65" y={y} width="26" height="22" fill={layerIdx === 1 ? "#1C2124" : "#FFE29A"} opacity="0.7" />
                      <rect x="107" y={y} width="26" height="22" fill={layerIdx === 1 ? "#1C2124" : "#FFE29A"} opacity="0.7" />
                      <rect x="149" y={y} width="26" height="22" fill={layerIdx === 1 ? "#1C2124" : "#FFE29A"} opacity="0.7" />
                    </g>
                  ))}
                </g>

                {/* Building 2: Residential Block & Water Station (center) */}
                <g opacity={layerIdx === 0 ? 0.95 : 0.45}>
                  <rect x="235" y="100" width="180" height="240" rx="4" fill="#2C3236" stroke="#6B7280" strokeWidth="1.5" />
                  <text x="325" y="128" textAnchor="middle" fill="#E5E7EB" fontSize="11" fontWeight="700">APARTMENTS & WATER PUMP</text>
                  {[150, 195, 240, 285].map((y) => (
                    <g key={y}>
                      <rect x="255" y={y} width="32" height="24" fill={layerIdx === 0 ? "#FFD357" : "#181C1F"} opacity="0.7" />
                      <rect x="308" y={y} width="32" height="24" fill={layerIdx === 0 ? "#FFD357" : "#181C1F"} opacity="0.7" />
                      <rect x="361" y={y} width="32" height="24" fill={layerIdx === 0 ? "#FFD357" : "#181C1F"} opacity="0.7" />
                    </g>
                  ))}
                </g>

                {/* Blast crater / rubble overlay */}
                {layerIdx === 0 && (
                  <g>
                    <circle cx="375" cy="210" r="65" fill="#FFD357" opacity="0.22" />
                    <circle cx="375" cy="210" r="32" fill="#EF4444" opacity="0.35" />
                  </g>
                )}
                {layerIdx >= 1 && (
                  <g>
                    <polygon points="240,340 295,295 360,315 415,340" fill="#4B5358" />
                    <line x1="255" y1="220" x2="385" y2="270" stroke="#9CA3AF" strokeWidth="2" strokeDasharray="5 4" />
                  </g>
                )}

                {/* Building 3: School & Market Street (right) */}
                <g opacity={layerIdx === 0 ? 0.95 : layerIdx === 1 ? 0.6 : 0.5}>
                  <rect x="460" y="150" width="160" height="190" rx="4" fill="#3D4448" stroke="#6B7280" strokeWidth="1.5" />
                  <text x="540" y="176" textAnchor="middle" fill="#E5E7EB" fontSize="11" fontWeight="700">PRIMARY SCHOOL</text>
                  <rect x="645" y="205" width="115" height="135" rx="4" fill="#2C3236" stroke="#6B7280" strokeWidth="1.5" />
                  <text x="702" y="232" textAnchor="middle" fill="#E5E7EB" fontSize="10" fontWeight="700">MARKET</text>
                </g>

                {/* UXO markers in layer 2 (Years after) */}
                {layerIdx === 2 && (
                  <g>
                    <circle cx="215" cy="318" r="10" fill="#DC2626" opacity="0.85" />
                    <text x="215" y="322" textAnchor="middle" fill="#FFF" fontSize="11" fontWeight="800">!</text>
                    <circle cx="565" cy="322" r="10" fill="#DC2626" opacity="0.85" />
                    <text x="565" y="326" textAnchor="middle" fill="#FFF" fontSize="11" fontWeight="800">!</text>
                  </g>
                )}
              </svg>

              {/* Accessible Hotspot Buttons */}
              {layer.hotspots.map((h, idx) => {
                const active = idx === hotspotIdx;
                return (
                  <button
                    key={h.id}
                    type="button"
                    aria-label={`Marker ${idx + 1}: ${h.title}`}
                    aria-pressed={active}
                    onClick={() => setHotspotIdx(idx)}
                    style={{ left: `${h.x}%`, top: `${h.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full font-extrabold text-xs flex items-center justify-center shadow-lg border-2 transition-transform ${
                      active
                        ? "bg-[#FFD357] text-[#1C2124] border-white scale-115 ring-4 ring-[#FFD357]/40"
                        : "bg-white text-[#1C2124] border-[#1C2124] hover:scale-110"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-xs text-[#D1D5DB]">{layer.summary}</p>
          </div>

          {/* Explanation & Source Card */}
          <div className="lg:col-span-5 rounded-2xl border border-[#1C2124]/15 bg-white p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="px-3 py-1 rounded-full bg-[#FFF6DC] border border-[#FFD357] text-[#1C2124] text-xs font-bold">
                  {layer.when} · Point 0{hotspotIdx + 1}
                </span>
                <div className="flex gap-1.5">
                  {layer.hotspots.map((h, idx) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setHotspotIdx(idx)}
                      className={`w-7 h-7 rounded-md text-xs font-bold border ${
                        idx === hotspotIdx
                          ? "bg-[#1C2124] text-white border-[#1C2124]"
                          : "bg-[#FAF8F4] text-[#4B5358] border-[#1C2124]/15"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              <h3 className="font-editorial text-2xl font-semibold text-[#1C2124]" aria-live="polite">
                {hotspot.title}
              </h3>
              <p className="mt-3 text-sm sm:text-base text-[#2C3236] leading-relaxed">
                {hotspot.body}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-[#1C2124]/10">
              <div className="text-[11px] uppercase tracking-wider text-[#4B5358] font-bold">
                Documented Evidence Source
              </div>
              <div className="mt-1 text-xs font-semibold text-[#0369A1]">
                {hotspot.source}
              </div>
              <p className="mt-2 text-[11px] text-[#4B5358]">
                Note: Final production street illustration integrates INEW's designer artwork delivered in January 2027.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
