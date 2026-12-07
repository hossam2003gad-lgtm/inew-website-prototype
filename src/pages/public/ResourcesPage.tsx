import { ArrowUpRight, BookOpen, FileText, HelpCircle, Megaphone, Newspaper } from "lucide-react";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { usePageOverride } from "../../utils/pageOverrides";

export function ResourcesPage() {
  const { publishedPublications, publishedLatest } = useCms();
  const { pack } = useI18n();
  const { navigate } = useRouter();
  const pageOverride = usePageOverride("/resources");

  const statementsCount =
    publishedPublications.filter(
      (p) => p.type === "Statement" || p.type === "Submission"
    ).length +
    publishedLatest.filter((l) => l.kind === "Statement").length;

  const audienceGroups = [
    {
      icon: <Megaphone className="h-5 w-5" aria-hidden="true" />,
      title: pack.resources.groups.campaignersTitle,
      desc: pack.resources.groups.campaignersDesc,
      links: [
        { label: pack.takeAction.appealSection.heading, to: "/take-action/parliamentarian" },
        { label: pack.takeAction.materialsSection.heading, to: "/take-action/materials" },
        { label: pack.takeAction.joinSection.heading, to: "/take-action/join" },
      ],
    },
    {
      icon: <BookOpen className="h-5 w-5" aria-hidden="true" />,
      title: pack.resources.groups.researchTitle,
      desc: pack.resources.groups.researchDesc,
      links: [
        {
          label: `${pack.publications.heading} (${publishedPublications.length})`,
          to: "/publications",
        },
        { label: pack.monitor.heading, to: "/monitor" },
        { label: pack.map.heading, to: "/map" },
      ],
    },
    {
      icon: <Newspaper className="h-5 w-5" aria-hidden="true" />,
      title: pack.resources.groups.mediaTitle,
      desc: pack.resources.groups.mediaDesc,
      links: [
        { label: pack.takeAction.mediaSection.heading, to: "/take-action/media" },
        { label: pack.latest.heading, to: "/latest" },
        { label: pack.latest.socialHeading, to: "/latest#social" },
      ],
    },
    {
      icon: <FileText className="h-5 w-5" aria-hidden="true" />,
      title: pack.resources.groups.statementsTitle,
      desc: pack.resources.groups.statementsDesc,
      links: [
        {
          label: `Statements & Submissions (${statementsCount})`,
          to: "/publications?type=Statement",
        },
        { label: pack.declaration.conferencesHeading, to: "/conferences" },
      ],
    },
    {
      icon: <HelpCircle className="h-5 w-5" aria-hidden="true" />,
      title: pack.resources.groups.glossaryFaqTitle,
      desc: pack.resources.groups.glossaryFaqDesc,
      links: [
        { label: pack.issue.glossaryHeading, to: "/issue#glossary" },
        { label: pack.issue.faqHeading, to: "/issue#faq" },
        { label: pack.explainer.heading, to: "/issue#city-explainer" },
      ],
    },
  ];

  return (
    <div className="bg-[#FAF8F4] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        {pageOverride?.noticeBanner && (
          <div className="rounded-2xl border border-[#FFD357] bg-[#FFF6DC] px-4 py-3 text-sm font-semibold text-[#1C2124]">
            {pageOverride.noticeBanner}
          </div>
        )}
        <header className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.14em] rtl:tracking-normal text-[#0369A1]">
            {pageOverride?.kicker || pack.resources.kicker}
          </p>
          <h1 className="mt-2 font-editorial text-4xl sm:text-5xl font-bold text-[#1C2124]">
            {pageOverride?.heading || pack.resources.heading}
          </h1>
          <p className="mt-2 text-base text-[#4B5358] leading-relaxed">
            {pageOverride?.intro || pack.resources.desc}
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {audienceGroups.map((group) => (
            <section
              key={group.title}
              className="flex flex-col justify-between rounded-2xl border border-[#1C2124]/12 bg-white p-6"
            >
              <div>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF6DC] border border-[#FFD357] text-[#1C2124]">
                  {group.icon}
                </div>
                <h2 className="mt-4 font-editorial text-2xl font-bold text-[#1C2124]">
                  {group.title}
                </h2>
                <p className="mt-2 text-sm text-[#4B5358] leading-relaxed">
                  {group.desc}
                </p>
              </div>

              <ul className="mt-5 space-y-2 border-t border-[#1C2124]/10 pt-4">
                {group.links.map((lnk) => (
                  <li key={lnk.to + lnk.label}>
                    <button
                      type="button"
                      onClick={() => navigate(lnk.to)}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-start text-xs font-bold text-[#0369A1] hover:bg-[#FAF8F4] transition-colors"
                    >
                      <span>{lnk.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
