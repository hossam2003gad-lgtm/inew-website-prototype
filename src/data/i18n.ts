export type LocaleCode = "en" | "ar" | "fr" | "es" | "ru" | "zh" | "de";

export interface LocalePack {
  code: LocaleCode;
  shortLabel: string;
  nativeName: string;
  dir: "ltr" | "rtl";
  nav: {
    issue: string;
    declaration: string;
    monitor: string;
    resources: string;
    latest: string;
    about: string;
    search: string;
    takeAction: string;
    portalLogin: string;
    controlPortals: string;
  };
  hero: {
    badge: string;
    headline: string;
    subtitle: string;
    ctaMap: string;
    ctaPortals: string;
    lookupKicker: string;
    lookupTitle: string;
    lookupDesc: string;
    lookupBtn: string;
    lookupPlaceholder: string;
    kpiHeader: string;
    kpiSync: string;
    kpiCivilians: string;
    kpiCountries: string;
    kpiEndorsed: string;
  };
  sections: {
    mapKicker: string;
    mapHeading: string;
    mapDesc: string;
    explainerKicker: string;
    explainerHeading: string;
    explainerDesc: string;
    declKicker: string;
    declHeading: string;
    monitorKicker: string;
    monitorHeading: string;
    monitorDesc: string;
    latestKicker: string;
    latestHeading: string;
    pubsKicker: string;
    pubsHeading: string;
    glossaryHeading: string;
    faqHeading: string;
    actionKicker: string;
    actionHeading: string;
    aboutHeading: string;
  };
  declarationText: {
    heading: string;
    plainSummary: string;
    excerptTitle: string;
    excerptBody: string;
  };
}

