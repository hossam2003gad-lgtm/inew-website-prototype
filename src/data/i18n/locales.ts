import type { LocalePack } from "../../types/i18n";
import { EN_PACK } from "./en";

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends Array<infer U>
    ? Array<U>
    : T[K] extends object
    ? DeepPartial<T[K]>
    : T[K];
};

function mergePack(override: DeepPartial<LocalePack>): LocalePack {
  function deepMerge<T extends Record<string, unknown>>(
    base: T,
    patch?: DeepPartial<T>
  ): T {
    if (!patch) return base;
    const out: Record<string, unknown> = { ...base };
    for (const key of Object.keys(patch)) {
      const val = (patch as Record<string, unknown>)[key];
      if (val === undefined) continue;
      if (Array.isArray(val)) {
        out[key] = val;
      } else if (
        val !== null &&
        typeof val === "object" &&
        typeof base[key] === "object" &&
        base[key] !== null &&
        !Array.isArray(base[key])
      ) {
        out[key] = deepMerge(
          base[key] as Record<string, unknown>,
          val as DeepPartial<Record<string, unknown>>
        );
      } else {
        out[key] = val;
      }
    }
    return out as T;
  }

  return deepMerge(
    EN_PACK as unknown as Record<string, unknown>,
    override as DeepPartial<Record<string, unknown>>
  ) as unknown as LocalePack;
}

