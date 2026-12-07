import { useMemo, useRef, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { COMMITMENT_AREAS, FAQ_ITEMS } from "../../data/declaration";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { unifiedSearch, type SearchResultKind } from "../../utils/search";
import { EmptyState, Modal } from "../ui";

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

const KIND_BADGE: Record<SearchResultKind, string> = {
  country: "State",
  publication: "Publication",
  latest: "Latest",
  social: "Social",
  case_study: "Case Study",
  member: "Member NGO",
  commitment: "Commitment",
  glossary: "Glossary",
  faq: "FAQ",
};

export function GlobalSearchModal({ open, onClose }: GlobalSearchModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  const {
    cmsState,
    publishedPublications,
    publishedLatest,
    publishedSocialPosts,
    publishedCaseStudies,
    publishedMembers,
  } = useCms();
  const { pack } = useI18n();
  const { navigate } = useRouter();

  const results = useMemo(
    () =>
      unifiedSearch(
        query,
        {
          countries: cmsState.countries,
          publications: publishedPublications,
          latestItems: publishedLatest,
          socialPosts: publishedSocialPosts,
          caseStudies: publishedCaseStudies,
          members: publishedMembers,
          glossary: cmsState.glossary,
          commitments: COMMITMENT_AREAS,
          faqs: FAQ_ITEMS,
        },
        24
      ),
    [
      query,
      cmsState.countries,
      cmsState.glossary,
      publishedPublications,
      publishedLatest,
      publishedSocialPosts,
      publishedCaseStudies,
      publishedMembers,
    ]
  );

  const handleSelect = (route: string) => {
    setQuery("");
    onClose();
    navigate(route);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={pack.common.searchModalTitle}
      size="lg"
      initialFocusRef={inputRef}
      closeLabel={pack.common.close}
    >
      <div className="space-y-4">
        <div className="relative">
          <label htmlFor="global-search-input" className="sr-only">
            {pack.common.searchPlaceholder}
          </label>
          <Search
            className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#0369A1]"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id="global-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={pack.common.searchPlaceholder}
            className="w-full min-h-[46px] rounded-xl border border-[#1C2124]/20 bg-[#FAF8F4] ps-10 pe-4 py-2.5 text-sm text-[#1C2124] placeholder:text-[#4B5358] focus:bg-white"
          />
        </div>

        {!query.trim() ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
            {[
              { label: "Ireland", q: "Ireland" },
              { label: "Ukraine", q: "Ukraine" },
              { label: "Reverberating effects", q: "reverberating" },
              { label: "Victim assistance", q: "victim assistance" },
              { label: "San José 2025", q: "San José" },
              { label: "Article 36", q: "Article 36" },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => setQuery(chip.q)}
                className="min-h-[40px] rounded-xl border border-[#1C2124]/12 bg-[#FAF8F4] px-3 py-2 text-start text-xs font-semibold text-[#1C2124] hover:bg-[#FFF6DC] transition-colors"
              >
                {chip.label}
              </button>
            ))}
          </div>
        ) : results.length === 0 ? (
          <EmptyState
            title={pack.common.noResults}
            description={pack.common.searchPlaceholder}
            actionLabel={pack.common.reset}
            onAction={() => setQuery("")}
          />
        ) : (
          <ul className="divide-y divide-[#1C2124]/10 rounded-2xl border border-[#1C2124]/12 bg-white overflow-hidden">
            {results.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(item.route)}
                  className="flex w-full items-start justify-between gap-3 px-4 py-3 text-start hover:bg-[#FFF6DC]/60 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#1C2124] px-2 py-0.5 text-[10px] font-bold uppercase text-[#FFD357]">
                        {KIND_BADGE[item.kind]}
                      </span>
                      <span className="font-semibold text-sm text-[#1C2124]">
                        {item.title}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-1 text-xs text-[#4B5358]">
                      {item.subtitle}
                    </p>
                  </div>
                  <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[#0369A1] rtl-flip" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