export const LOCALES: Record<LocaleCode, LocalePack> = {
  en: {
    code: "en",
    shortLabel: "EN",
    nativeName: "English",
    dir: "ltr",
    nav: {
      issue: "The Issue",
      declaration: "The Declaration",
      monitor: "Data & Monitor",
      resources: "Resources",
      latest: "Latest",
      about: "About INEW",
      search: "Search",
      takeAction: "Take Action",
      portalLogin: "Portal Login",
      controlPortals: "Control Portals",
    },
    hero: {
      badge: "7-Language Global Platform · From Commitment to Implementation",
      headline: "When towns and cities are bombed, 90% of those killed are civilians.",
      subtitle:
        "Explosive weapons with wide area effects destroy homes, hospitals, and water networks—creating reverberating effects for years afterwards. Explore live global data or test the role-based staff control portals.",
      ctaMap: "Explore 3D Globe & Map",
      ctaPortals: "Open Portal Login / Demo",
      lookupKicker: "Instant Country Lookup (193 UN States)",
      lookupTitle: "Check your country's status",
      lookupDesc: "Type a state to view Declaration endorsement, implementation steps, Monitor harm records, and active INEW members.",
      lookupBtn: "Check",
      lookupPlaceholder: "e.g. United Kingdom, Palestine, Poland...",
      kpiHeader: "Explosive Weapons Monitor · Live Headline Figures",
      kpiSync: "Automated scheduled sync (cached CMS fallback) · Editable via Researcher Portal",
      kpiCivilians: "Civilians killed or injured in populated areas (sample Monitor period)",
      kpiCountries: "Countries & territories with recorded civilian harm",
      kpiEndorsed: "States endorsing the Dublin Political Declaration (live-linked to Portals)",
    },
    sections: {
      mapKicker: "Permanent Shareable URL: /map · 3D Globe + 2D Vector + WCAG Table",
      mapHeading: "Where the world stands",
      mapDesc: "Spin the interactive 3D globe or switch to 2D / Accessible Table to inspect endorsements, implementation steps, harm records, and INEW members.",
      explainerKicker: "Interactive 3D Isometric Explainer · 3 Time Layers",
      explainerHeading: "What happens when a bomb hits a city",
      explainerDesc: "One city street across three moments in time—showing structural damage and reverberating civilian harm without graphic victim imagery.",
      declKicker: "7 Official & Working Languages (Full Arabic RTL) · 6 Commitment Areas",
      declHeading: "The Declaration, by what it actually asks of you",
      monitorKicker: "INEW's Research Initiative · Direct Bridge Without Content Duplication",
      monitorHeading: "Explosive Weapons Monitor",
      monitorDesc: "Bringing Monitor's civilian-harm evidence and INEW's advocacy together while preserving canonical URLs on explosiveweaponsmonitor.org.",
      latestKicker: "Reverse-Chronological Unified Feed",
      latestHeading: "One stream, everything in it",
      pubsKicker: "Searchable Archive (INEW + Monitor + Members)",
      pubsHeading: "Publications library",
      glossaryHeading: "Key terms (Glossary)",
      faqHeading: "Frequently asked questions",
      actionKicker: "Contextual Campaigning",
      actionHeading: "Three things you can do",
      aboutHeading: "How we got here & Member organisations",
    },
    declarationText: {
      heading: "Political Declaration on Strengthening the Protection of Civilians from Explosive Weapons in Populated Areas",
      plainSummary:
        "Adopted in Dublin in November 2022, the Political Declaration commits endorsing states to restrict the use of explosive weapons with wide area effects in towns and cities, collect and share civilian harm data, assist survivors, protect humanitarian access, and clear explosive remnants of war.",
      excerptTitle: "Core Operative Commitment (Section 3.3)",
      excerptBody:
        "\"Adopt and implement a range of policies and practices to help avoid civilian harm, including by restricting or refraining as appropriate from the use of explosive weapons in populated areas, when their use may be expected to cause harm to civilians or civilian objects.\"",
    },
  },
  ar: {
    code: "ar",
    shortLabel: "العربية",
    nativeName: "العربية (RTL)",
    dir: "rtl",
    nav: {
      issue: "القضية",
      declaration: "الإعلان السياسي",
      monitor: "البيانات والمرصد",
      resources: "المصادر",
      latest: "الأحدث",
      about: "عن الشبكة",
      search: "بحث",
      takeAction: "تحرّك الآن",
      portalLogin: "بوابة الدخول",
      controlPortals: "بوابات التحكم",
    },
    hero: {
      badge: "منصة عالمية بـ 7 لغات · من الالتزام السياسي إلى التنفيذ الفعلي",
      headline: "عندما تُقصف المدن والبلدات، 90% من الضحايا هم من المدنيين.",
      subtitle:
        "الأسلحة المتفجرة ذات الأثر واسع النطاق تدمّر المنازل والمستشفيات وشبكات المياه، وتُحدث آثاراً ممتدة لسنوات. استكشف الكرة الأرضية ثلاثية الأبعاد أو جرّب بوابات التحكم والتسجيل التجريبي.",
      ctaMap: "استكشف الكرة 3D والخريطة",
      ctaPortals: "دخول / تسجيل تجريبي للبوابات",
      lookupKicker: "بحث فوري عن الدولة (193 دولة في الأمم المتحدة)",
      lookupTitle: "تحقق من موقف دولتك",
      lookupDesc: "اكتب اسم الدولة لمعرفة موقفها من الإعلان السياسي، خطوات التنفيذ، سجل الضرر المدني، وأعضاء INEW.",
      lookupBtn: "فحص",
      lookupPlaceholder: "مثال: Palestine, Norway, Poland...",
      kpiHeader: "مرصد الأسلحة المتفجرة · المؤشرات الحية",
      kpiSync: "مزامنة مجدولة تلقائية مع ذاكرة CMS احتياطية · قابلة للتعديل من بوابة الباحث",
      kpiCivilians: "مدنيون قُتلوا أو أُصيبوا في المناطق المأهولة (عينة المرصد)",
      kpiCountries: "دولة ومنطقة سُجّل فيها ضرر مدني",
      kpiEndorsed: "دولة مؤيدة لإعلان دبلن السياسي (مرتبطة لحظياً ببوابات التحكم)",
    },
    sections: {
      mapKicker: "رابط دائم قابل للمشاركة /map · كرة أرضية 3D + خريطة 2D + جدول وصولية",
      mapHeading: "أين يقف العالم اليوم",
      mapDesc: "حرّك الكرة الأرضية التفاعلية ثلاثية الأبعاد أو بدّل للخريطة المسطحة وجدول الوصولية لمراجعة التأييد والتنفيذ والضرر المدني.",
      explainerKicker: "شارح معماري ثلاثي الأبعاد · 3 طبقات زمنية",
      explainerHeading: "ماذا يحدث عندما تسقط قنبلة على مدينة",
      explainerDesc: "مشهد شارع واحد عبر ثلاث مراحل زمنية يوضح الأثر المعماري والإنساني الممتد دون عرض صور دموية للضحايا.",
      declKicker: "7 لغات معتمدة (دعم RTL كامل) · 6 مجالات التزام",
      declHeading: "الإعلان السياسي: ماذا يطلب عملياً من الحكومات",
      monitorKicker: "مبادرة الأبحاث التابعة لـ INEW · ربط مباشر دون تكرار المحتوى",
      monitorHeading: "مرصد الأسلحة المتفجرة",
      monitorDesc: "توحيد أدلة الضرر المدني مع حملات المناصرة مع الحفاظ على الروابط الأصلية في explosiveweaponsmonitor.org.",
      latestKicker: "مجرى أخبار وتحديثات موحّد",
      latestHeading: "مجرى واحد يجمع كل المستجدات",
      pubsKicker: "مكتبة أبحاث قابلة للفلترة (INEW + المرصد + الأعضاء)",
      pubsHeading: "مكتبة المنشورات",
      glossaryHeading: "المصطلحات الأساسية (القاموس)",
      faqHeading: "الأسئلة الشائعة",
      actionKicker: "مناصرة موجهة حسب الدولة",
      actionHeading: "ثلاث خطوات يمكنك القيام بها",
      aboutHeading: "مسيرتنا والمنظمات الأعضاء",
    },
    declarationText: {
      heading: "الإعلان السياسي بشأن تعزيز حماية المدنيين من العواقب الإنسانية الناجمة عن استخدام الأسلحة المتفجرة في المناطق المأهولة بالسكان",
      plainSummary:
        "اعتُمد الإعلان في دبلن في نوفمبر 2022، وتلتزم الدول المؤيدة بموجبه بتقييد استخدام الأسلحة المتفجرة ذات الأثر واسع النطاق في المدن والبلدات، وجمع بيانات الضرر المدني ومشاركتها، وتقديم المساعدة للناجين، وحماية الوصول الإنساني، وإزالة مخلفات الحرب المتفجرة.",
      excerptTitle: "الالتزام التنفيذي الأساسي (البند 3.3)",
      excerptBody:
        "«اعتماد وتنفيذ مجموعة من السياسات والممارسات للمساعدة في تجنّب إلحاق الضرر بالمدنيين، بما في ذلك تقييد استخدام الأسلحة المتفجرة في المناطق المأهولة بالسكان أو الامتناع عنه حسب الاقتضاء، متى كان يُتوقع أن يتسبب في إلحاق الضرر بالمدنيين أو الأعيان المدنية.»",
    },
  },
  fr: {
    code: "fr",
    shortLabel: "FR",
    nativeName: "Français",
    dir: "ltr",
    nav: {
      issue: "L'enjeu",
      declaration: "La Déclaration",
      monitor: "Données & Monitor",
      resources: "Ressources",
      latest: "Actualités",
      about: "À propos",
      search: "Rechercher",
      takeAction: "Agir",
      portalLogin: "Connexion Portail",
      controlPortals: "Portails de Contrôle",
    },
    hero: {
      badge: "Plateforme en 7 langues · De l'engagement à la mise en œuvre",
      headline: "Lorsque des villes sont bombardées, 90 % des victimes sont des civils.",
      subtitle:
        "Les armes explosives à large rayon d'impact détruisent logements, hôpitaux et réseaux d'eau, créant des effets en cascade durant des années.",
      ctaMap: "Explorer le Globe 3D",
      ctaPortals: "Portail Démo & Inscription",
      lookupKicker: "Recherche par pays (193 États de l'ONU)",
      lookupTitle: "Vérifier la position d'un État",
      lookupDesc: "Saisissez un pays pour consulter son adhésion, sa mise en œuvre et les membres INEW actifs.",
      lookupBtn: "Vérifier",
      lookupPlaceholder: "ex. France, Palestine, Norway...",
      kpiHeader: "Explosive Weapons Monitor · Chiffres clés en direct",
      kpiSync: "Synchronisation automatisée avec cache CMS · Modifiable via le Portail Chercheur",
      kpiCivilians: "Civils tués ou blessés en zones peuplées",
      kpiCountries: "Pays et territoires avec dommages civils enregistrés",
      kpiEndorsed: "États ayant approuvé la Déclaration politique de Dublin",
    },
    sections: {
      mapKicker: "URL partageable /map · Globe 3D + Carte 2D + Tableau accessible",
      mapHeading: "Où en est le monde",
      mapDesc: "Faites pivoter le globe 3D ou passez à la carte 2D et au tableau WCAG 2.2 AA.",
      explainerKicker: "Schéma isométrique 3D · 3 couches temporelles",
      explainerHeading: "Ce qui se passe lorsqu'une bombe frappe une ville",
      explainerDesc: "Une rue urbaine à trois instants clés, montrant les dommages structurels sans images choquantes.",
      declKicker: "7 langues (avec Arabe RTL) · 6 domaines d'engagement",
      declHeading: "La Déclaration, en actions concrètes",
      monitorKicker: "Initiative de recherche d'INEW · Lien canonique direct",
      monitorHeading: "Explosive Weapons Monitor",
      monitorDesc: "Réunir les données du Monitor et le plaidoyer d'INEW sans dupliquer le contenu.",
      latestKicker: "Flux chronologique unifié",
      latestHeading: "Un seul flux, toute l'actualité",
      pubsKicker: "Bibliothèque filtrable",
      pubsHeading: "Bibliothèque des publications",
      glossaryHeading: "Termes clés (Glossaire)",
      faqHeading: "Questions fréquentes",
      actionKicker: "Plaidoyer ciblé",
      actionHeading: "Trois actions immédiates",
      aboutHeading: "Notre parcours et organisations membres",
    },
    declarationText: {
      heading: "Déclaration politique sur le renforcement de la protection des civils contre les armes explosives en zones peuplées",
      plainSummary:
        "Adoptée à Dublin en novembre 2022, la Déclaration engage les États signataires à restreindre l'usage des armes explosives à large rayon d'impact en zones peuplées, à collecter les données sur les dommages civils et à assister les survivants.",
      excerptTitle: "Engagement central (Section 3.3)",
      excerptBody:
        "« Adopter et mettre en œuvre des politiques et pratiques visant à éviter les dommages aux civils, notamment en restreignant ou en s'abstenant d'utiliser des armes explosives dans les zones peuplées lorsque cela risque de causer des dommages aux civils. »",
    },
  },
  es: {
    code: "es",
    shortLabel: "ES",
    nativeName: "Español",
    dir: "ltr",
    nav: {
      issue: "El Problema",
      declaration: "La Declaración",
      monitor: "Datos y Monitor",
      resources: "Recursos",
      latest: "Novedades",
      about: "Sobre INEW",
      search: "Buscar",
      takeAction: "Actúa",
      portalLogin: "Acceso Portal",
      controlPortals: "Portales de Control",
    },
    hero: {
      badge: "Plataforma en 7 idiomas · Del compromiso a la implementación",
      headline: "Cuando se bombardean ciudades y pueblos, el 90% de las víctimas son civiles.",
      subtitle:
        "Las armas explosivas de amplio alcance destruyen viviendas, hospitales y redes de agua, generando efectos en cadena durante años.",
      ctaMap: "Explorar Globo 3D y Mapa",
      ctaPortals: "Acceso / Registro Demo",
      lookupKicker: "Búsqueda instantánea (193 Estados de la ONU)",
      lookupTitle: "Consulta el estado de tu país",
      lookupDesc: "Escribe un país para ver su adhesión, medidas reportadas y miembros activos de INEW.",
      lookupBtn: "Consultar",
      lookupPlaceholder: "ej. Spain, Colombia, Palestine...",
      kpiHeader: "Explosive Weapons Monitor · Cifras en vivo",
      kpiSync: "Sincronización automática con respaldo CMS",
      kpiCivilians: "Civiles muertos o heridos en zonas pobladas",
      kpiCountries: "Países y territorios con daños civiles registrados",
      kpiEndorsed: "Estados que respaldan la Declaración Política de Dublín",
    },
    sections: {
      mapKicker: "URL permanente /map · Globo 3D + Mapa 2D + Tabla accesible",
      mapHeading: "Dónde está el mundo",
      mapDesc: "Gira el globo 3D interactivo o cambia a mapa 2D y tabla accesible WCAG 2.2 AA.",
      explainerKicker: "Explicador isométrico 3D · 3 capas temporales",
      explainerHeading: "Qué ocurre cuando una bomba impacta una ciudad",
      explainerDesc: "Una calle urbana en tres momentos clave, mostrando daños de infraestructura sin imágenes gráficas.",
      declKicker: "7 idiomas (con Árabe RTL) · 6 áreas de compromiso",
      declHeading: "La Declaración, en compromisos concretos",
      monitorKicker: "Iniciativa de investigación de INEW",
      monitorHeading: "Explosive Weapons Monitor",
      monitorDesc: "Conectando la evidencia del Monitor y la incidencia de INEW sin duplicar contenidos.",
      latestKicker: "Flujo cronológico unificado",
      latestHeading: "Un solo flujo con todo",
      pubsKicker: "Archivo filtrable",
      pubsHeading: "Biblioteca de publicaciones",
      glossaryHeading: "Glosario de términos clave",
      faqHeading: "Preguntas frecuentes",
      actionKicker: "Incidencia contextual",
      actionHeading: "Tres acciones que puedes tomar",
      aboutHeading: "Nuestra trayectoria y organizaciones miembro",
    },
    declarationText: {
      heading: "Declaración Política sobre el Fortalecimiento de la Protección de los Civiles frente a las Armas Explosivas en Zonas Pobladas",
      plainSummary:
        "Adoptada en Dublín en noviembre de 2022, la Declaración compromete a los Estados a restringir el uso de armas explosivas de amplio alcance en ciudades, recopilar datos de daños civiles y asistir a las víctimas.",
      excerptTitle: "Compromiso operativo central (Sección 3.3)",
      excerptBody:
        "«Adoptar e implementar políticas y prácticas para evitar daños a la población civil, incluso restringiendo o absteniéndose del uso de armas explosivas en zonas pobladas cuando se prevea daño a civiles o bienes civiles.»",
    },
  },
  ru: {
    code: "ru",
    shortLabel: "RU",
    nativeName: "Русский",
    dir: "ltr",
    nav: {
      issue: "Проблема",
      declaration: "Декларация",
      monitor: "Данные и Монитор",
      resources: "Ресурсы",
      latest: "Новости",
      about: "О сети INEW",
      search: "Поиск",
      takeAction: "Действовать",
      portalLogin: "Вход в портал",
      controlPortals: "Порталы управления",
    },
    hero: {
      badge: "Платформа на 7 языках · От обязательств к практике",
      headline: "При бомбардировках городов 90% погибших и раненых — мирные жители.",
      subtitle:
        "Оружие взрывного действия с большой зоной поражения разрушает больницы, дома и водоснабжение, вызывая долгосрочные последствия для гражданского населения.",
      ctaMap: "Открыть 3D-глобус и карту",
      ctaPortals: "Демо-вход и регистрация",
      lookupKicker: "Поиск по 193 государствам ООН",
      lookupTitle: "Проверить статус страны",
      lookupDesc: "Введите название страны, чтобы увидеть статус Декларации, шаги реализации и данные Монитора.",
      lookupBtn: "Найти",
      lookupPlaceholder: "напр. Norway, United Kingdom, Poland...",
      kpiHeader: "Explosive Weapons Monitor · Ключевые показатели",
      kpiSync: "Автоматическая синхронизация с резервным кэшем CMS",
      kpiCivilians: "Пострадавших мирных жителей в населённых пунктах",
      kpiCountries: "Стран и территорий с зафиксированным ущербом",
      kpiEndorsed: "Государств поддержали Дублинскую политическую декларацию",
    },
    sections: {
      mapKicker: "Постоянная ссылка /map · 3D-глобус + 2D-карта + таблица WCAG",
      mapHeading: "Позиция стран мира",
      mapDesc: "Вращайте интерактивный 3D-глобус или переключитесь на 2D-карту и доступную таблицу.",
      explainerKicker: "3D-изометрическая схема · 3 временных слоя",
      explainerHeading: "Что происходит при взрыве в городе",
      explainerDesc: "Одна городская улица в трёх временных слоях — без шокирующих изображений жертв.",
      declKicker: "7 языков (включая арабский RTL) · 6 направлений",
      declHeading: "Декларация в практических обязательствах",
      monitorKicker: "Исследовательская инициатива INEW",
      monitorHeading: "Explosive Weapons Monitor",
      monitorDesc: "Объединяем доказательную базу Монитора и правозащитную работу INEW без дублирования.",
      latestKicker: "Единая хронологическая лента",
      latestHeading: "Все обновления в одной ленте",
      pubsKicker: "Архив с фильтрами",
      pubsHeading: "Библиотека публикаций",
      glossaryHeading: "Ключевые термины (Глоссарий)",
      faqHeading: "Частые вопросы",
      actionKicker: "Целевые кампании",
      actionHeading: "Три шага, которые можно сделать сейчас",
      aboutHeading: "История INEW и организации-участники",
    },
    declarationText: {
      heading: "Политическая декларация об укреплении защиты гражданского населения от применения оружия взрывного действия в населённых пунктах",
      plainSummary:
        "Принятая в Дублине в ноябре 2022 года, Декларация обязывает поддержавшие её государства ограничивать применение оружия с широким радиусом действия в городах, собирать данные о вреде для гражданских лиц и оказывать помощь пострадавшим.",
      excerptTitle: "Ключевое обязательство (Раздел 3.3)",
      excerptBody:
        "«Принимать и осуществлять политику и практику для предотвращения вреда гражданскому населению, включая ограничение или воздержание от применения оружия взрывного действия в населённых пунктах, если это может нанести ущерб гражданским лицам или объектам.»",
    },
  },
  zh: {
    code: "zh",
    shortLabel: "中文",
    nativeName: "中文",
    dir: "ltr",
    nav: {
      issue: "核心议题",
      declaration: "政治宣言",
      monitor: "数据与监测",
      resources: "资源库",
      latest: "最新动态",
      about: "关于 INEW",
      search: "搜索",
      takeAction: "采取行动",
      portalLogin: "门户登录",
      controlPortals: "控制门户",
    },
    hero: {
      badge: "7种语言全球平台 · 从政治承诺走向落实",
      headline: "当城镇和城市遭到轰炸时，90% 的伤亡者是平民。",
      subtitle:
        "具有大面积杀伤效应的爆炸性武器会摧毁住宅、医院和供水系统，并造成持续数年的连锁伤害。旋转 3D 地球仪或体验多角色员工控制门户。",
      ctaMap: "探索 3D 地球仪与地图",
      ctaPortals: "门户登录 / 演示注册",
      lookupKicker: "即时国家查询（193个联合国成员国）",
      lookupTitle: "查看国家立场与数据",
      lookupDesc: "输入国家名称，查看《政治宣言》签署状态、落实进展与监测数据。",
      lookupBtn: "查询",
      lookupPlaceholder: "例如: United Kingdom, Japan, Palestine...",
      kpiHeader: "爆炸性武器监测站 · 实时关键数据",
      kpiSync: "自动定时同步（含 CMS 缓存回退）",
      kpiCivilians: "人口稠密区平民伤亡人数（示例监测周期）",
      kpiCountries: "记录到平民伤害的国家和地区",
      kpiEndorsed: "已签署都柏林政治宣言的国家（与控制门户实时联动）",
    },
    sections: {
      mapKicker: "永久分享链接 /map · 3D 地球仪 + 2D 地图 + 无障碍表格",
      mapHeading: "全球立场分布",
      mapDesc: "拖拽旋转 3D 地球仪，或切换 2D 平面地图与 WCAG 2.2 AA 无障碍数据表。",
      explainerKicker: "3D 等距建筑图解 · 3个时间维度",
      explainerHeading: "当炸弹击中城市时会发生什么",
      explainerDesc: "通过一条城市街道展示爆炸瞬间、数周后及数年后的连锁影响。",
      declKicker: "7种语言（含阿拉伯语 RTL）· 6项核心承诺",
      declHeading: "《政治宣言》对各国的具体要求",
      monitorKicker: "INEW 研究倡议 · 无重复内容直连",
      monitorHeading: "Explosive Weapons Monitor",
      monitorDesc: "将监测数据证据与 INEW 倡导行动融为一体。",
      latestKicker: "统一时间线信息流",
      latestHeading: "全部动态一站汇总",
      pubsKicker: "可筛选出版物档案",
      pubsHeading: "出版物图书馆",
      glossaryHeading: "核心术语表",
      faqHeading: "常见问题解答",
      actionKicker: "针对性倡导",
      actionHeading: "您可以立即采取的三项行动",
      aboutHeading: "发展历程与成员组织",
    },
    declarationText: {
      heading: "关于加强保护平民免受人口稠密区使用爆炸性武器造成人道主义后果的政治宣言",
      plainSummary:
        "该宣言于2022年11月在都柏林通过，签署国承诺限制在城镇和城市中使用具有大面积杀伤效应的爆炸性武器，收集并共享平民伤害数据，援助幸存者并清除未爆弹药。",
      excerptTitle: "核心行动承诺（第 3.3 条）",
      excerptBody:
        "“制定并实施一系列政策和做法以帮助避免平民伤害，包括在预计会对平民或民用物体造成伤害时，酌情限制或避免在人口稠密地区使用爆炸性武器。”",
    },
  },
  de: {
    code: "de",
    shortLabel: "DE",
    nativeName: "Deutsch",
    dir: "ltr",
    nav: {
      issue: "Das Thema",
      declaration: "Die Erklärung",
      monitor: "Daten & Monitor",
      resources: "Ressourcen",
      latest: "Aktuelles",
      about: "Über INEW",
      search: "Suche",
      takeAction: "Aktiv werden",
      portalLogin: "Portal-Login",
      controlPortals: "Kontrollportale",
    },
    hero: {
      badge: "Plattform in 7 Sprachen · Von der Zusage zur Umsetzung",
      headline: "Wenn Städte bombardiert werden, sind 90 % der Opfer Zivilistinnen und Zivilisten.",
      subtitle:
        "Explosivwaffen mit großflächiger Wirkung zerstören Krankenhäuser, Wohnraum und Wassernetze—mit jahrelangen Folgeschäden.",
      ctaMap: "3D-Globus & Karte erkunden",
      ctaPortals: "Demo-Login & Registrierung",
      lookupKicker: "Sofortige Ländersuche (193 UN-Staaten)",
      lookupTitle: "Status Ihres Landes prüfen",
      lookupDesc: "Geben Sie einen Staat ein, um Beitritt, Umsetzungsschritte und Monitor-Daten einzusehen.",
      lookupBtn: "Prüfen",
      lookupPlaceholder: "z. B. Germany, Austria, Switzerland...",
      kpiHeader: "Explosive Weapons Monitor · Live-Kennzahlen",
      kpiSync: "Automatischer Sync mit CMS-Fallback",
      kpiCivilians: "Getötete oder verletzte Zivilpersonen in bevölkerten Gebieten",
      kpiCountries: "Länder & Gebiete mit dokumentierten zivilen Schäden",
      kpiEndorsed: "Staaten unterstützen die Dubliner Politische Erklärung",
    },
    sections: {
      mapKicker: "Teilbare URL /map · 3D-Globus + 2D-Karte + Barrierefreie Tabelle",
      mapHeading: "Wo die Welt steht",
      mapDesc: "Drehen Sie den interaktiven 3D-Globus oder wechseln Sie zur 2D-Karte und WCAG-Tabelle.",
      explainerKicker: "3D-Isometrischer Stadt-Erklärer · 3 Zeitebenen",
      explainerHeading: "Was passiert, wenn eine Bombe eine Stadt trifft",
      explainerDesc: "Eine Straße über drei Zeiträume – anschaulich ohne grafische Opferbilder.",
      declKicker: "7 Sprachen (inkl. Arabisch RTL) · 6 Handlungsfelder",
      declHeading: "Die Erklärung in konkreten Verpflichtungen",
      monitorKicker: "INEW-Forschungsinitiative · Direkte Verknüpfung",
      monitorHeading: "Explosive Weapons Monitor",
      monitorDesc: "Forschungsergebnisse und politische Arbeit nahtlos zusammengeführt.",
      latestKicker: "Einheitlicher chronologischer Feed",
      latestHeading: "Ein Stream, alle Neuigkeiten",
      pubsKicker: "Durchsuchbares Archiv",
      pubsHeading: "Publikationsbibliothek",
      glossaryHeading: "Schlüsselbegriffe (Glossar)",
      faqHeading: "Häufig gestellte Fragen",
      actionKicker: "Kontextbezogene Kampagnen",
      actionHeading: "Drei Dinge, die Sie tun können",
      aboutHeading: "Meilensteine & Mitgliedsorganisationen",
    },
    declarationText: {
      heading: "Politische Erklärung zum Schutz von Zivilpersonen vor den humanitären Folgen des Einsatzes von Explosivwaffen in bevölkerten Gebieten",
      plainSummary:
        "Die im November 2022 in Dublin angenommene Erklärung verpflichtet Staaten, Explosivwaffen mit großflächiger Wirkung in Städten einzuschränken, Daten zu erfassen, Überlebende zu unterstützen und Kampfmittel zu räumen.",
      excerptTitle: "Zentrale Verpflichtung (Abschnitt 3.3)",
      excerptBody:
        "„Politiken und Praktiken anzunehmen und umzusetzen, um zivile Schäden zu vermeiden, einschließlich der Einschränkung oder Unterlassung des Einsatzes von Explosivwaffen in bevölkerten Gebieten, wenn zivile Schäden zu erwarten sind.“",
    },
  },
};