export const FR_PACK: LocalePack = mergePack({
  meta: {
    code: "fr",
    shortLabel: "FR",
    nativeName: "Français",
    dir: "ltr",
    htmlLang: "fr",
    siteTitle: "INEW",
    tagline: "Réseau international sur les armes explosives",
  },
  nav: {
    skipToContent: "Aller au contenu principal",
    about: "À propos d'INEW",
    resources: "Ressources",
    latest: "Actualités",
    search: "Rechercher",
    portalLogin: "Connexion Portail",
    controlPortals: "Portails de Contrôle",
    openPortal: "Ouvrir le Portail",
    joinInew: "Rejoindre INEW",
    takeAction: "Agir",
    languageLabel: "Langue",
    backToWebsite: "Retour au site public",
  },
  hero: {
    badge: "92 États signataires · Réseau mondial de la société civile",
    headline: "Lorsque des villes sont bombardées, 90 % des victimes sont des civils.",
    subtitle:
      "Les armes explosives à large rayon d'impact détruisent logements, hôpitaux et réseaux d'eau, créant des effets en cascade durant des années.",
    ctaMap: "Explorer le Globe 3D & la Carte",
    ctaPortals: "Portails Personnel & Membres",
    ctaIssue: "Comprendre l'enjeu",
    lookupKicker: "Recherche par pays (193 États de l'ONU)",
    lookupTitle: "Vérifier la position d'un État",
    lookupDesc:
      "Saisissez un État pour consulter son adhésion, sa mise en œuvre et les membres INEW actifs.",
    lookupBtn: "Vérifier",
    lookupPlaceholder: "ex. France, Palestine, Norway...",
    endorsedBadge: "Déclaration approuvée",
    notEndorsedBadge: "Pas encore approuvé",
    endorsedSince: "Approuvé depuis",
    implStepsLabel: "Mise en œuvre",
    implYes: "Mesures rapportées",
    implPending: "Rapport en attente",
    harmLabel: "Dommages civils (Monitor)",
    harmRecorded: "Dommages enregistrés",
    harmNone: "Aucun incident récent",
    membersActiveLabel: "Membres INEW actifs",
    viewOnMap: "Voir sur la carte",
    takeActionCountry: "Agir auprès du Parlement",
    kpiHeader: "Explosive Weapons Monitor · Chiffres clés",
    kpiCivilians: "Décès civils signalés au T2 2026 (5 008 incidents)",
    kpiCountries: "Pays et territoires avec dommages civils (T2 2026)",
    kpiEndorsed: "États soutenant la Déclaration politique (nov. 2026)",
    kpiInfrastructure: "Incidents touchant les infrastructures civiles (T2 2026)",
  },
  map: {
    heading: "Où en est le monde",
    desc: "Faites pivoter le globe 3D, passez à la carte 2D ou consultez le tableau accessible.",
    layerEndorsed: "Déclaration approuvée",
    layerNotEndorsed: "Pas encore approuvé",
    layerImplementation: "Mesures de mise en œuvre",
    layerHarm: "Dommages civils enregistrés",
    layerMembers: "Présence de membres INEW",
    viewGlobe: "Globe 3D",
    viewMap2D: "Carte 2D",
    viewTable: "Tableau accessible",
    donutStatesLabel: "États ONU signataires",
    donutPopLabel: "Population mondiale couverte",
    play: "Lecture",
    pause: "Pause",
    reset: "Réinitialiser",
    shareMap: "Partager",
    copied: "Lien copié",
    downloadCsv: "Télécharger CSV",
    downloadSvg: "Télécharger SVG",
    inspectorTitle: "Fiche Pays",
  },
  explainer: {
    heading: "Ce qui se passe lorsqu'une bombe frappe une ville",
    desc: "Une rue urbaine à trois instants clés : l'impact, les semaines suivantes et les années après.",
    visualMode: "Rue illustrée",
    textMode: "Vue texte structurée",
    streetLabelHospital: "HÔPITAL",
    streetLabelApartments: "IMMEUBLES",
    streetLabelWater: "STATION D'EAU",
    streetLabelSchool: "ÉCOLE",
    streetLabelMarket: "MARCHÉ",
  },
  declaration: {
    heading: "Déclaration politique sur la protection des civils contre les armes explosives",
    plainSummaryTitle: "Résumé en langage clair",
    plainSummary:
      "Adoptée à Dublin en novembre 2022, la Déclaration engage les États à restreindre l'usage des armes explosives à large rayon d'impact en zones peuplées, à collecter des données et à assister les survivants.",
    commitmentsHeading: "Les six domaines d'engagement",
    conferencesHeading: "Conférences et suivi",
  },
  latest: {
    heading: "Actualités, déclarations et réseaux sociaux",
    allCategories: "Toutes catégories",
    showOriginal: "Voir l'original",
    showTranslated: "Voir la traduction",
    clearFilters: "Réinitialiser",
  },
  publications: {
    heading: "Bibliothèque des publications",
    allThemes: "Tous thèmes",
    allTypes: "Tous types",
    allCountries: "Tous pays",
    allYears: "Toutes années",
    readFindings: "Lire les conclusions",
    clearFilters: "Réinitialiser",
  },
  takeAction: {
    heading: "Agir",
    appealSection: {
      heading: "Appel parlementaire international",
      desc: "Sélectionnez un pays pour afficher son statut officiel et copier la lettre modèle.",
      selectCountryLabel: "Choisir votre pays",
      statusEndorsedPrefix: "Bonne nouvelle : ce pays a approuvé la Déclaration en",
      statusNotEndorsedPrefix: "Action requise : ce pays n'a pas encore approuvé la Déclaration.",
      briefingTitle: "Note de synthèse de 5 minutes",
      briefingDesc: "Résumé concis pour les parlementaires sur les armes explosives en milieu urbain.",
      briefingBtn: "Afficher / Imprimer la note",
      modelLetterTitle: "Lettre modèle à votre député(e)",
      modelLetterBody:
        "Madame, Monsieur le/la Député(e),\n\nLorsque des armes explosives à large rayon d'impact sont utilisées en zones peuplées, environ 90 % des victimes sont des civils.\n\nJe vous invite à soutenir la mise en œuvre complète de la Déclaration politique sur la protection des civils contre les armes explosives en zones peuplées.\n\nCordialement,\n[Votre Nom]",
      modelQuestionTitle: "Question parlementaire modèle",
      modelQuestionBody:
        "Demander au gouvernement quelles mesures concrètes sont prises pour mettre en œuvre la Déclaration politique sur les armes explosives en zones peuplées et publier les directives militaires actualisées.",
      copyLetter: "Copier la lettre",
      copyQuestion: "Copier la question",
      copied: "Copié",
      signatoriesHeading: "Signataires parlementaires",
      signatoriesDesc: "Parlementaires soutenant la protection des civils.",
    },
    newsletter: {
      stripTitle: "Recevez les mises à jour INEW & Monitor",
      stripDesc: "Inscrivez-vous à la liste officielle Mailchimp pour recevoir les bulletins trimestriels.",
      emailPlaceholder: "Votre adresse e-mail...",
      consentLabel: "J'accepte de recevoir les mises à jour d'INEW conformément au RGPD.",
      submitBtn: "S'abonner",
      successMsg: "Inscription enregistrée.",
      archiveLabel: "Archives des bulletins",
    },
  },
  about: {
    heading: "À propos d'INEW et organisations membres",
    membersHeading: "Organisations membres (58 ONG)",
    seeAllMembers: "Voir les 58 membres",
  },
  portal: {
    gatewayBadge: "Portails de contrôle INEW",
    loginTitle: "Connexion au portail INEW",
    viewPublicSite: "Voir le site public",
    signOut: "Déconnexion",
    breadcrumbsHome: "Accueil Portail",
    navOverview: "Aperçu",
    navMenus: "Menus & Navigation",
    navSections: "Sections du site",
    navStudio: "Studio de publication",
    navEndorsements: "Adhésions & Monitor",
    navMembers: "Membres & Glossaire",
    navAudit: "Audit & Export",
  },
});

