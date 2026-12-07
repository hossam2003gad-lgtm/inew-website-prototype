import type { AiProviderConfig, KnowledgeDoc } from "../types/cms";

export const DEFAULT_KNOWLEDGE_DOCS: KnowledgeDoc[] = [
  {
    id: "doc-inew-mission",
    filename: "INEW-Unacceptable-Harm-and-Mission.md",
    title: "Unacceptable Harm & INEW Call to Action (inew.org)",
    category: "Mission & Policy",
    uploadedAt: "2026-12-07",
    uploadedBy: "INEW Secretariat",
    sizeBytes: 1840,
    content: `Source: https://inew.org/unacceptable-harm/ & https://inew.org/membership/
When explosive weapons are used in populated areas their effects tend to be indiscriminate, with a staggering proportion of death and injuries inflicted on civilians (over 90% in towns and cities).
The explosive blast and fragmentation kill and injure people in the area where they detonate, and damage objects, buildings and infrastructure. Victims and survivors of explosive weapons face long-term challenges of disability, psychological harm, and social and economic exclusion. Destruction of vital infrastructure—including water and sanitation, housing, schools and hospitals—deprives civilians of basic necessities and creates a pattern of wider, long-term reverberating suffering.
Established in Geneva on 29 March 2011 and hosted by Article 36 (UK Co. No. 07755941), INEW is a partnership of 58 non-governmental organisations calling for immediate action to prevent human suffering from the use of explosive weapons in populated areas (EWIPA):
1. Acknowledge that use of explosive weapons in populated areas causes severe harm to individuals and communities and damages vital infrastructure.
2. Strive to avoid such harm and suffering in any situation, review and strengthen national military policies and practices, and gather and publish relevant civilian harm data.
3. Work for the full realisation of the rights of victims and survivors.
4. Develop stronger international standards, including prohibitions and restrictions on explosive weapons with wide area effects in populated areas.`,
  },
  {
    id: "doc-ewipa-declaration",
    filename: "Political-Declaration-EWIPA-2022.md",
    title: "Political Declaration on EWIPA & 6 Commitment Areas (Dublin 2022 – San José 2025)",
    category: "Political Declaration",
    uploadedAt: "2026-12-07",
    uploadedBy: "INEW Secretariat",
    sizeBytes: 1920,
    content: `Source: https://inew.org/political-response/ & UNODA Endorsements List
The Political Declaration on Strengthening the Protection of Civilians from the Humanitarian Consequences Arising from the Use of Explosive Weapons in Populated Areas is the first formal international recognition that using explosive weapons in populated areas is the leading cause of civilian casualties in armed conflict.
- Finalised in Geneva on 17 June 2022 under Ireland's diplomatic leadership after three years of consultations.
- Adopted in Dublin, Ireland on 18 November 2022 by 82 states (growing to 92 endorsing states as of November 2026).
- Follow-up Conferences: Oslo, Norway (22–24 April 2024) and Second International Conference in San José, Costa Rica (18–20 November 2025, Champion States Troika: Costa Rica, Ireland, Norway).
Six Core Commitment Areas:
1. Military policy and practice (restricting or refraining from wide-area explosive weapons in populated areas, adapting doctrine, targeting, and training).
2. Data collection and harm tracking (recording, investigating, and disaggregating civilian casualties and reverberating infrastructure effects).
3. Victim assistance (medical care, rehabilitation, psychological support, and socio-economic inclusion).
4. Humanitarian access (facilitating rapid, safe, unimpeded humanitarian relief to affected populations).
5. Clearance and explosive ordnance risk education (marking and clearing unexploded ordnance / explosive remnants of war).
6. Follow-up, reporting and review (regular international conferences, UNODA good practice repository, and civil society participation).`,
  },
  {
    id: "doc-ewm-stats-2026",
    filename: "EWM-2025-and-Q2-2026-Statistics.md",
    title: "Explosive Weapons Monitor 2025 Annual & Q2 2026 Figures",
    category: "Data & Research",
    uploadedAt: "2026-11-18",
    uploadedBy: "Explosive Weapons Monitor",
    sizeBytes: 1680,
    content: `Source: https://explosiveweaponsmonitor.org/bulletins/bulletin-quarter-2-2026/ & 2025 Annual Report
Explosive Weapons Monitor (EWM) is INEW's research initiative tracking civilian harm and state implementation using ACLED and Insecurity Insight datasets:
- Q2 2026 Bulletin (1 Apr – 30 Jun 2026, published 18 Nov 2026):
  * 54 affected countries and territories
  * 5,008 civilian casualty incidents (+27% vs Q1 2026)
  * 5,245 reported civilian fatalities and 11,300–20,100 estimated injuries
  * 1,432 incidents affecting critical civilian infrastructure (+4% vs Q1), including 40 sequential ("double-tap") strikes on first responders
  * State armed forces (26 states) accounted for 87% of incidents; air-launched weapons accounted for 78% of incidents and 85% of fatalities.
- 2025 Annual Report (published 10 June 2026):
  * Harm recorded in 65+ countries, territories, and maritime areas with >22,600 civilian deaths
  * 52% increase in explosive weapon attacks affecting humanitarian aid operations (>=1,688 incidents; >=108 aid workers killed)
  * 64% increase in attacks on education (>=1,416 incidents) and >=1,272 attacks on healthcare (267 health workers killed)
  * 87 incidents damaging civilian water infrastructure across 15 countries/territories.
Interactive Dashboard: https://explosiveweaponsmonitor.org/global-figures/`,
  },
  {
    id: "doc-membership-parliamentary",
    filename: "INEW-Membership-and-Parliamentary-Appeal.md",
    title: "INEW Membership Pledge, Steering Committee & Parliamentary Appeal",
    category: "Governance & Advocacy",
    uploadedAt: "2026-12-07",
    uploadedBy: "INEW Secretariat",
    sizeBytes: 1620,
    content: `Source: https://inew.org/membership/ & https://inew.org/parliamentary-appeal/
Membership: INEW welcomes non-governmental organisations worldwide at no joining fee or annual subscription. Prospective NGOs endorse the INEW Call, agree to the Membership Pledge, and submit an application via info@inew.org or the Take Action portal.
Steering Committee (9 organisations): Action on Armed Violence (AOAV), Article 36 (network host), Center for Civilians in Conflict (CIVIC), Humanity & Inclusion (Handicap International), Human Rights Watch, Norwegian People's Aid, PAX, Save the Children, and SEHLAC (plus WILPF active in network governance). Total network directory: 58 verified organisations globally.
International Parliamentary Appeal: Parliamentarians play a vital role in pressing national governments to endorse the EWIPA Political Declaration, review military doctrine against wide-area weapons in populated areas, allocate victim assistance funding, and ask formal parliamentary questions.
Official Channels: Website inew.org | X @explosiveweapon | Bluesky @explosiveweapon.bsky.social | LinkedIn company/explosiveweapon (1,734 followers) | Facebook INEWexplosiveweapons | Email info@inew.org.`,
  },
];

export const DEFAULT_AI_SETTINGS: AiProviderConfig = {
  providerMode: "auto_free",
  customModel: "",
  apiKey: "",
  systemPromptOverride: "",
  includeLiveCmsData: true,
};
