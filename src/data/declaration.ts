import type {
  CaseStudyItem,
  CommitmentArea,
  ConferenceItem,
  GlossaryEntry,
  ParliamentarySignatory,
} from "../types/cms";

export const COMMITMENT_AREAS: CommitmentArea[] = [
  {
    id: "military-policy",
    number: "01",
    title: "Military policy and practice",
    summary: "Restricting the use of explosive weapons with wide area effects in populated areas.",
    declarationText:
      "Adopt and implement a range of policies and practices to help avoid civilian harm, including by restricting or refraining as appropriate from the use of explosive weapons in populated areas, when their use may be expected to cause harm to civilians or civilian objects (Section 3.3).",
    inPractice:
      "Updating Rules of Engagement, urban targeting directives, munition-selection matrices, and pre-strike collateral damage estimation to account for blast/fragmentation radii and urban density.",
    goodImplementation:
      "Published national directives explicitly restricting indirect-fire wide-area artillery, multi-barrel rocket launchers, and large unguided aerial bombs in cities, backed by mandatory soldier training.",
    stateExamples:
      "United Kingdom, Netherlands, Norway, and United States policy updates; archived in UNODA's Good Practice Repository.",
    unodaRepoUrl: "https://ewipa.org/the-political-declaration",
    monitorSurvey:
      "2025 EWM Implementation Assessment found several endorsing states designated focal points and initiated doctrinal reviews, though specific public restrictions on wide-area EWIPA remain limited.",
    inewAsk:
      "Publish unclassified targeting policy updates and integrate reverberating-effects analysis into military planning and arms-transfer risk assessments.",
  },
  {
    id: "data-collection",
    number: "02",
    title: "Data collection and harm tracking",
    summary: "Recording and sharing data on direct and indirect civilian harm.",
    declarationText:
      "Collect, share, and make publicly available disaggregated data on the direct and indirect effects on civilians and civilian objects of military operations involving the use of explosive weapons in populated areas, where feasible and appropriate (Section 4.2).",
    inPractice:
      "Establishing dedicated military civilian-harm tracking cells that cooperate with UN agencies, ICRC, and independent civil society casualty recorders.",
    goodImplementation:
      "Standardized post-strike assessments recording civilian fatalities, injuries, age/gender disaggregation, and cascading damage to hospitals, water pumps, schools, and electrical grids.",
    stateExamples:
      "UNIDIR & EWM Geneva workshop frameworks; US CHMR-AP tracking cells; Norway & Ireland funding for independent harm monitoring.",
    unodaRepoUrl: "https://explosiveweaponsmonitor.org/reports/4/understanding-civilian-harm-from-the-indirect-or-reverberating-effects-of-the-use-of-explosive-weapons-in-populated-areas-strengthening-data-collection-to-implement-the-political-declaration",
    monitorSurvey:
      "Annual EWM State Survey shows formal reverberating-effects tracking and public data sharing remain uneven across endorsing armed forces.",
    inewAsk:
      "Establish transparent civilian harm tracking mechanisms and share non-sensitive incident data with humanitarian responders and monitors.",
  },
  {
    id: "victim-assistance",
    number: "03",
    title: "Victim assistance",
    summary: "Holistic emergency, medical, rehabilitative, psychological, and inclusive support.",
    declarationText:
      "Provide, facilitate, or support assistance to victims—people injured, survivors, families of people killed or injured, and affected communities—in a holistic, integrated, gender-sensitive, and non-discriminatory manner (Section 4.4).",
    inPractice:
      "Sustained financing for emergency trauma surgery, prosthetics, physical rehabilitation, mental health and psychosocial support, accessible housing, and survivor livelihoods.",
    goodImplementation:
      "Multi-year disability-inclusive budgets integrated within national health and social protection ministries, alongside dedicated international donor pledges.",
    stateExamples:
      "Norway, Japan, Germany, and Colombia multi-year survivor rehabilitation and disability-inclusion programmes.",
    unodaRepoUrl: "https://ewipa.org/the-political-declaration",
    monitorSurvey:
      "Over half of surveyed donor states report international victim assistance contributions, yet national survivor registries and long-term mental health funding remain major gaps.",
    inewAsk:
      "Ensure survivors and disability-rights organisations participate directly in designing, delivering, and monitoring victim assistance programmes.",
  },
  {
    id: "humanitarian-access",
    number: "04",
    title: "Humanitarian access",
    summary: "Facilitating rapid, safe, and unimpeded relief to civilians in affected towns.",
    declarationText:
      "Facilitate rapid, safe, and unhindered humanitarian access to those in need in situations of armed conflict, in accordance with international humanitarian law (Section 4.3).",
    inPractice:
      "Effective deconfliction channels, protection of aid convoys, medical workers, and first responders from sequential ('double-tap') strikes, and lifting barriers on medical and water spare parts.",
    goodImplementation:
      "Binding humanitarian notification safeguards, rapid clearance of critical infrastructure repair equipment, and accountability when relief operations are hit.",
    stateExamples:
      "Joint diplomatic statements at UN Security Council Protection of Civilians Week (May 2025) and Geneva humanitarian dialogues.",
    unodaRepoUrl: "https://inew.org/protection-of-civilians-week-2025-side-event/",
    monitorSurvey:
      "EWM Q2 2026 & 2025 reports document a 52% surge in attacks affecting humanitarian aid operations and 40 sequential strikes on first responders in Q2 2026 alone.",
    inewAsk:
      "Enforce zero tolerance for strikes on aid workers and hospitals, and guarantee safe corridors for medical teams and essential infrastructure repairs.",
  },
  {
    id: "clearance",
    number: "05",
    title: "Clearance and explosive ordnance",
    summary: "Marking, surveying, and clearing urban explosive remnants of war.",
    declarationText:
      "Facilitate the marking, clearance, and removal or destruction of explosive remnants of war as soon as feasible, and provide risk education to affected civilian populations (Section 4.5).",
    inPractice:
      "Complex multi-storey urban rubble survey, unexploded ordnance (UXO) render-safe operations, and inclusive explosive ordnance risk education (EORE) for displaced and returning families.",
    goodImplementation:
      "Immediate post-hostility clearance funding paired with prompt sharing of munition-use coordinates and technical strike records to accelerate safe civilian return.",
    stateExamples:
      "Norway, Germany, UK, Canada, and Australia mine-action programmes supporting MAG, NPA, HALO Trust, and HI in Ukraine, Iraq, Syria, and Lebanon.",
    unodaRepoUrl: "https://ewm.ams3.digitaloceanspaces.com/ewm/Report_EORE_CPP_in_EWIPA_settings_FINAL_2025_a0f6b8815b.pdf",
    monitorSurvey:
      "While 64% of surveyed donor states fund clearance operations, sharing munition-use location data to speed urban survey lags significantly behind.",
    inewAsk:
      "Pair multi-year urban clearance and EORE funding with timely disclosure of munition-use records so families can return safely.",
  },
  {
    id: "followup-review",
    number: "06",
    title: "Follow-up, reporting and review",
    summary: "Regular conferences, national reporting, universalisation, and accountability.",
    declarationText:
      "Meet regularly in an inclusive format to review implementation of the Declaration, share good practices and national policies, and promote universalisation to all states (Section 4.7 & 4.8).",
    inPractice:
      "Designating an official national focal point, submitting national implementation reports to UNODA, and participating in international and regional review meetings.",
    goodImplementation:
      "Transparent annual public reporting integrated with civil society and Explosive Weapons Monitor state profiles ahead of each international conference.",
    stateExamples:
      "Dublin 2022 adoption (83 states) -> Oslo 2024 First Conference -> San José Nov 2025 Second Conference (92 states total by Nov 2026).",
    unodaRepoUrl: "https://ewipa.org/conferences/SanJose-Conference-2025",
    monitorSurvey:
      "Champion States (Costa Rica, Ireland, Norway) presented a roadmap in San José toward the Third International Conference and intersessional working groups.",
    inewAsk:
      "Universalise endorsement to the remaining UN states and publish annual national implementation progress templates.",
  },
];

