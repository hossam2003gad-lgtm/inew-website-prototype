import { useMemo, useState } from "react";
import { ArrowUpRight, ExternalLink, Languages, MessageSquare } from "lucide-react";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import type { LatestKind, SocialPlatform } from "../../types/cms";
import { formatDisplayDate } from "../../utils/date";
import { usePageOverride } from "../../utils/pageOverrides";
import { EmptyState } from "../../components/ui";

const LATEST_KINDS: ("All" | LatestKind)[] = [
  "All",
  "News",
  "Press release",
  "Publication",
  "Endorsement",
  "Statement",
  "Data",
  "Research",
  "In the media",
  "Event",
];

const SOCIAL_PLATFORMS: ("All" | SocialPlatform)[] = [
  "All",
  "Bluesky",
  "Website",
  "Mailchimp",
  "X",
  "LinkedIn",
  "Facebook",
];

export function LatestPage() {
  const { cmsState, publishedLatest, publishedSocialPosts } = useCms();
  const { locale, pack } = useI18n();
  const { navigate } = useRouter();
  const pageOverride = usePageOverride("/latest");
  const socialAccounts = cmsState.socialAccounts;

  const [kindFilter, setKindFilter] = useState<"All" | LatestKind>("All");
  const [platformFilter, setPlatformFilter] = useState<"All" | SocialPlatform>("All");
  const [showOriginalMap, setShowOriginalMap] = useState<Record<string, boolean>>({});

  const filteredLatest = useMemo(() => {
    if (kindFilter === "All") return publishedLatest;
    return publishedLatest.filter((i) => i.kind === kindFilter);
  }, [publishedLatest, kindFilter]);

  const filteredSocial = useMemo(() => {
    if (platformFilter === "All") return publishedSocialPosts;
    return publishedSocialPosts.filter((p) => p.platform === platformFilter);
  }, [publishedSocialPosts, platformFilter]);

  const leadSocial = filteredSocial[0];
  const restSocial = filteredSocial.slice(1);

  return (
    <div className="bg-[#FAF8F4]">
      {/* Unified Latest Stream */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          {pageOverride?.noticeBanner && (
            <div className="rounded-2xl border border-[#FFD357] bg-[#FFF6DC] px-4 py-3 text-sm font-semibold text-[#1C2124]">
              {pageOverride.noticeBanner}
            </div>
          )}
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.14em] rtl:tracking-normal text-[#0369A1]">
              {pageOverride?.kicker || pack.latest.kicker}
            </p>
            <h1 className="mt-2 font-editorial text-4xl sm:text-5xl font-bold text-[#1C2124]">
              {pageOverride?.heading || pack.latest.heading}
            </h1>
            <p className="mt-2 text-base text-[#4B5358] leading-relaxed">
              {pageOverride?.intro || pack.latest.desc}
            </p>
          </div>

          {/* Category Filter Chips */}
          <div
            className="flex gap-2 overflow-x-auto no-scrollbar pb-1"
            role="group"
            aria-label={pack.latest.allCategories}
          >
            {LATEST_KINDS.map((kind) => {
              const active = kindFilter === kind;
              const label = kind === "All" ? pack.latest.allCategories : kind;
              return (
                <button
                  key={kind}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setKindFilter(kind)}
                  className={`min-h-[38px] shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? "border-[#1C2124] bg-[#1C2124] text-[#FFD357]"
                      : "border-[#1C2124]/15 bg-white text-[#2C3236] hover:bg-[#FFF6DC]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {filteredLatest.length === 0 ? (
            <EmptyState
              title={pack.latest.emptyTitle}
              description={pack.latest.emptyDesc}
              actionLabel={pack.latest.clearFilters}
              onAction={() => setKindFilter("All")}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredLatest.map((item) => {
                const isInternal = item.url.startsWith("/");
                return (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#1C2124]/12 bg-white p-6 card-elevate"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="rounded-full bg-[#FFF6DC] border border-[#FFD357] px-2.5 py-0.5 font-bold text-[#1C2124]">
                          {item.kind}
                        </span>
                        <span className="text-[#4B5358] tabular-nums">
                          {formatDisplayDate(item.isoDate, locale)}
                        </span>
                      </div>
                      <h2 className="mt-3 font-editorial text-xl font-bold text-[#1C2124] leading-snug">
                        {item.localizedTitle?.[locale] ?? item.title}
                      </h2>
                      <p className="mt-2 text-sm text-[#4B5358] leading-relaxed">
                        {item.localizedSummary?.[locale] ?? item.summary}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#1C2124]/10 pt-3 text-xs">
                      <span className="font-semibold text-[#4B5358]">
                        {item.source}
                        {item.platform ? ` · ${item.platform}` : ""}
                      </span>
                      <a
                        href={item.url}
                        target={isInternal ? undefined : "_blank"}
                        rel={isInternal ? undefined : "noopener noreferrer"}
                        onClick={(e) => {
                          if (isInternal) {
                            e.preventDefault();
                            navigate(item.url);
                          }
                        }}
                        className="inline-flex items-center gap-1 font-bold text-[#0369A1] hover:underline"
                      >
                        <span>{pack.latest.readSource}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Verified Social Media Hub */}
      <section
        id="social"
        aria-labelledby="social-hub-heading"
        className="border-t border-[#1C2124]/10 bg-white py-12 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl">
            <h2
              id="social-hub-heading"
              className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C2124]"
            >
              {pack.latest.socialHeading}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#4B5358]">
              {pack.latest.socialDesc}
            </p>
          </div>

          {/* Official Verified Accounts Directory */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#0369A1]">
              {pack.latest.officialChannelsHeading}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {socialAccounts.map((acc) => (
                <a
                  key={acc.id}
                  href={acc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-3.5 hover:border-[#0369A1] hover:bg-white transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                      <span
                        className={`rounded-md px-2 py-0.5 ${
                          acc.org === "INEW"
                            ? "bg-[#FFD357] text-[#1C2124]"
                            : "bg-[#1C2124] text-[#FFD357]"
                        }`}
                      >
                        {acc.org} · {acc.platform}
                      </span>
                      <ExternalLink
                        className="h-3.5 w-3.5 text-[#0369A1] rtl-flip"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="mt-2 text-xs font-bold text-[#1C2124] truncate">
                      <bdi dir="ltr">{acc.handle}</bdi>
                    </div>
                  </div>
                  <div className="mt-1.5 text-[11px] text-[#4B5358]">
                    {acc.followers
                      ? `${acc.followers.toLocaleString()} followers`
                      : acc.statusNote}
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Platform Filter Pills */}
          <div
            className="flex gap-2 overflow-x-auto no-scrollbar pb-1"
            role="group"
            aria-label={pack.latest.allPlatforms}
          >
            {SOCIAL_PLATFORMS.map((plat) => {
              const active = platformFilter === plat;
              return (
                <button
                  key={plat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPlatformFilter(plat)}
                  className={`min-h-[38px] shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? "border-[#1C2124] bg-[#1C2124] text-[#FFD357]"
                      : "border-[#1C2124]/15 bg-[#FAF8F4] text-[#2C3236] hover:bg-[#FFF6DC]"
                  }`}
                >
                  {plat === "All" ? pack.latest.allPlatforms : plat}
                </button>
              );
            })}
          </div>

          {/* SHAT-style Orphan-Free Lead Card + Grid */}
          {filteredSocial.length === 0 ? (
            platformFilter === "LinkedIn" || platformFilter === "Facebook" ? (
              <div className="rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-6 text-center space-y-3">
                <p className="font-editorial text-xl font-bold text-[#1C2124]">
                  {platformFilter} — Official Channel Feed
                </p>
                <p className="mx-auto max-w-xl text-sm text-[#4B5358]">
                  {platformFilter === "LinkedIn"
                    ? "LinkedIn restricts automated timeline feeds without member sign-in. Open INEW's and Explosive Weapons Monitor's verified LinkedIn pages directly below, or switch back to view cached Bluesky, X, Mailchimp, and Website updates."
                    : "Facebook restricts unauthenticated feed scraping. Visit INEW's verified Facebook page directly below, or switch back to view cached Bluesky, X, Mailchimp, and Website updates."}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  {socialAccounts.filter((a) => a.platform === platformFilter).map((acc) => (
                    <a
                      key={acc.id}
                      href={acc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1C2124] px-4 py-2 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236]"
                    >
                      <span>{acc.displayName}</span>
                      <ExternalLink className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                    </a>
                  ))}
                  <button
                    type="button"
                    onClick={() => setPlatformFilter("All")}
                    className="inline-flex min-h-[40px] items-center rounded-xl border border-[#1C2124]/20 bg-white px-4 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
                  >
                    {pack.latest.clearFilters}
                  </button>
                </div>
              </div>
            ) : (
              <EmptyState
                title={pack.latest.emptyTitle}
                description={pack.latest.emptyDesc}
                actionLabel={pack.latest.clearFilters}
                onAction={() => setPlatformFilter("All")}
              />
            )
          ) : (
            <div className="space-y-4">
              {leadSocial && (
                <article className="grid grid-cols-1 lg:grid-cols-12 gap-5 rounded-2xl border border-[#1C2124]/15 bg-[#1C2124] p-6 text-white">
                  <div className="lg:col-span-5 flex flex-col justify-between gap-4 border-b lg:border-b-0 lg:border-e border-white/10 pb-4 lg:pb-0 lg:pe-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFD357] text-[#1C2124]">
                          <MessageSquare className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#FFD357]">
                          {leadSocial.platform} · {leadSocial.organization}
                        </span>
                      </div>
                      <div className="mt-3 text-sm font-semibold text-white">
                        <bdi dir="ltr">{leadSocial.handle}</bdi>
                      </div>
                      <div className="mt-1 text-xs text-[#D1D5DB] tabular-nums">
                        {formatDisplayDate(leadSocial.isoDate, locale)}
                      </div>
                    </div>
                    <a
                      href={leadSocial.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFD357] hover:underline"
                    >
                      <span>{pack.latest.readSource}</span>
                      <ExternalLink className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                    </a>
                  </div>
                  <div className="lg:col-span-7 flex flex-col justify-between gap-3">
                    <p className="text-base text-[#FAF8F4] leading-relaxed">
                      {!showOriginalMap[leadSocial.id] &&
                      leadSocial.translatedText?.[locale]
                        ? leadSocial.translatedText[locale]
                        : leadSocial.text}
                    </p>
                    {leadSocial.translatedText?.[locale] && (
                      <div>
                        <button
                          type="button"
                          onClick={() =>
                            setShowOriginalMap((m) => ({
                              ...m,
                              [leadSocial.id]: !m[leadSocial.id],
                            }))
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-2.5 py-1 text-xs font-semibold text-[#FFD357] hover:bg-white/10"
                        >
                          <Languages className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {showOriginalMap[leadSocial.id]
                              ? pack.latest.showTranslated
                              : pack.latest.showOriginal}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              )}

              {restSocial.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {restSocial.map((post) => {
                    const hasTranslation = Boolean(post.translatedText?.[locale]);
                    const showOrig = Boolean(showOriginalMap[post.id]);
                    return (
                      <article
                        key={post.id}
                        className="flex flex-col justify-between rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="rounded-full bg-white border border-[#1C2124]/12 px-2.5 py-0.5 font-bold text-[#0369A1]">
                              {post.platform} · {post.organization}
                            </span>
                            <span className="text-[#4B5358] tabular-nums">
                              {formatDisplayDate(post.isoDate, locale)}
                            </span>
                          </div>
                          <p className="mt-3 text-sm text-[#1C2124] leading-relaxed">
                            {hasTranslation && !showOrig
                              ? post.translatedText?.[locale]
                              : post.text}
                          </p>
                        </div>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#1C2124]/10 pt-3 text-xs">
                          <bdi dir="ltr" className="font-semibold text-[#4B5358]">
                            {post.handle}
                          </bdi>
                          <div className="flex items-center gap-2">
                            {hasTranslation && (
                              <button
                                type="button"
                                onClick={() =>
                                  setShowOriginalMap((m) => ({
                                    ...m,
                                    [post.id]: !m[post.id],
                                  }))
                                }
                                className="inline-flex items-center gap-1 font-semibold text-[#0369A1] hover:underline"
                              >
                                <Languages className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>
                                  {showOrig
                                    ? pack.latest.showTranslated
                                    : pack.latest.showOriginal}
                                </span>
                              </button>
                            )}
                            <a
                              href={post.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-bold text-[#1C2124] hover:text-[#0369A1]"
                            >
                              <span>{pack.latest.readSource}</span>
                              <ExternalLink className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                            </a>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
