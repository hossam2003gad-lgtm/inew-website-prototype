import { ArrowUpRight, Mail, Radio } from "lucide-react";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { InewStarburstMark } from "./PublicHeader";

export function PublicFooter() {
  const { cmsState } = useCms();
  const { pack, resolveText } = useI18n();
  const { navigate } = useRouter();

  const siteConfig = cmsState.siteConfig;
  const accounts = cmsState.socialAccounts;
  const inewSocials = accounts.filter(
    (s) => s.org === "INEW" && s.platform !== "Email"
  );
  const ewmSocials = accounts.filter((s) => s.org === "EWM");
  const customPages = cmsState.customPages.filter((p) => p.status === "published");

  const linkBtn = (label: string, to: string) => (
    <a
      href={to}
      onClick={(e) => {
        e.preventDefault();
        navigate(to);
      }}
      className="text-sm text-[#D1D5DB] hover:text-[#FFD357] transition-colors"
    >
      {label}
    </a>
  );

  return (
    <footer
      id="footer"
      className="border-t-4 border-[#FFD357] bg-[#1C2124] text-[#FAF8F4] dark-chrome"
    >
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-24 md:pb-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Article 36 Host */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <InewStarburstMark className="h-10 w-10 shrink-0" />
              <div>
                <div className="font-editorial text-2xl font-bold text-white">
                  {resolveText(siteConfig?.siteTitle) || pack.meta.siteTitle}
                </div>
                <div className="text-xs text-[#FFD357] font-medium">
                  {resolveText(siteConfig?.tagline) || pack.meta.tagline}
                </div>
              </div>
            </div>
            <p className="text-sm text-[#D1D5DB] leading-relaxed max-w-sm">
              {resolveText(siteConfig?.footerHostedBy) || pack.common.footer.hostedBy}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={`mailto:${siteConfig?.contactEmail || "info@inew.org"}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-[#FAF8F4] hover:bg-white/10 transition-colors"
              >
                <Mail className="h-3.5 w-3.5 text-[#FFD357]" aria-hidden="true" />
                <bdi dir="ltr">{siteConfig?.contactEmail || "info@inew.org"}</bdi>
              </a>
              <a
                href={siteConfig?.podcastUrl || "https://podcast.inew.org"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-[#FAF8F4] hover:bg-white/10 transition-colors"
              >
                <Radio className="h-3.5 w-3.5 text-[#FFD357]" aria-hidden="true" />
                <span>{pack.common.footer.podcastLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* About Column */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#FFD357]">
              {pack.common.footer.aboutCol}
            </h2>
            <ul className="space-y-2">
              <li>{linkBtn(pack.nav.about, "/about")}</li>
              <li>{linkBtn(pack.about.membersHeading, "/about#members")}</li>
              <li>{linkBtn(pack.declaration.conferencesHeading, "/conferences")}</li>
              <li>{linkBtn(pack.monitor.heading, "/monitor")}</li>
              <li>{linkBtn(pack.nav.latest, "/latest")}</li>
            </ul>
          </div>

          {/* Work & Resources Column */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#FFD357]">
              {pack.common.footer.workCol}
            </h2>
            <ul className="space-y-2">
              <li>{linkBtn(pack.issue.heading, "/issue")}</li>
              <li>{linkBtn(pack.declaration.heading, "/declaration")}</li>
              <li>{linkBtn(pack.map.heading, "/map")}</li>
              <li>{linkBtn(pack.publications.heading, "/publications")}</li>
              <li>{linkBtn(pack.nav.resources, "/resources")}</li>
              <li>{linkBtn(pack.nav.takeAction, "/take-action")}</li>
              {customPages.map((cp) => (
                <li key={cp.id}>{linkBtn(cp.title, `/p/${cp.slug}`)}</li>
              ))}
            </ul>
          </div>

          {/* Verified Social Channels Column */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#FFD357]">
              {pack.common.footer.connectCol}
            </h2>
            <ul className="space-y-2">
              {inewSocials.map((acc) => (
                <li key={acc.id}>
                  <a
                    href={acc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-[#D1D5DB] hover:text-[#FFD357] transition-colors"
                  >
                    <span className="font-semibold text-white">{acc.platform}:</span>
                    <bdi dir="ltr">{acc.handle}</bdi>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 rtl-flip" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
            <div className="pt-2 border-t border-white/10">
              <div className="text-[11px] font-semibold uppercase tracking-wider rtl:tracking-normal text-[#9CA3AF] mb-1.5">
                Explosive Weapons Monitor
              </div>
              <div className="flex flex-wrap gap-2">
                {ewmSocials.map((acc) => (
                  <a
                    key={acc.id}
                    href={acc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-[#D1D5DB] hover:border-[#FFD357] hover:text-[#FFD357] transition-colors"
                  >
                    <span>{acc.platform}</span>
                    <ArrowUpRight className="h-3 w-3 rtl-flip" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar (Jobs footer-only per Annex B) */}
        <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[#D1D5DB]">
            {resolveText(siteConfig?.footerCopyright) || pack.common.footer.copyright}
          </p>
          <nav aria-label={pack.common.footer.legalCol} className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href="/jobs"
              onClick={(e) => {
                e.preventDefault();
                navigate("/jobs");
              }}
              className="text-xs font-semibold text-[#D1D5DB] hover:text-[#FFD357]"
            >
              {pack.common.footer.jobs}
            </a>
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                navigate("/privacy");
              }}
              className="text-xs font-semibold text-[#D1D5DB] hover:text-[#FFD357]"
            >
              {pack.common.footer.privacy}
            </a>
            <a
              href="/accessibility"
              onClick={(e) => {
                e.preventDefault();
                navigate("/accessibility");
              }}
              className="text-xs font-semibold text-[#D1D5DB] hover:text-[#FFD357]"
            >
              {pack.common.footer.accessibility}
            </a>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                navigate("/contact");
              }}
              className="text-xs font-semibold text-[#D1D5DB] hover:text-[#FFD357]"
            >
              {pack.common.footer.contact}
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