export const CONFERENCES: ConferenceItem[] = [
  {
    id: "conf-sanjose-2025",
    title: "Second International Conference of the Political Declaration on EWIPA (San José)",
    dates: "18–20 November 2025",
    location: "San José, Costa Rica",
    organizers: "Government of Costa Rica (with Troika partners Ireland and Norway), UNODA; Civil Society Protection Forum by INEW, SEHLAC, FUNPADEM & Norwegian Red Cross",
    summary:
      "Reviewed three years of implementation since Dublin 2022, evaluated EWM's Implementation Assessment, and adopted a roadmap toward the Third International Conference.",
    outcomes: [
      "Champion States Outcome Statement and Recommendations for the Way Forward.",
      "Civil Society Protection Forum (18 Nov) bringing together survivors, researchers, and diplomats.",
      "Expanded global endorsements reaching 92 states by November 2026.",
    ],
    sourceUrls: [
      "https://ewipa.org/conferences/SanJose-Conference-2025",
      "https://inew.org/inew-statement-second-international-conference-san-jose/",
      "https://storage.googleapis.com/ewipa-public/cms/MPCR_Clean_Draft_Outcome_EWIPA_20_Nov_3b4bdf8918/MPCR_Clean_Draft_Outcome_EWIPA_20_Nov_3b4bdf8918.pdf",
    ],
  },
  {
    id: "conf-oslo-2024",
    title: "First International Follow-Up Conference on the Political Declaration (Oslo)",
    dates: "22–24 April 2024",
    location: "Oslo, Norway",
    organizers: "Government of Norway (with Ireland, Costa Rica, UNODA); INEW Civil Society Protection Forum",
    summary:
      "First global stocktaking conference examining national military policy updates, civilian harm tracking methodologies (UNIDIR/EWM), and victim assistance.",
    outcomes: [
      "Launched annual Explosive Weapons Monitor State Survey and UNODA Good Practice Repository.",
      "INEW opening remarks delivered by Radhya al-Mutawakel (Mwatana for Human Rights).",
      "Co-chaired thematic sessions on urban reverberating effects and humanitarian access.",
    ],
    sourceUrls: [
      "https://ewipa.org/conferences/oslo-conference-2024",
      "https://inew.org/resources/inew-opening-remarks-at-the-protection-forum/",
    ],
  },
  {
    id: "conf-dublin-2022",
    title: "Dublin Diplomatic Conference & Civil Society Forum (Adoption)",
    dates: "17–18 November 2022",
    location: "Dublin, Ireland",
    organizers: "Government of Ireland; INEW Civil Society Forum",
    summary:
      "Historic diplomatic adoption of the Political Declaration on Strengthening the Protection of Civilians from Explosive Weapons in Populated Areas after three years of negotiations.",
    outcomes: [
      "83 states initially endorsed the Political Declaration on 18 November 2022.",
      "Established international norm to restrict or refrain from wide-area explosive weapons in populated areas.",
    ],
    sourceUrls: [
      "https://inew.org/dublin-conference-18-november-2022/",
      "https://inew.org/civil-society-forum-17-november-2022/",
    ],
  },
];

