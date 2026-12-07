import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type RoutePattern =
  | "/"
  | "/map"
  | "/issue"
  | "/declaration"
  | "/declaration/:area"
  | "/conferences"
  | "/monitor"
  | "/latest"
  | "/publications"
  | "/publications/:id"
  | "/take-action"
  | "/take-action/:section"
  | "/about"
  | "/resources"
  | "/privacy"
  | "/accessibility"
  | "/jobs"
  | "/contact"
  | "/p/:slug"
  | "/portal"
  | "/portal/login"
  | "/portal/:section";

export interface RouteMatch {
  pattern: RoutePattern;
  params: Record<string, string>;
}

export interface NavigateOptions {
  replace?: boolean;
  preserveScroll?: boolean;
}

interface RouterContextValue {
  pathname: string;
  search: string;
  hash: string;
  query: URLSearchParams;
  route: RouteMatch;
  params: Record<string, string>;
  navigate: (to: string, options?: NavigateOptions) => void;
  setQueryParams: (updates: Record<string, string | null>, replace?: boolean) => void;
  isActive: (path: string, exact?: boolean) => boolean;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function normalizePathname(raw: string): string {
  const clean = raw.split("?")[0].split("#")[0].replace(/\/+$/, "");
  return clean === "" ? "/" : clean;
}

export function matchRoute(pathname: string): RouteMatch {
  const path = normalizePathname(pathname);

  if (path === "/") return { pattern: "/", params: {} };
  if (path === "/map") return { pattern: "/map", params: {} };
  if (path === "/issue") return { pattern: "/issue", params: {} };
  if (path === "/declaration") return { pattern: "/declaration", params: {} };
  if (path.startsWith("/declaration/")) {
    return {
      pattern: "/declaration/:area",
      params: { area: decodeURIComponent(path.slice("/declaration/".length)) },
    };
  }
  if (path === "/conferences") return { pattern: "/conferences", params: {} };
  if (path === "/monitor") return { pattern: "/monitor", params: {} };
  if (path === "/latest") return { pattern: "/latest", params: {} };
  if (path === "/publications") return { pattern: "/publications", params: {} };
  if (path.startsWith("/publications/")) {
    return {
      pattern: "/publications/:id",
      params: { id: decodeURIComponent(path.slice("/publications/".length)) },
    };
  }
  if (path === "/take-action") return { pattern: "/take-action", params: {} };
  if (path.startsWith("/take-action/")) {
    return {
      pattern: "/take-action/:section",
      params: { section: decodeURIComponent(path.slice("/take-action/".length)) },
    };
  }
  if (path === "/about") return { pattern: "/about", params: {} };
  if (path === "/resources") return { pattern: "/resources", params: {} };
  if (path === "/privacy") return { pattern: "/privacy", params: {} };
  if (path === "/accessibility") return { pattern: "/accessibility", params: {} };
  if (path === "/jobs") return { pattern: "/jobs", params: {} };
  if (path === "/contact") return { pattern: "/contact", params: {} };
  if (path.startsWith("/p/")) {
    return {
      pattern: "/p/:slug",
      params: { slug: decodeURIComponent(path.slice("/p/".length)) },
    };
  }
  if (path === "/portal") return { pattern: "/portal", params: {} };
  if (path === "/portal/login") return { pattern: "/portal/login", params: {} };
  if (path.startsWith("/portal/")) {
    return {
      pattern: "/portal/:section",
      params: { section: decodeURIComponent(path.slice("/portal/".length)) },
    };
  }

  return { pattern: "/", params: {} };
}

function getLocationSnapshot() {
  if (typeof window === "undefined") {
    return { pathname: "/", search: "", hash: "" };
  }
  return {
    pathname: normalizePathname(window.location.pathname),
    search: window.location.search,
    hash: window.location.hash,
  };
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [loc, setLoc] = useState(getLocationSnapshot);

  useEffect(() => {
    const onPopState = () => {
      setLoc(getLocationSnapshot());
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((to: string, options?: NavigateOptions) => {
    if (typeof window === "undefined") return;

    if (to.startsWith("http://") || to.startsWith("https://") || to.startsWith("mailto:")) {
      window.open(to, "_blank", "noopener,noreferrer");
      return;
    }

    const url = new URL(to, window.location.origin);
    const nextPath = normalizePathname(url.pathname);
    const nextSearch = url.search;
    const nextHash = url.hash;
    const targetHref = `${nextPath}${nextSearch}${nextHash}`;

    if (options?.replace) {
      window.history.replaceState(null, "", targetHref);
    } else {
      window.history.pushState(null, "", targetHref);
    }

    setLoc({ pathname: nextPath, search: nextSearch, hash: nextHash });

    if (!options?.preserveScroll) {
      if (nextHash) {
        window.requestAnimationFrame(() => {
          const targetEl = document.getElementById(nextHash.slice(1));
          if (targetEl) {
            targetEl.scrollIntoView({ behavior: "smooth" });
          } else {
            window.scrollTo({ top: 0, behavior: "auto" });
          }
        });
      } else {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    }
  }, []);

  const setQueryParams = useCallback(
    (updates: Record<string, string | null>, replace = true) => {
      if (typeof window === "undefined") return;
      const params = new URLSearchParams(window.location.search);
      for (const [k, v] of Object.entries(updates)) {
        if (v === null || v === "") {
          params.delete(k);
        } else {
          params.set(k, v);
        }
      }
      const nextSearch = params.toString() ? `?${params.toString()}` : "";
      const nextHref = `${loc.pathname}${nextSearch}${loc.hash}`;
      if (replace) {
        window.history.replaceState(null, "", nextHref);
      } else {
        window.history.pushState(null, "", nextHref);
      }
      setLoc((prev) => ({ ...prev, search: nextSearch }));
    },
    [loc.pathname, loc.hash]
  );

  const route = useMemo(() => matchRoute(loc.pathname), [loc.pathname]);
  const query = useMemo(() => new URLSearchParams(loc.search), [loc.search]);

  const isActive = useCallback(
    (path: string, exact = false) => {
      const target = normalizePathname(path);
      if (exact || target === "/") return loc.pathname === target;
      return loc.pathname === target || loc.pathname.startsWith(`${target}/`);
    },
    [loc.pathname]
  );

  const value = useMemo<RouterContextValue>(
    () => ({
      pathname: loc.pathname,
      search: loc.search,
      hash: loc.hash,
      query,
      route,
      params: route.params,
      navigate,
      setQueryParams,
      isActive,
    }),
    [loc, query, route, navigate, setQueryParams, isActive]
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error("useRouter must be used within a RouterProvider");
  }
  return ctx;
}
