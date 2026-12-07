import { useState } from "react";
import { Box, Layers } from "lucide-react";
import { ANATOMY_LAYERS } from "../data/inewData";

interface CityExplainerProps {
  headingText?: string;
  kickerText?: string;
  descText?: string;
}

export function CityExplainer({
  headingText = "What happens when a bomb hits a city",
  kickerText = "Interactive 3D Isometric Explainer · 3 Time Layers",
  descText = "One city street across three moments in time—showing structural damage and reverberating civilian harm without graphic victim imagery.",
}: CityExplainerProps) {
  const [layerIdx, setLayerIdx] = useState(0);
  const [hotspotIdx, setHotspotIdx] = useState(0);
  const [is3D, setIs3D] = useState(true);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 14, ry: -6 });

  const layer = ANATOMY_LAYERS[layerIdx];
  const hotspot = layer.hotspots[hotspotIdx] ?? layer.hotspots[0];

  return (
    <section id="explainer" aria-labelledby="explainer-heading" className="py-16 sm:py-20 bg-[#FAF8F4] border-t border-[#1C2124]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0369A1] mb-2">{kickerText}</p>
            <h2 id="explainer-heading" className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1C2124] tracking-tight">
              {headingText}
            </h2>
            <p className="mt-2 text-[#4B5358] text-base leading-relaxed">{descText}</p>
          </div>

          <div className="inline-flex rounded-xl border border-[#1C2124]/20 bg-white p-1 shrink-0" role="group" aria-label="Explainer 3D mode">
            <button
              type="button"
              aria-pressed={is3D}
              onClick={() => setIs3D(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold ${
                is3D ? "bg-[#1C2124] text-[#FFD357]" : "text-[#1C2124] hover:bg-[#FFF6DC]"
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              3D Isometric
            </button>
            <button
              type="button"
              aria-pressed={!is3D}
              onClick={() => setIs3D(false)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold ${
                !is3D ? "bg-[#1C2124] text-[#FFD357]" : "text-[#1C2124] hover:bg-[#FFF6DC]"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Flat Elevation
            </button>
          </div>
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
          {/* Interactive 3D Isometric Architectural Stage */}
          <div className="lg:col-span-7 iso-stage-wrapper">
            <div
              onMouseMove={(e) => {
                if (!is3D) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const nx = (e.clientX - rect.left) / rect.width - 0.5;
                const ny = (e.clientY - rect.top) / rect.height - 0.5;
                setTilt({ rx: 12 - ny * 10, ry: -6 + nx * 14 });
              }}
              onMouseLeave={() => setTilt({ rx: 14, ry: -6 })}
              style={
                is3D
                  ? { transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` }
                  : undefined
              }
              className="iso-stage-3d relative rounded-2xl border border-[#1C2124]/20 bg-[#1C2124] overflow-hidden min-h-[360px] flex flex-col justify-between p-4"
            >
              <div className="flex items-center justify-between text-xs text-[#C6C8C9] mb-2">
                <span>
                  Layer: <strong className="text-[#FFD357]">{layer.when}</strong>
                </span>
                <span>{is3D ? "Move cursor to tilt 3D perspective · Select 1–4" : "Select numbered markers (1–4)"}</span>
              </div>

              <div className="relative w-full aspect-[16/9]">
                <svg
                  viewBox="0 0 800 450"
                  className="w-full h-full rounded-xl"
                  role="img"
                  aria-label={`Architectural street diagram during ${layer.when}`}
                >
                  <defs>
                    <linearGradient id="sky3d" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={layerIdx === 0 ? "#1D2833" : layerIdx === 1 ? "#172029" : "#141A20"} />
                      <stop offset="100%" stopColor="#2C353D" />
                    </linearGradient>
                  </defs>

                  <rect x="0" y="0" width="800" height="360" fill="url(#sky3d)" />
                  <rect x="0" y="340" width="800" height="110" fill="#111518" />
                  <line x1="0" y1="364" x2="800" y2="364" stroke="#4B5358" strokeDasharray="16 12" strokeWidth="3" />

                  {/* Building 1: District Hospital with 3D extruded side & roof */}
                  <g opacity={layerIdx === 0 ? 0.96 : layerIdx === 1 ? 0.6 : 0.7}>
                    {/* 3D Side extrusion */}
                    <polygon points="195,135 222,120 222,325 195,340" fill="#262C30" />
                    {/* 3D Roof slab */}
                    <polygon points="45,135 72,120 222,120 195,135" fill="#525B61" />
                    <rect x="45" y="135" width="150" height="205" rx="2" fill="#3D4448" stroke="#6B7280" strokeWidth="1.4" />
                    <rect x="108" y="152" width="24" height="8" fill={layerIdx === 1 ? "#EF4444" : "#E0F2FE"} />
                    <rect x="116" y="144" width="8" height="24" fill={layerIdx === 1 ? "#EF4444" : "#E0F2FE"} />
                    <text x="120" y="192" textAnchor="middle" fill="#E5E7EB" fontSize="11" fontWeight="700">HOSPITAL</text>
                    {[205, 245, 285].map((y) => (
                      <g key={y}>
                        <rect x="65" y={y} width="26" height="22" fill={layerIdx === 1 ? "#1C2124" : "#FFE29A"} opacity="0.72" />
                        <rect x="107" y={y} width="26" height="22" fill={layerIdx === 1 ? "#1C2124" : "#FFE29A"} opacity="0.72" />
                        <rect x="149" y={y} width="26" height="22" fill={layerIdx === 1 ? "#1C2124" : "#FFE29A"} opacity="0.72" />
                      </g>
                    ))}
                  </g>

                  {/* Building 2: Residential Block & Water Station (3D extruded) */}
                  <g opacity={layerIdx === 0 ? 0.96 : 0.48}>
                    <polygon points="415,100 444,82 444,322 415,340" fill="#1A1F23" />
                    <polygon points="235,100 264,82 444,82 415,100" fill="#464E54" />
                    <rect x="235" y="100" width="180" height="240" rx="2" fill="#2C3236" stroke="#6B7280" strokeWidth="1.4" />
                    <text x="325" y="128" textAnchor="middle" fill="#E5E7EB" fontSize="10.5" fontWeight="700">APARTMENTS &amp; WATER PUMP</text>
                    {[150, 195, 240, 285].map((y) => (
                      <g key={y}>
                        <rect x="255" y={y} width="32" height="24" fill={layerIdx === 0 ? "#FFD357" : "#181C1F"} opacity="0.72" />
                        <rect x="308" y={y} width="32" height="24" fill={layerIdx === 0 ? "#FFD357" : "#181C1F"} opacity="0.72" />
                        <rect x="361" y={y} width="32" height="24" fill={layerIdx === 0 ? "#FFD357" : "#181C1F"} opacity="0.72" />
                      </g>
                    ))}
                  </g>

                  {/* Blast wave / structural damage */}
                  {layerIdx === 0 && (
                    <g>
                      <circle cx="375" cy="210" r="70" fill="#FFD357" opacity="0.2" />
                      <circle cx="375" cy="210" r="34" fill="#EF4444" opacity="0.38" />
                    </g>
                  )}
                  {layerIdx >= 1 && (
                    <g>
                      <polygon points="240,340 295,295 360,315 415,340" fill="#4B5358" />
                      <line x1="255" y1="220" x2="385" y2="270" stroke="#9CA3AF" strokeWidth="2" strokeDasharray="5 4" />
                    </g>
                  )}

                  {/* Building 3: School & Market (3D extruded) */}
                  <g opacity={layerIdx === 0 ? 0.96 : layerIdx === 1 ? 0.65 : 0.54}>
                    <polygon points="620,150 644,136 644,326 620,340" fill="#23292D" />
                    <polygon points="460,150 484,136 644,136 620,150" fill="#525B61" />
                    <rect x="460" y="150" width="160" height="190" rx="2" fill="#3D4448" stroke="#6B7280" strokeWidth="1.4" />
                    <text x="540" y="176" textAnchor="middle" fill="#E5E7EB" fontSize="11" fontWeight="700">PRIMARY SCHOOL</text>

                    <polygon points="760,205 780,192 780,327 760,340" fill="#1A1F23" />
                    <polygon points="645,205 665,192 780,192 760,205" fill="#464E54" />
                    <rect x="645" y="205" width="115" height="135" rx="2" fill="#2C3236" stroke="#6B7280" strokeWidth="1.4" />
                    <text x="702" y="232" textAnchor="middle" fill="#E5E7EB" fontSize="10" fontWeight="700">MARKET</text>
                  </g>

                  {/* UXO markers in Years After */}
                  {layerIdx === 2 && (
                    <g>
                      <circle cx="215" cy="318" r="10" fill="#DC2626" opacity="0.9" />
                      <text x="215" y="322" textAnchor="middle" fill="#FFF" fontSize="11" fontWeight="800">!</text>
                      <circle cx="565" cy="322" r="10" fill="#DC2626" opacity="0.9" />
                      <text x="565" y="326" textAnchor="middle" fill="#FFF" fontSize="11" fontWeight="800">!</text>
                    </g>
                  )}
                </svg>

                {/* Floating 3D Hotspot Buttons */}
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
                      className={`absolute pin-float w-8 h-8 rounded-full font-extrabold text-xs flex items-center justify-center shadow-lg border-2 transition-transform ${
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
          </div>

          {/* Explanation & Source Card */}
          <div className="lg:col-span-5 rounded-2xl border border-[#1C2124]/15 bg-white p-6 flex flex-col justify-between card-3d">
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
              <p className="mt-3 text-sm sm:text-base text-[#2C3236] leading-relaxed">{hotspot.body}</p>
            </div>

            <div className="mt-6 pt-4 border-t border-[#1C2124]/10">
              <div className="text-[11px] uppercase tracking-wider text-[#4B5358] font-bold">
                Documented Evidence Source
              </div>
              <div className="mt-1 text-xs font-semibold text-[#0369A1]">{hotspot.source}</div>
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