export interface StreetExplainerLayer {
  id: number;
  tabLabel: string;
  when: string;
  summary: string;
  hotspots: {
    id: string;
    x: number;
    y: number;
    buildingTag: string;
    title: string;
    body: string;
    source: string;
  }[];
}

export const ANATOMY_LAYERS: StreetExplainerLayer[] = [
  {
    id: 0,
    tabLabel: "01 · The Moment (Seconds)",
    when: "Seconds to minutes",
    summary:
      "Immediate blast overpressure, high-velocity fragmentation, and structural collapse inside dense civilian streets.",
    hotspots: [
      {
        id: "h1",
        x: 34,
        y: 52,
        buildingTag: "Blast Zone",
        title: "Direct blast & wide-area radius",
        body: "When an artillery shell or heavy aerial munition detonates in a city street rather than open terrain, overpressure reflects off concrete facades—multiplying lethal force across dozens of metres.",
        source: "INEW / AOAV Technical Briefing: Wide Area Effects",
      },
      {
        id: "h2",
        x: 47,
        y: 38,
        buildingTag: "Residential Block",
        title: "Multi-storey building collapse",
        body: "Apartment blocks pancake onto families inside. Rescue teams lack heavy lifting equipment, meaning casualty figures continue climbing for days as rubble is cleared by hand.",
        source: "Explosive Weapons Monitor: Urban Harm Analysis",
      },
      {
        id: "h3",
        x: 78,
        y: 58,
        buildingTag: "Street Market",
        title: "Why 90% of casualties are civilians",
        body: "Because strikes hit during market hours, school runs, and residential life, the overwhelming majority of killed and injured people are civilians.",
        source: "AOAV / Explosive Weapons Monitor Dataset",
      },
      {
        id: "h4",
        x: 56,
        y: 66,
        buildingTag: "Utility Lines",
        title: "Secondary fires & ruptured gas/power",
        body: "Domestic cooking gas cylinders, fuel tanks, and exposed electrical lines ignite secondary fires that trap civilians in surrounding buildings.",
        source: "ICRC Urban Services Report",
      },
    ],
  },
  {
    id: 1,
    tabLabel: "02 · The Weeks After (Systems Stop)",
    when: "Days to weeks",
    summary:
      "Reverberating effects disable healthcare, clean water, electricity, and schooling—harming far more civilians than the initial blast.",
    hotspots: [
      {
        id: "w1",
        x: 16,
        y: 44,
        buildingTag: "City Hospital",
        title: "The hospital is out of action",
        body: "Blast damage, severed power, and damaged ambulances prevent emergency surgery. In Q2 2026 alone, EWM recorded 454 incidents impacting healthcare.",
        source: "Insecurity Insight / EWM Q2 2026 Bulletin",
      },
      {
        id: "w2",
        x: 43,
        y: 69,
        buildingTag: "Water Pumping Station",
        title: "Water & sanitation failure",
        body: "One damaged pumping station or power substation cuts clean water to an entire district, triggering waterborne disease outbreaks within weeks.",
        source: "Explosive Weapons Monitor: Water Infrastructure Brief (87 incidents in 2025)",
      },
      {
        id: "w3",
        x: 68,
        y: 39,
        buildingTag: "Primary School",
        title: "Schools closed or converted to shelters",
        body: "Damaged classrooms and schools converted into emergency shelters interrupt education for months or years—with 1,416+ education incidents recorded in 2025.",
        source: "EWM 2025 Annual Report / Save the Children",
      },
      {
        id: "w4",
        x: 86,
        y: 64,
        buildingTag: "Transit Corridor",
        title: "Forced displacement & aid obstruction",
        body: "Families flee uninhabitable neighbourhoods while older people and persons with disabilities are left behind with minimal access to humanitarian relief.",
        source: "Humanity & Inclusion / INEW Field Findings",
      },
    ],
  },
  {
    id: 2,
    tabLabel: "03 · The Years After (Legacy)",
    when: "Years to decades",
    summary:
      "Unexploded ordnance in rubble, blocked reconstruction, permanent displacement, and lifelong disability care.",
    hotspots: [
      {
        id: "y1",
        x: 29,
        y: 63,
        buildingTag: "Collapsed Rubble",
        title: "Unexploded ordnance (UXO) in rubble",
        body: "A significant share of munitions fail to detonate on impact and remain buried in collapsed concrete—killing and maiming returning residents and clearance workers.",
        source: "MAG / NPA Urban Clearance Reports",
      },
      {
        id: "y2",
        x: 52,
        y: 47,
        buildingTag: "Housing Recovery",
        title: "Reconstruction blocked",
        body: "Homes, clinics, and water networks cannot be safely rebuilt until deep multi-storey UXO surveys and clearance are completed—often taking years.",
        source: "Explosive Weapons Monitor: Urban Recovery Studies",
      },
      {
        id: "y3",
        x: 20,
        y: 56,
        buildingTag: "Rehab Clinic",
        title: "Long-term survivor & disability care",
        body: "Amputations, traumatic brain injury, and chronic PTSD require lifelong rehabilitation, prosthetics, and inclusive social protection under Section 4.4.",
        source: "Humanity & Inclusion: Victim Assistance Framework",
      },
      {
        id: "y4",
        x: 74,
        y: 49,
        buildingTag: "Community Life",
        title: "Intergenerational loss",
        body: "Lost livelihoods, disrupted education, and contaminated neighbourhoods leave economic and social scars decades after hostilities end.",
        source: "INEW Policy Paper on Reverberating Effects",
      },
    ],
  },
];