export const ES_PACK: LocalePack = mergePack({
  meta: {
    code: "es",
    shortLabel: "ES",
    nativeName: "Español",
    dir: "ltr",
    htmlLang: "es",
    siteTitle: "INEW",
    tagline: "Red Internacional sobre Armas Explosivas",
  },
  nav: {
    skipToContent: "Saltar al contenido principal",
    about: "Sobre INEW",
    resources: "Recursos",
    latest: "Novedades",
    search: "Buscar",
    portalLogin: "Acceso Portal",
    controlPortals: "Portales de Control",
    openPortal: "Abrir Portal",
    joinInew: "Únete a INEW",
    takeAction: "Actúa",
    languageLabel: "Idioma",
    backToWebsite: "Volver al sitio público",
  },
  hero: {
    badge: "92 Estados adheridos · Red global de la sociedad civil",
    headline: "Cuando se bombardean ciudades y pueblos, el 90% de las víctimas son civiles.",
    subtitle:
      "Las armas explosivas de amplio alcance destruyen viviendas, hospitales y redes de agua, generando efectos en cadena durante años.",
    ctaMap: "Explorar Globo 3D y Mapa",
    ctaPortals: "Portales de Control y Miembros",
    ctaIssue: "Comprender el problema",
    lookupKicker: "Búsqueda instantánea (193 Estados de la ONU)",
    lookupTitle: "Consulta el estado de tu país",
    lookupDesc: "Escribe un país para ver su adhesión, medidas reportadas y miembros activos de INEW.",
    lookupBtn: "Consultar",
    lookupPlaceholder: "ej. Spain, Colombia, Costa Rica...",
    endorsedBadge: "Declaración respaldada",
    notEndorsedBadge: "Aún no respaldada",
    viewOnMap: "Ver en el mapa",
    takeActionCountry: "Acción parlamentaria",
    kpiHeader: "Explosive Weapons Monitor · Cifras clave",
  },
  map: {
    heading: "Dónde está el mundo",
    desc: "Gira el globo 3D interactivo, cambia al mapa 2D o explora la tabla accesible.",
    layerEndorsed: "Respaldó la Declaración",
    layerNotEndorsed: "Aún no respalda",
    layerImplementation: "Medidas implementadas",
    layerHarm: "Daños civiles registrados",
    layerMembers: "Miembros de INEW activos",
    viewGlobe: "Globo 3D",
    viewMap2D: "Mapa 2D",
    viewTable: "Tabla accesible",
    play: "Reproducir",
    pause: "Pausar",
    reset: "Reiniciar",
    shareMap: "Compartir mapa",
    copied: "Enlace copiado",
    downloadCsv: "Descargar CSV",
    downloadSvg: "Descargar SVG",
    inspectorTitle: "Inspector de país",
  },
  explainer: {
    heading: "Qué ocurre cuando una bomba impacta una ciudad",
    visualMode: "Calle ilustrada",
    textMode: "Vista de texto",
    streetLabelHospital: "HOSPITAL",
    streetLabelApartments: "VIVIENDAS",
    streetLabelWater: "PLANTA DE AGUA",
    streetLabelSchool: "ESCUELA",
    streetLabelMarket: "MERCADO",
  },
  declaration: {
    heading: "Declaración Política sobre Armas Explosivas en Zonas Pobladas",
    plainSummaryTitle: "Resumen en lenguaje claro",
    plainSummary:
      "Adoptada en Dublín en noviembre de 2022, compromete a los Estados a restringir armas explosivas de amplio alcance en ciudades, recopilar datos de daños civiles y asistir a las víctimas.",
    commitmentsHeading: "Las seis áreas de compromiso",
    conferencesHeading: "Conferencias y seguimiento",
  },
  latest: {
    heading: "Últimas noticias, comunicados y redes sociales",
    allCategories: "Todas las categorías",
    clearFilters: "Limpiar filtros",
  },
  publications: {
    heading: "Biblioteca de publicaciones",
    allThemes: "Todos los temas",
    allTypes: "Todos los tipos",
    allCountries: "Todos los países",
    allYears: "Todos los años",
    readFindings: "Leer hallazgos clave",
    clearFilters: "Restablecer filtros",
  },
  takeAction: {
    heading: "Actúa",
    appealSection: {
      heading: "Llamamiento Parlamentario Internacional",
      desc: "Selecciona un país para consultar su estado en tiempo real y copiar la carta modelo.",
      selectCountryLabel: "Selecciona tu país",
      statusEndorsedPrefix: "Buenas noticias: este país respaldó la Declaración en",
      statusNotEndorsedPrefix: "Acción necesaria: este país aún no respalda la Declaración.",
      briefingTitle: "Informe de 5 minutos para parlamentarios",
      briefingDesc: "Resumen conciso sobre armas explosivas urbanas y los compromisos de la Declaración.",
      briefingBtn: "Ver / Imprimir informe",
      modelLetterTitle: "Carta modelo para tu representante",
      modelLetterBody:
        "Estimado/a Representante,\n\nCuando se utilizan armas explosivas de amplio alcance en ciudades, cerca del 90 % de las víctimas son civiles.\n\nLe insto a respaldar la plena implementación de la Declaración Política sobre Protección de Civiles frente a Armas Explosivas en Zonas Pobladas.\n\nAtentamente,\n[Su Nombre]",
      modelQuestionTitle: "Pregunta parlamentaria modelo",
      modelQuestionBody:
        "Preguntar al Gobierno qué medidas concretas está adoptando para implementar la Declaración Política sobre Armas Explosivas en Zonas Pobladas y reportar sus avances a UNODA.",
      copyLetter: "Copiar carta",
      copyQuestion: "Copiar pregunta",
      copied: "Copiado",
      signatoriesHeading: "Parlamentarios firmantes",
      signatoriesDesc: "Legisladores de todo el mundo que respaldan esta iniciativa.",
    },
    newsletter: {
      stripTitle: "Recibe actualizaciones de INEW y el Monitor",
      stripDesc: "Suscríbete a la lista oficial de Mailchimp para recibir boletines trimestrales.",
      emailPlaceholder: "Introduce tu correo electrónico...",
      consentLabel: "Acepto recibir boletines de INEW conforme al RGPD.",
      submitBtn: "Suscribirse",
      successMsg: "Suscripción registrada.",
      archiveLabel: "Archivo de boletines",
    },
  },
  about: {
    heading: "Sobre INEW y organizaciones miembro",
    membersHeading: "Organizaciones miembro (58 ONG)",
    seeAllMembers: "Ver los 58 miembros",
  },
  portal: {
    gatewayBadge: "Portales de control INEW",
    loginTitle: "Acceso al Portal de Control",
    viewPublicSite: "Ver sitio público",
    signOut: "Cerrar sesión",
    breadcrumbsHome: "Inicio Portal",
    navOverview: "Resumen",
    navMenus: "Menús y Navegación",
    navSections: "Secciones del sitio",
    navStudio: "Estudio de publicación",
    navEndorsements: "Adhesiones y Monitor",
    navMembers: "Miembros y Glosario",
    navAudit: "Auditoría y Exportación",
  },
});

