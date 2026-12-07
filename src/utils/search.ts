import type {
  CaseStudyItem,
  CommitmentArea,
  CountryRecord,
  GlossaryEntry,
  LatestItem,
  MemberOrg,
  PublicationItem,
  SocialPost,
} from "../types/cms";

export type SearchResultKind =
  | "country"
  | "publication"
  | "latest"
  | "social"
  | "case_study"
  | "member"
  | "commitment"
  | "glossary"
  | "faq";

export interface SearchResultItem {
  id: string;
  kind: SearchResultKind;
  title: string;
  subtitle: string;
  route: string;
  external?: boolean;
  countryName?: string;
}

export interface SearchCatalogInput {
  countries: CountryRecord[];
  publications: PublicationItem[];
  latestItems: LatestItem[];
  socialPosts: SocialPost[];
  caseStudies: CaseStudyItem[];
  members: MemberOrg[];
  glossary: GlossaryEntry[];
  commitments: CommitmentArea[];
  faqs: { q: string; a: string }[];
}

export function unifiedSearch(
  rawQuery: string,
  catalog: SearchCatalogInput,
  limit = 24
): SearchResultItem[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];

  const results: SearchResultItem[] = [];

  for (const c of catalog.countries) {
    if (
      c.name.toLowerCase().includes(q) ||
      c.atlasNames?.some((a) => a.toLowerCase().includes(q)) ||
      c.implementationNote.toLowerCase().includes(q)
    ) {
      results.push({
        id: `country-${c.isoNumeric}`,
        kind: "country",
        title: c.name,
        subtitle: c.endorsed
          ? `Endorsed (${c.endorsedDate || "2022"}) · ${c.implementationNote}`
          : `Not yet endorsed · ${c.implementationNote}`,
        route: `/map?country=${encodeURIComponent(c.name)}`,
        countryName: c.name,
      });
    }
  }

  for (const pub of catalog.publications) {
    if (pub.status !== "published") continue;
    if (
      pub.title.toLowerCase().includes(q) ||
      pub.summary.toLowerCase().includes(q) ||
      pub.country.toLowerCase().includes(q) ||
      pub.theme.toLowerCase().includes(q)
    ) {
      results.push({
        id: `pub-${pub.id}`,
        kind: "publication",
        title: pub.title,
        subtitle: `${pub.type} · ${pub.source} (${pub.year})`,
        route: `/publications/${pub.id}`,
      });
    }
  }

  for (const item of catalog.latestItems) {
    if (item.status !== "published") continue;
    if (
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.kind.toLowerCase().includes(q)
    ) {
      results.push({
        id: `lat-${item.id}`,
        kind: "latest",
        title: item.title,
        subtitle: `${item.kind} · ${item.date} · ${item.source}`,
        route: item.url.startsWith("/") ? item.url : `/latest`,
      });
    }
  }

  for (const post of catalog.socialPosts) {
    if (post.status !== "published") continue;
    if (
      post.text.toLowerCase().includes(q) ||
      post.handle.toLowerCase().includes(q) ||
      post.organization.toLowerCase().includes(q)
    ) {
      results.push({
        id: `soc-${post.id}`,
        kind: "social",
        title: `${post.organization} (${post.platform})`,
        subtitle: post.text.slice(0, 120),
        route: `/latest`,
      });
    }
  }

  for (const cs of catalog.caseStudies) {
    if (cs.status !== "published") continue;
    if (
      cs.title.toLowerCase().includes(q) ||
      cs.summary.toLowerCase().includes(q) ||
      cs.country.toLowerCase().includes(q)
    ) {
      results.push({
        id: `cs-${cs.id}`,
        kind: "case_study",
        title: cs.title,
        subtitle: `${cs.kind} · ${cs.country} (${cs.date})`,
        route: `/issue`,
      });
    }
  }

  for (const m of catalog.members) {
    if (m.status !== "published") continue;
    if (
      m.name.toLowerCase().includes(q) ||
      m.country.toLowerCase().includes(q) ||
      m.focus.toLowerCase().includes(q) ||
      m.region.toLowerCase().includes(q)
    ) {
      results.push({
        id: `mem-${m.id}`,
        kind: "member",
        title: m.name,
        subtitle: `${m.country} (${m.region}) · ${m.focus}`,
        route: `/about`,
      });
    }
  }

  for (const area of catalog.commitments) {
    if (
      area.title.toLowerCase().includes(q) ||
      area.summary.toLowerCase().includes(q) ||
      area.declarationText.toLowerCase().includes(q)
    ) {
      results.push({
        id: `area-${area.id}`,
        kind: "commitment",
        title: `${area.number}. ${area.title}`,
        subtitle: area.summary,
        route: `/declaration/${area.id}`,
      });
    }
  }

  for (const g of catalog.glossary) {
    if (
      g.term.toLowerCase().includes(q) ||
      g.shortDef.toLowerCase().includes(q) ||
      g.fullDef.toLowerCase().includes(q)
    ) {
      results.push({
        id: `gloss-${g.id}`,
        kind: "glossary",
        title: g.term,
        subtitle: g.shortDef,
        route: `/issue`,
      });
    }
  }

  for (let i = 0; i < catalog.faqs.length; i += 1) {
    const f = catalog.faqs[i];
    if (f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)) {
      results.push({
        id: `faq-${i}`,
        kind: "faq",
        title: f.q,
        subtitle: f.a.slice(0, 120),
        route: `/issue`,
      });
    }
  }

  return results.slice(0, limit);
}