export const INITIAL_GLOSSARY: GlossaryEntry[] = [
  {
    id: "gl-1",
    term: "wide area effects",
    shortDef: "Blast, fragmentation, or munitions covering a broad radius beyond a single point target.",
    fullDef:
      "Explosive weapons produce wide area effects when they have a large blast or fragmentation radius, are inaccurate (such as unguided artillery or rockets), or deliver multiple munitions over an area simultaneously. Used in populated areas, they create an unacceptable risk of civilian harm.",
    localizedTerm: {
      ar: "الأثر واسع النطاق",
      fr: "effets à large rayon d'impact",
      es: "efectos de amplio alcance",
    },
    localizedShortDef: {
      ar: "موجة انفجار وشظايا تغطي مساحة تتجاوز الهدف العسكري المحدد.",
      fr: "Souffle, fragmentation ou munitions couvrant un large périmètre.",
      es: "Onda expansiva o fragmentación que abarca una zona amplia.",
    },
    localizedFullDef: {
      ar: "تُحدث الأسلحة المتفجرة أثراً واسع النطاق عندما يكون نصف قطر انفجارها كبيراً، أو تفتقر للدقة (مثل المدفعية غير الموجهة)، أو تُطلق ذخائر متعددة في وقت واحد داخل المدن.",
    },
  },
  {
    id: "gl-2",
    term: "reverberating effects",
    shortDef: "Cascading secondary harm caused when critical civilian infrastructure is damaged.",
    fullDef:
      "Indirect, knock-on consequences of explosive weapons over days, weeks, and years: destroyed hospitals unable to treat trauma, power outages halting water pumps and causing disease, school closures, and long-term displacement.",
    localizedTerm: {
      ar: "الآثار الممتدة",
      fr: "effets en cascade",
      es: "efectos en cadena",
    },
    localizedShortDef: {
      ar: "الأضرار الثانوية المتسلسلة عند تدمير البنية التحتية الحيوية للمدنيين.",
    },
    localizedFullDef: {
      ar: "التداعيات غير المباشرة طويلة الأمد مثل تعطل المستشفيات وانقطاع الكهرباء وتوقف محطات المياه وانتشار الأمراض وتهجير السكان.",
    },
  },
  {
    id: "gl-3",
    term: "populated area",
    shortDef: "Cities, towns, villages, camps, markets, or any concentration of civilians.",
    fullDef:
      "In international practice and the Political Declaration, a populated area refers to any concentration of civilians—permanent or temporary—including residential neighbourhoods, markets, hospitals, schools, and displacement camps.",
    localizedTerm: {
      ar: "المناطق المأهولة بالسكان",
      fr: "zones peuplées",
      es: "zonas pobladas",
    },
    localizedShortDef: {
      ar: "المدن والبلدات والقرى والمخيمات والأسواق أو أي تجمع للمدنيين.",
    },
    localizedFullDef: {
      ar: "أي تجمع دائم أو مؤقت للمدنيين بما في ذلك الأحياء السكنية والمستشفيات والمدارس والأسواق ومخيمات النازحين.",
    },
  },
  {
    id: "gl-4",
    term: "explosive remnants of war",
    shortDef: "Unexploded shells, bombs, and abandoned ordnance left behind after hostilities.",
    fullDef:
      "Unexploded ordnance (UXO) and abandoned explosive ordnance that remain hazardous for decades, blocking safe return, agriculture, and reconstruction until professionally surveyed and cleared.",
    localizedTerm: {
      ar: "مخلفات الحرب المتفجرة",
      fr: "restes explosifs de guerre",
      es: "restos explosivos de guerra",
    },
    localizedShortDef: {
      ar: "القذائف والقنابل غير المنفجرة والذخائر المتروكة بعد انتهاء القتال.",
    },
    localizedFullDef: {
      ar: "الذخائر غير المنفجرة التي تظل خطرة لعقود وتمنع عودة السكان وإعادة الإعمار حتى يتم مسحها وإزالتها.",
    },
  },
  {
    id: "gl-5",
    term: "victim assistance",
    shortDef: "Holistic emergency, medical, rehabilitative, psychological, and social support for survivors.",
    fullDef:
      "Commitments under Section 4.4 of the Political Declaration to provide emergency trauma care, physical rehabilitation, mental health support, and socioeconomic inclusion for injured survivors, bereaved families, and affected communities.",
    localizedTerm: {
      ar: "مساعدة الضحايا",
      fr: "assistance aux victimes",
      es: "asistencia a las víctimas",
    },
    localizedShortDef: {
      ar: "رعاية طبية وتأهيلية ونفسية واجتماعية شاملة للناجين والأسر المتضررة.",
    },
    localizedFullDef: {
      ar: "التزامات البند 4.4 لتوفير الجراحة الطارئة والأطراف الصناعية والدعم النفسي والدمج الاقتصادي للناجين.",
    },
  },
  {
    id: "gl-6",
    term: "indirect fire",
    shortDef: "Artillery, mortars, and rockets fired without a direct line of sight to the target.",
    fullDef:
      "Weapon systems such as howitzers, heavy mortars, and unguided multi-barrel rocket launchers whose inherent dispersion over range makes them unsuitable for accurate targeting inside populated areas.",
    localizedTerm: {
      ar: "النيران غير المباشرة",
    },
    localizedShortDef: {
      ar: "قصف مدفعي أو صاروخي يُطلق دون رؤية مباشرة للهدف مما يضاعف هامش الخطأ.",
    },
    localizedFullDef: {
      ar: "أنظمة مثل المدفعية الثقيلة والهاون وراجمات الصواريخ غير الموجهة التي تتسبب بانحراف واسع يصيب الأحياء السكنية.",
    },
  },
];