export const RU_PACK: LocalePack = mergePack({
  meta: {
    code: "ru",
    shortLabel: "RU",
    nativeName: "Русский",
    dir: "ltr",
    htmlLang: "ru",
    siteTitle: "INEW",
    tagline: "Международная сеть по взрывному оружию",
  },
  nav: {
    skipToContent: "Перейти к основному содержанию",
    about: "О сети INEW",
    resources: "Ресурсы",
    latest: "Новости",
    search: "Поиск",
    portalLogin: "Вход в портал",
    controlPortals: "Порталы управления",
    openPortal: "Открыть портал",
    joinInew: "Вступить в INEW",
    takeAction: "Действовать",
    languageLabel: "Язык",
    backToWebsite: "Вернуться на сайт",
  },
  hero: {
    badge: "92 государства поддержали · Глобальная сеть НПО",
    headline: "При бомбардировках городов 90% погибших и раненых — мирные жители.",
    subtitle:
      "Оружие взрывного действия с большой зоной поражения разрушает больницы, дома и водоснабжение, вызывая долгосрочные последствия для гражданского населения.",
    ctaMap: "Открыть 3D-глобус и карту",
    ctaPortals: "Порталы управления",
    lookupKicker: "Поиск по 193 государствам ООН",
    lookupTitle: "Проверить статус страны",
    lookupBtn: "Найти",
    endorsedBadge: "Поддержала Декларацию",
    notEndorsedBadge: "Пока не поддержала",
    kpiHeader: "Explosive Weapons Monitor · Ключевые показатели",
  },
  map: {
    heading: "Позиция стран мира",
    viewGlobe: "3D-глобус",
    viewMap2D: "2D-карта",
    viewTable: "Таблица WCAG",
    play: "Старт",
    pause: "Пауза",
    reset: "Сброс",
    shareMap: "Поделиться",
    downloadCsv: "Скачать CSV",
    downloadSvg: "Скачать SVG",
  },
  explainer: {
    heading: "Что происходит при взрыве в городе",
  },
  declaration: {
    heading: "Политическая декларация о защите гражданского населения",
    commitmentsHeading: "Шесть направлений обязательств",
    conferencesHeading: "Конференции и обзор",
  },
  latest: {
    heading: "Новости, заявления и социальные сети",
  },
  publications: {
    heading: "Библиотека публикаций",
  },
  takeAction: {
    heading: "Действовать",
  },
  about: {
    heading: "О сети INEW и организациях-участниках",
  },
  portal: {
    gatewayBadge: "Порталы управления INEW",
    viewPublicSite: "Публичный сайт",
    signOut: "Выйти",
  },
});

