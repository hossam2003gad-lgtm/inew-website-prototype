import { ArrowLeft, Briefcase, Mail, ShieldCheck } from "lucide-react";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";

export type LegalPageKind = "privacy" | "accessibility" | "jobs" | "contact";

export function LegalPages({ kind }: { kind: LegalPageKind }) {
  const { pack } = useI18n();
  const { navigate } = useRouter();

  const contentMap = {
    privacy: {
      title: pack.legal.privacyTitle,
      intro: pack.legal.privacyIntro,
      sections: [
        {
          heading: "Data Controller & Legal Basis (UK & EU GDPR)",
          body: "INEW is hosted by Article 36 (UK Company No. 07755941). Personal data submitted via newsletter sign-ups or membership applications is processed strictly under explicit GDPR consent (double opt-in via Mailchimp) and never sold or shared with third-party advertisers.",
        },
        {
          heading: "Privacy-Respecting Analytics & Cookie Preferences",
          body: "Our production platform uses privacy-respecting analytics without cross-site tracking cookies. Your consent preference is stored locally in your browser and can be updated at any time.",
        },
        {
          heading: "Data Subject Rights",
          body: "You have the right to access, rectify, export, or erase any personal information held by INEW/Article 36. Contact info@inew.org for all GDPR requests.",
        },
      ],
    },
    accessibility: {
      title: pack.legal.accessibilityTitle,
      intro: pack.legal.accessibilityIntro,
      sections: [
        {
          heading: "WCAG 2.2 Level AA Conformance",
          body: "This website is engineered to meet WCAG 2.2 Level AA standards: full keyboard navigability, visible high-contrast focus rings, skip-to-content navigation, WAI-ARIA tablists/dialogs with focus trapping and Escape handling, and >=4.5:1 text / >=3:1 non-text contrast.",
        },
        {
          heading: "Accessible Alternatives for Maps & Visual Explainers",
          body: "The interactive 'Where the world stands' globe and 2D map include keyboard-focusable country paths, keyboard globe rotation controls, and a full WCAG data table view. The 3-layer City Street Explainer supports full ARIA tablist navigation and non-graphic descriptions.",
        },
        {
          heading: "Multilingual & Right-to-Left (RTL) Support",
          body: "Language switching synchronises document-level HTML lang and dir attributes, supporting right-to-left Arabic typography (IBM Plex Sans Arabic) across navigation, the Political Declaration, the Parliamentary Appeal, and Staff Portals.",
        },
      ],
    },
    jobs: {
      title: pack.legal.jobsTitle,
      intro: pack.legal.jobsIntro,
      sections: [
        {
          heading: "Secretariat & Research Opportunities",
          body: "INEW positions are hosted and administered through Article 36. When new Secretariat, Research, or Advocacy fellowships open, full role specifications and application deadlines are listed here and shared via the INEW mailing list.",
        },
        {
          heading: "Current Status",
          body: "No active vacancies are currently open. Researchers and campaigners interested in collaborating with INEW or our 58 member organisations are welcome to reach out to info@inew.org.",
        },
      ],
    },
    contact: {
      title: pack.legal.contactTitle,
      intro: pack.legal.contactIntro,
      sections: [
        {
          heading: "INEW Global Secretariat",
          body: "For general enquiries, media interviews, NGO membership applications, and diplomatic coordination, contact the INEW Secretariat hosted by Article 36 at info@inew.org.",
        },
        {
          heading: "Explosive Weapons Monitor Research Team",
          body: "For dataset methodology questions, civilian harm tracking partnerships, or state profile updates, visit explosiveweaponsmonitor.org or write to info@inew.org.",
        },
      ],
    },
  }[kind];

  return (
    <div className="bg-[#FAF8F4] py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1C2124]/15 bg-white px-3.5 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
          <span>{pack.nav.backToWebsite}</span>
        </button>

        <header className="rounded-2xl border border-[#1C2124]/15 bg-white p-6 sm:p-8 space-y-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF6DC] border border-[#FFD357] text-[#1C2124]">
            {kind === "jobs" ? (
              <Briefcase className="h-5 w-5" aria-hidden="true" />
            ) : kind === "contact" ? (
              <Mail className="h-5 w-5" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C2124]">
            {contentMap.title}
          </h1>
          <p className="text-base text-[#4B5358] leading-relaxed">
            {contentMap.intro}
          </p>
        </header>

        <div className="space-y-4">
          {contentMap.sections.map((s) => (
            <section
              key={s.heading}
              className="rounded-2xl border border-[#1C2124]/12 bg-white p-6 space-y-2"
            >
              <h2 className="font-editorial text-xl font-bold text-[#1C2124]">
                {s.heading}
              </h2>
              <p className="text-sm sm:text-base text-[#2C3236] leading-relaxed">
                {s.body}
              </p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
