import { lazy, Suspense } from "react";
import type { PortalSectionId } from "./components/layout/PortalLayout";
import { AnalyticsProvider } from "./context/AnalyticsContext";
import { AuthProvider } from "./context/AuthContext";
import { CmsProvider } from "./context/CmsContext";
import { I18nProvider } from "./context/I18nContext";
import { RouterProvider, useRouter } from "./context/RouterContext";
import { ToastProvider } from "./context/ToastContext";

// Lazy-loaded Layouts
const PublicLayout = lazy(() =>
  import("./components/layout/PublicLayout").then((m) => ({
    default: m.PublicLayout,
  }))
);
const PortalLayout = lazy(() =>
  import("./components/layout/PortalLayout").then((m) => ({
    default: m.PortalLayout,
  }))
);

// Lazy-loaded Public Pages
const HomePage = lazy(() =>
  import("./pages/public/HomePage").then((m) => ({ default: m.HomePage }))
);
const IssuePage = lazy(() =>
  import("./pages/public/IssuePage").then((m) => ({ default: m.IssuePage }))
);
const MapPage = lazy(() =>
  import("./pages/public/MapPage").then((m) => ({ default: m.MapPage }))
);
const DeclarationPage = lazy(() =>
  import("./pages/public/DeclarationPage").then((m) => ({
    default: m.DeclarationPage,
  }))
);
const MonitorPage = lazy(() =>
  import("./pages/public/MonitorPage").then((m) => ({ default: m.MonitorPage }))
);
const LatestPage = lazy(() =>
  import("./pages/public/LatestPage").then((m) => ({ default: m.LatestPage }))
);
const PublicationsPage = lazy(() =>
  import("./pages/public/PublicationsPage").then((m) => ({
    default: m.PublicationsPage,
  }))
);
const TakeActionPage = lazy(() =>
  import("./pages/public/TakeActionPage").then((m) => ({
    default: m.TakeActionPage,
  }))
);
const AboutPage = lazy(() =>
  import("./pages/public/AboutPage").then((m) => ({ default: m.AboutPage }))
);
const ResourcesPage = lazy(() =>
  import("./pages/public/ResourcesPage").then((m) => ({
    default: m.ResourcesPage,
  }))
);
const LegalPages = lazy(() =>
  import("./pages/public/LegalPages").then((m) => ({ default: m.LegalPages }))
);
const CustomPageView = lazy(() =>
  import("./pages/public/CustomPageView").then((m) => ({
    default: m.CustomPageView,
  }))
);

// Lazy-loaded Portal Pages
const PortalAuthPage = lazy(() => import("./pages/portal/PortalAuthPage"));
const PortalOverviewPage = lazy(() => import("./pages/portal/PortalOverviewPage"));
const FullSiteControlPage = lazy(
  () => import("./pages/portal/FullSiteControlPage")
);
const MenuNavControllerPage = lazy(
  () => import("./pages/portal/MenuNavControllerPage")
);
const SiteSectionsPage = lazy(() => import("./pages/portal/SiteSectionsPage"));
const PublishingStudioPage = lazy(
  () => import("./pages/portal/PublishingStudioPage")
);
const EndorsementsMonitorPage = lazy(
  () => import("./pages/portal/EndorsementsMonitorPage")
);
const MembersGlossaryPage = lazy(() => import("./pages/portal/MembersGlossaryPage"));
const AuditPortabilityPage = lazy(() => import("./pages/portal/AuditPortabilityPage"));
const StaffPermissionsPage = lazy(() => import("./pages/portal/StaffPermissionsPage"));
const VisitorAnalyticsPage = lazy(() => import("./pages/portal/VisitorAnalyticsPage"));

function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[50dvh] items-center justify-center bg-[#FAF8F4] px-4 py-12"
    >
      <div className="flex items-center gap-3 rounded-2xl border border-[#1C2124]/12 bg-white px-5 py-3 shadow-xs">
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-[#1C2124] border-t-[#FFD357]"
          aria-hidden="true"
        />
        <span className="text-sm font-semibold text-[#1C2124]">Loading INEW...</span>
      </div>
    </div>
  );
}

function resolvePortalSection(rawSection?: string): PortalSectionId {
  switch (rawSection) {
    case "site-control":
    case "menus":
    case "sections":
    case "studio":
    case "endorsements":
    case "members":
    case "staff":
    case "analytics":
    case "audit":
      return rawSection;
    default:
      return "overview";
  }
}

function AppRoutes() {
  const { route, params } = useRouter();

  if (route.pattern === "/portal/login") {
    return (
      <Suspense fallback={<PageLoader />}>
        <PortalAuthPage />
      </Suspense>
    );
  }

  if (route.pattern === "/portal" || route.pattern === "/portal/:section") {
    const activeSection = resolvePortalSection(
      route.pattern === "/portal/:section" ? params.section : undefined
    );

    const renderPortalPage = () => {
      switch (activeSection) {
        case "site-control":
          return <FullSiteControlPage />;
        case "menus":
          return <MenuNavControllerPage />;
        case "sections":
          return <SiteSectionsPage />;
        case "studio":
          return <PublishingStudioPage />;
        case "endorsements":
          return <EndorsementsMonitorPage />;
        case "members":
          return <MembersGlossaryPage />;
        case "staff":
          return <StaffPermissionsPage />;
        case "analytics":
          return <VisitorAnalyticsPage />;
        case "audit":
          return <AuditPortabilityPage />;
        case "overview":
        default:
          return <PortalOverviewPage />;
      }
    };

    return (
      <Suspense fallback={<PageLoader />}>
        <PortalLayout activeSection={activeSection}>
          <Suspense fallback={<PageLoader />}>{renderPortalPage()}</Suspense>
        </PortalLayout>
      </Suspense>
    );
  }

  const renderPublicPage = () => {
    switch (route.pattern) {
      case "/map":
        return <MapPage />;
      case "/issue":
        return <IssuePage />;
      case "/declaration":
      case "/declaration/:area":
      case "/conferences":
        return <DeclarationPage />;
      case "/monitor":
        return <MonitorPage />;
      case "/latest":
        return <LatestPage />;
      case "/publications":
      case "/publications/:id":
        return <PublicationsPage />;
      case "/take-action":
      case "/take-action/:section":
        return <TakeActionPage />;
      case "/about":
        return <AboutPage />;
      case "/resources":
        return <ResourcesPage />;
      case "/privacy":
        return <LegalPages kind="privacy" />;
      case "/accessibility":
        return <LegalPages kind="accessibility" />;
      case "/jobs":
        return <LegalPages kind="jobs" />;
      case "/contact":
        return <LegalPages kind="contact" />;
      case "/p/:slug":
        return <CustomPageView />;
      case "/":
      default:
        return <HomePage />;
    }
  };

  return (
    <Suspense fallback={<PageLoader />}>
      <PublicLayout>
        <Suspense fallback={<PageLoader />}>{renderPublicPage()}</Suspense>
      </PublicLayout>
    </Suspense>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <I18nProvider>
        <AnalyticsProvider>
          <AuthProvider>
            <ToastProvider>
              <CmsProvider>
                <AppRoutes />
              </CmsProvider>
            </ToastProvider>
          </AuthProvider>
        </AnalyticsProvider>
      </I18nProvider>
    </RouterProvider>
  );
}