export const ZH_PACK: LocalePack = mergePack({
  meta: {
    code: "zh",
    shortLabel: "中文",
    nativeName: "中文",
    dir: "ltr",
    htmlLang: "zh-CN",
    siteTitle: "INEW",
    tagline: "国际爆炸性武器网络",
  },
  nav: {
    skipToContent: "跳至主要内容",
    about: "关于 INEW",
    resources: "资源库",
    latest: "最新动态",
    search: "搜索",
    portalLogin: "门户登录",
    controlPortals: "控制门户",
    openPortal: "打开门户",
    joinInew: "加入 INEW",
    takeAction: "采取行动",
    languageLabel: "语言",
    backToWebsite: "返回公开网站",
  },
  hero: {
    badge: "92 个签署国 · 全球民间社会网络",
    headline: "当城镇和城市遭到轰炸时，90% 的伤亡者是平民。",
    subtitle:
      "具有大面积杀伤效应的爆炸性武器会摧毁住宅、医院和供水系统，并造成持续数年的连锁伤害。",
    ctaMap: "探索 3D 地球仪与地图",
    ctaPortals: "打开管理门户",
    lookupKicker: "即时国家查询（193个联合国成员国）",
    lookupTitle: "查看国家立场与数据",
    lookupBtn: "查询",
    endorsedBadge: "已签署宣言",
    notEndorsedBadge: "尚未签署",
    kpiHeader: "爆炸性武器监测站 · 实时关键数据",
  },
  map: {
    heading: "全球立场分布",
    viewGlobe: "3D 地球仪",
    viewMap2D: "2D 地图",
    viewTable: "无障碍表格",
    play: "播放",
    pause: "暂停",
    reset: "重置",
    shareMap: "分享地图",
    downloadCsv: "下载 CSV",
    downloadSvg: "下载 SVG",
  },
  explainer: {
    heading: "当炸弹击中城市时会发生什么",
  },
  declaration: {
    heading: "关于保护平民免受人口稠密区爆炸性武器伤害的政治宣言",
    commitmentsHeading: "六项核心承诺领域",
    conferencesHeading: "国际会议与后续机制",
  },
  latest: {
    heading: "最新动态、声明与社交媒体",
  },
  publications: {
    heading: "出版物图书馆",
  },
  takeAction: {
    heading: "采取行动",
  },
  about: {
    heading: "关于 INEW 与成员组织",
  },
  portal: {
    gatewayBadge: "INEW 控制门户",
    viewPublicSite: "查看公开网站",
    signOut: "退出登录",
  },
});