export const FAQ_ITEMS = [
  {
    q: "Isn't this already covered by International Humanitarian Law (IHL)?",
    a: "IHL protects civilians in principle, but lacked clear operational guidance against explosive weapons with wide area effects in cities. The Political Declaration translates IHL rules into concrete military policies, data tracking, and survivor assistance.",
  },
  {
    q: "Are you asking militaries to stop defending themselves?",
    a: "No. INEW calls on armed forces to refrain from using explosive weapons with wide area effects—such as unguided artillery, heavy rockets, and large aerial bombs—inside populated towns and cities where civilians cannot be separated from military targets.",
  },
  {
    q: "Is the Political Declaration a legally binding treaty?",
    a: "It is a non-legally-binding political commitment, which enabled rapid adoption by 92 states and creates concrete political accountability through annual reporting, UNODA good practice sharing, and international follow-up conferences.",
  },
  {
    q: "How does Explosive Weapons Monitor relate to INEW?",
    a: "Explosive Weapons Monitor is INEW's research initiative tracking global civilian harm (with ACLED and Insecurity Insight), state positions, and Declaration implementation on explosiveweaponsmonitor.org.",
  },
];

export const INITIAL_SIGNATORIES: ParliamentarySignatory[] = [
  {
    id: "sig-1",
    name: "Seán Haughey",
    role: "Member of Parliament (TD)",
    parliament: "Dáil Éireann",
    country: "Ireland",
    signedDate: "2023-05",
  },
  {
    id: "sig-2",
    name: "Åsmund Aukrust",
    role: "Chair, Standing Committee on Foreign Affairs",
    parliament: "Stortinget",
    country: "Norway",
    signedDate: "2024-03",
  },
  {
    id: "sig-3",
    name: "Fabian Molina",
    role: "Member of National Council",
    parliament: "Swiss Federal Assembly",
    country: "Switzerland",
    signedDate: "2024-06",
  },
  {
    id: "sig-4",
    name: "Gerardo Pisarello",
    role: "Member of Congress",
    parliament: "Congreso de los Diputados",
    country: "Spain",
    signedDate: "2024-11",
  },
  {
    id: "sig-5",
    name: "Heather McPherson",
    role: "Member of Parliament",
    parliament: "House of Commons",
    country: "Canada",
    signedDate: "2025-02",
  },
  {
    id: "sig-6",
    name: "Sofía Guillén",
    role: "Member of Legislative Assembly",
    parliament: "Asamblea Legislativa",
    country: "Costa Rica",
    signedDate: "2025-10",
  },
];

