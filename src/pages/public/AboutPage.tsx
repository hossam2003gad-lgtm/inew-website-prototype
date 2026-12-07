import { useMemo, useState } from "react";
import { geoNaturalEarth1, geoPath, type GeoPermissibleObjects } from "d3-geo";
import { feature } from "topojson-client";
import worldAtlas from "world-atlas/countries-110m.json";
import { ExternalLink, Globe, List, Search } from "lucide-react";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import type { MemberOrg } from "../../types/cms";
import { usePageOverride } from "../../utils/pageOverrides";
import { EmptyState, Select } from "../../components/ui";

export function AboutPage() {
  const { cmsState, publishedMembers, endorsedCountriesCount } = useCms();
  const { pack } = useI18n();
  const pageOverride = usePageOverride("/about");

  const [searchQuery, setSearchQuery] = useState("");
  const [regionFilter, setRegionFilter] = useState("all");
  const [steeringOnly, setSteeringOnly] = useState(false);
  const [memberView, setMemberView] = useState<"list" | "map">("list");
  const [selectedMemberId, setSelectedMemberId] = useState<string>(
    () => publishedMembers[0]?.id ?? ""
  );

  const regions = useMemo(
    () => Array.from(new Set(publishedMembers.map((m) => m.region))).sort(),
    [publishedMembers]
  );

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedMembers.filter((m) => {
      if (regionFilter !== "all" && m.region !== regionFilter) return false;
      if (steeringOnly && !m.steeringCommittee) return false;
      if (q) {
        const hay = `${m.name} ${m.country} ${m.region} ${m.focus}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [publishedMembers, searchQuery, regionFilter, steeringOnly]);

  const activeMember: MemberOrg | undefined =
    filteredMembers.find((m) => m.id === selectedMemberId) ??
    filteredMembers[0] ??
    publishedMembers[0];

  // World map projection for interactive Member Organisations Map
  const { geoFeatures, projection, pathGen } = useMemo(() => {
    const topo = worldAtlas as unknown as Parameters<typeof feature>[0] & {
      objects: { countries: Parameters<typeof feature>[1] };
    };
    const fc = feature(topo, topo.objects.countries) as unknown as {
      features: { type: "Feature"; id?: string | number; geometry: GeoJSON.Geometry }[];
    };
    const proj = geoNaturalEarth1().scale(170).translate([470, 250]);
    return {
      geoFeatures: fc.features.filter((f) => String(f.id) !== "010"),
      projection: proj,
      pathGen: geoPath(proj),
    };
  }, []);

  return (
    <div className="bg-[#FAF8F4]">
      {/* Intro & Governance */}
      <section className="py-12 sm:py-16">
        {pageOverride?.noticeBanner && (
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-6">
            <div className="rounded-2xl border border-[#FFD357] bg-[#FFF6DC] px-4 py-3 text-sm font-semibold text-[#1C2124]">
              {pageOverride.noticeBanner}
            </div>
          </div>
        )}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] rtl:tracking-normal text-[#0369A1]">
              {pageOverride?.kicker || pack.about.kicker}
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-bold text-[#1C2124]">
              {pageOverride?.heading || pack.about.heading}
            </h1>
            <p className="text-base sm:text-lg text-[#2C3236] leading-relaxed">
              {pageOverride?.intro || pack.about.intro}
            </p>
          </div>
          <aside className="lg:col-span-5 rounded-2xl border border-[#1C2124]/15 bg-[#1C2124] p-6 text-white space-y-3">
            <h2 className="font-editorial text-xl font-bold text-[#FFD357]">
              {pack.about.governanceHeading}
            </h2>
            <p className="text-sm text-[#D1D5DB] leading-relaxed">
              {pack.about.governanceBody}
            </p>
          </aside>
        </div>
      </section>

      {/* Making a Difference + Unified Timeline */}
      <section className="border-t border-[#1C2124]/10 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.14em] rtl:tracking-normal text-[#0369A1]">
              {pack.about.impactKicker}
            </p>
            <h2 className="mt-1 font-editorial text-3xl font-bold text-[#1C2124]">
              {pack.about.impactHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-6">
              <div className="font-editorial text-4xl font-extrabold text-[#1C2124]">2011</div>
              <h3 className="mt-2 font-bold text-base text-[#1C2124]">
                {pack.about.impact2011Title}
              </h3>
              <p className="mt-1.5 text-sm text-[#4B5358]">{pack.about.impact2011Body}</p>
            </div>
            <div className="rounded-2xl border border-[#FFD357] bg-[#FFF6DC] p-6">
              <div className="font-editorial text-4xl font-extrabold text-[#1C2124]">
                {endorsedCountriesCount}
              </div>
              <h3 className="mt-2 font-bold text-base text-[#1C2124]">
                {pack.about.impact83Title}
              </h3>
              <p className="mt-1.5 text-sm text-[#2C3236]">{pack.about.impact83Body}</p>
            </div>
            <div className="rounded-2xl border border-[#1C2124]/12 bg-[#1C2124] p-6 text-white">
              <div className="font-editorial text-4xl font-extrabold text-[#FFD357]">Now</div>
              <h3 className="mt-2 font-bold text-base text-white">
                {pack.about.impactNowTitle}
              </h3>
              <p className="mt-1.5 text-sm text-[#D1D5DB]">{pack.about.impactNowBody}</p>
            </div>
          </div>

          <div>
            <h3 className="font-editorial text-2xl font-bold text-[#1C2124] mb-4">
              {pack.about.timelineHeading}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {cmsState.historyMilestones.map((m) => (
                <article
                  key={m.year}
                  className="rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-4"
                >
                  <div className="text-xs font-extrabold uppercase text-[#0369A1]">
                    {m.year}
                  </div>
                  <h4 className="mt-1 font-editorial text-base font-bold text-[#1C2124]">
                    {m.title}
                  </h4>
                  <p className="mt-1.5 text-xs text-[#4B5358] leading-relaxed">{m.body}</p>
                  <div className="mt-2 text-[11px] font-semibold text-[#1C2124]">
                    {m.role}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Member Organisations Directory + Interactive Member Map (58 real orgs) */}
      <section
        id="members"
        className="border-t border-[#1C2124]/10 bg-[#FAF8F4] py-12 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C2124]">
                {pack.about.membersHeading} ({filteredMembers.length})
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-[#4B5358]">
                {pack.about.membersDesc}
              </p>
            </div>

            <div
              className="inline-flex rounded-xl border border-[#1C2124]/20 bg-white p-1 shrink-0"
              role="group"
              aria-label="Member view mode"
            >
              <button
                type="button"
                aria-pressed={memberView === "list"}
                onClick={() => setMemberView("list")}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                  memberView === "list"
                    ? "bg-[#1C2124] text-[#FFD357]"
                    : "text-[#1C2124] hover:bg-[#FFF6DC]"
                }`}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{pack.about.membersViewList}</span>
              </button>
              <button
                type="button"
                aria-pressed={memberView === "map"}
                onClick={() => setMemberView("map")}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                  memberView === "map"
                    ? "bg-[#1C2124] text-[#FFD357]"
                    : "text-[#1C2124] hover:bg-[#FFF6DC]"
                }`}
              >
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{pack.about.membersViewMap}</span>
              </button>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-2xl border border-[#1C2124]/15 bg-white p-4">
            <div className="relative">
              <label htmlFor="member-search" className="sr-only">
                {pack.about.membersSearchPlaceholder}
              </label>
              <Search
                className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4B5358]"
                aria-hidden="true"
              />
              <input
                id="member-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={pack.about.membersSearchPlaceholder}
                className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 bg-[#FAF8F4] ps-9 pe-3 py-2 text-sm text-[#1C2124]"
              />
            </div>

            <Select
              ariaLabel="Region"
              value={regionFilter}
              onChange={setRegionFilter}
              options={[
                { value: "all", label: pack.about.membersRegionAll },
                ...regions.map((r) => ({ value: r, label: r })),
              ]}
            />

            <label className="flex min-h-[44px] items-center gap-2.5 rounded-xl border border-[#1C2124]/15 bg-[#FAF8F4] px-3.5 py-2 text-xs font-bold text-[#1C2124] cursor-pointer">
              <input
                type="checkbox"
                checked={steeringOnly}
                onChange={(e) => setSteeringOnly(e.target.checked)}
                className="h-4 w-4 rounded accent-[#1C2124]"
              />
              <span>{pack.about.steeringOnlyLabel}</span>
            </label>
          </div>

          {filteredMembers.length === 0 ? (
            <EmptyState
              title={pack.common.noResults}
              description={pack.about.membersSearchPlaceholder}
              actionLabel={pack.common.reset}
              onAction={() => {
                setSearchQuery("");
                setRegionFilter("all");
                setSteeringOnly(false);
              }}
            />
          ) : memberView === "map" ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 rounded-2xl border border-[#1C2124]/15 bg-white p-4">
                <svg
                  viewBox="0 0 940 480"
                  role="img"
                  aria-label={pack.about.membersViewMap}
                  className="w-full h-auto rounded-xl bg-[#F2EFE8]"
                >
                  <g>
                    {geoFeatures.map((feat, idx) => (
                      <path
                        key={idx}
                        d={pathGen(feat as unknown as GeoPermissibleObjects) || ""}
                        fill="#DFDDD4"
                        stroke="#FAF8F4"
                        strokeWidth={0.6}
                      />
                    ))}
                  </g>
                  <g>
                    {filteredMembers.map((m) => {
                      const pt = projection([m.lng, m.lat]);
                      if (!pt) return null;
                      const active = activeMember?.id === m.id;
                      return (
                        <g
                          key={m.id}
                          transform={`translate(${pt[0]}, ${pt[1]})`}
                          tabIndex={0}
                          role="button"
                          aria-label={`${m.name} (${m.country})`}
                          onClick={() => setSelectedMemberId(m.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedMemberId(m.id);
                            }
                          }}
                          className="cursor-pointer focus:outline-none"
                        >
                          <circle
                            r={active ? 8 : m.steeringCommittee ? 6.5 : 4.5}
                            fill={m.steeringCommittee ? "#FFD357" : "#0369A1"}
                            stroke="#1C2124"
                            strokeWidth={active ? 2.4 : 1.2}
                          />
                          <title>{`${m.name} — ${m.country}`}</title>
                        </g>
                      );
                    })}
                  </g>
                </svg>
              </div>

              {activeMember && (
                <aside className="lg:col-span-4 rounded-2xl border border-[#1C2124]/15 bg-[#1C2124] p-6 text-white space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#FFD357]">
                      {activeMember.country} · {activeMember.region}
                    </span>
                    {activeMember.steeringCommittee && (
                      <span className="rounded-full bg-[#FFD357] px-2.5 py-0.5 text-[10px] font-bold text-[#1C2124]">
                        {pack.about.steeringBadge}
                      </span>
                    )}
                  </div>
                  <h3 className="font-editorial text-2xl font-bold text-white">
                    {activeMember.name}
                  </h3>
                  <p className="text-sm text-[#D1D5DB] leading-relaxed">
                    {activeMember.focus}
                  </p>
                  {activeMember.website && (
                    <a
                      href={activeMember.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFD357] hover:underline pt-1"
                    >
                      <bdi dir="ltr">{activeMember.website}</bdi>
                      <ExternalLink className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                    </a>
                  )}
                </aside>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMembers.map((m) => (
                <article
                  key={m.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#1C2124]/12 bg-white p-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#0369A1]">
                        {m.country} · {m.region}
                      </span>
                      {m.steeringCommittee && (
                        <span className="rounded-full bg-[#FFD357] px-2.5 py-0.5 text-[10px] font-bold text-[#1C2124]">
                          {pack.about.steeringBadge}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 font-editorial text-lg font-bold text-[#1C2124]">
                      {m.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#4B5358] leading-relaxed">
                      {m.focus}
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#1C2124]/10 pt-3 text-xs">
                    {m.website && (
                      <a
                        href={m.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-[#0369A1] hover:underline"
                      >
                        <span>Website</span>
                        <ExternalLink className="h-3 w-3 rtl-flip" aria-hidden="true" />
                      </a>
                    )}
                    {m.inewProfileUrl && (
                      <a
                        href={m.inewProfileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#4B5358] hover:text-[#1C2124]"
                      >
                        <span>INEW Profile</span>
                        <ExternalLink className="h-3 w-3 rtl-flip" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