export const DE_PACK: LocalePack = mergePack({
  meta: {
    code: "de",
    shortLabel: "DE",
    nativeName: "Deutsch",
    dir: "ltr",
    htmlLang: "de",
    siteTitle: "INEW",
    tagline: "Internationales Netzwerk zu Explosivwaffen",
  },
  nav: {
    skipToContent: "Zum Hauptinhalt springen",
    about: "Über INEW",
    resources: "Ressourcen",
    latest: "Aktuelles",
    search: "Suche",
    portalLogin: "Portal-Login",
    controlPortals: "Kontrollportale",
    openPortal: "Portal öffnen",
    joinInew: "INEW beitreten",
    takeAction: "Aktiv werden",
    languageLabel: "Sprache",
    backToWebsite: "Zur öffentlichen Website",
  },
  hero: {
    badge: "92 unterstützende Staaten · Globales Zivilgesellschaftsnetzwerk",
    headline: "Wenn Städte bombardiert werden, sind 90 % der Opfer Zivilpersonen.",
    subtitle:
      "Explosivwaffen mit großflächiger Wirkung zerstören Krankenhäuser, Wohnraum und Wassernetze—mit jahrelangen Folgeschäden.",
    ctaMap: "3D-Globus & Karte erkunden",
    ctaPortals: "Kontrollportale öffnen",
    lookupKicker: "Sofortige Ländersuche (193 UN-Staaten)",
    lookupTitle: "Status Ihres Landes prüfen",
    lookupBtn: "Prüfen",
    endorsedBadge: "Erklärung unterstützt",
    notEndorsedBadge: "Noch nicht beigetreten",
    kpiHeader: "Explosive Weapons Monitor · Live-Kennzahlen",
  },
  map: {
    heading: "Wo die Welt steht",
    viewGlobe: "3D-Globus",
    viewMap2D: "2D-Karte",
    viewTable: "Barrierefreie Tabelle",
    play: "Start",
    pause: "Pause",
    reset: "Zurücksetzen",
    shareMap: "Karte teilen",
    downloadCsv: "CSV herunterladen",
    downloadSvg: "SVG herunterladen",
  },
  explainer: {
    heading: "Was passiert, wenn eine Bombe eine Stadt trifft",
  },
  declaration: {
    heading: "Politische Erklärung zum Schutz von Zivilpersonen",
    commitmentsHeading: "Die sechs Handlungsfelder",
    conferencesHeading: "Konferenzen & Nachfolgeprozess",
  },
  latest: {
    heading: "Aktuelles, Stellungnahmen & Social Feed",
  },
  publications: {
    heading: "Publikationsbibliothek",
  },
  takeAction: {
    heading: "Aktiv werden",
  },
  about: {
    heading: "Über INEW & Mitgliedsorganisationen",
  },
  portal: {
    gatewayBadge: "INEW Kontrollportale",
    viewPublicSite: "Öffentliche Website",
    signOut: "Abmelden",
  },
});