export const INITIAL_CASE_STUDIES: CaseStudyItem[] = [
  {
    id: "cs-aleppo-uxo",
    title: "Returning to rubble: Urban explosive remnants in Aleppo's Old City",
    kind: "Survivor Story",
    country: "Syria",
    date: "August 2025",
    summary:
      "Documents how unexploded ordnance buried beneath collapsed residential blocks continues to endanger returning families years after major bombing stops.",
    fullStory:
      "Featured by INEW in August 2025 ('A gamble between life and death: Muhannad Alnajjar'), civilian returnees navigating heavily damaged urban quarters face daily hazards from unexploded munitions embedded in collapsed masonry. Without comprehensive technical survey, munition-use records, and sustained clearance funding, reconstruction of homes, water pipes, and neighbourhood clinics stalls for years.",
    impactAreas: ["Explosive remnants of war", "Clearance", "Housing"],
    sourceOrg: "INEW (Kaya Nadesan)",
    sourceUrl: "https://inew.org/muhannad-alnajjar/",
    status: "published",
  },
  {
    id: "cs-gaza-children",
    title: "Reverberating harm to children, homes, and schools in populated urban neighbourhoods",
    kind: "Case Study",
    country: "Palestine",
    date: "November 2025",
    summary:
      "Illustrates how bombing residential neighbourhoods forces prolonged school closures, psychological trauma, and disrupted access to emergency trauma care.",
    fullStory:
      "Reported in INEW's November 2025 global call for action, prolonged bombardment of densely populated neighbourhoods damages multi-storey homes, clinics, and classrooms simultaneously. Even after acute strikes subside, children experience severe sleep disruption, untreated injuries, and interrupted schooling—underscoring why holistic victim assistance and medical access are core pillars of Section 4.",
    impactAreas: ["Children", "Health", "Victim assistance"],
    sourceOrg: "INEW / Save the Children",
    sourceUrl: "https://inew.org/a-global-call-for-action-ending-civilian-suffering-from-the-bombardment-of-cities/",
    status: "published",
  },
  {
    id: "cs-ukraine-energy",
    title: "Cascading impacts of strikes on urban energy grids and water pumping stations",
    kind: "Case Study",
    country: "Ukraine",
    date: "October 2026",
    summary:
      "Demonstrates how explosive weapon attacks on electrical substations disable municipal water pumps, district heating, and surgical wards across entire cities.",
    fullStory:
      "Analysed in Fragments Vol. 4 Issue 1 (October 2026), explosive weapons hitting energy infrastructure create immediate city-wide blackouts that cascade into hospital generator strain, interrupted clean water supply, and winter heating emergencies. Standardised indirect-harm indicators enable states to track these reverberating civilian effects under Section 4.2.",
    impactAreas: ["Infrastructure", "Data", "Health"],
    sourceOrg: "Explosive Weapons Monitor",
    sourceUrl: "https://explosiveweaponsmonitor.org/fragments/vol/4/issue/1/article/methodological-guide-for-documenting-civilian-harm-from-attacks-on-energy-infrastructure/",
    status: "published",
  },
  {
    id: "cs-drc-draft",
    title: "Urban shelling and displacement sites in eastern Democratic Republic of Congo",
    kind: "Case Study",
    country: "Dem. Rep. Congo",
    date: "February 2025",
    summary:
      "Examines heightened civilian displacement and market/camp hazards from heavy explosive weapons used near densely populated settlements.",
    fullStory:
      "Published by INEW in February 2025, intensified heavy artillery and mortar fire in populated zones in eastern DRC severely disrupted humanitarian aid delivery and forced repeated displacement of families into overcrowded camps.",
    impactAreas: ["Humanitarian access", "Displacement"],
    sourceOrg: "INEW",
    sourceUrl: "https://inew.org/explosive-weapons-exacerbate-humanitarian-crisis-in-the-democratic-republic-of-congo/",
    status: "published",
  },
];
