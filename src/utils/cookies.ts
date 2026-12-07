export type CookieConsentLevel = "all" | "essential" | null;

export interface ParsedCookieEntry {
  name: string;
  value: string;
}

export function setCookie(name: string, value: string, maxAgeDays = 180): void {
  if (typeof document === "undefined") return;
  const maxAge = Math.max(0, Math.round(maxAgeDays * 86400));
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(
    value
  )}; Max-Age=${maxAge}; Path=/; SameSite=Lax`;
}

export function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const target = `${encodeURIComponent(name)}=`;
  const parts = document.cookie.split(";").map((p) => p.trim());
  for (const part of parts) {
    if (part.startsWith(target)) {
      return decodeURIComponent(part.slice(target.length));
    }
  }
  return null;
}

export function deleteCookie(name: string): void {
  if (typeof document === "undefined") return;
  document.cookie = `${encodeURIComponent(name)}=; Max-Age=0; Path=/; SameSite=Lax`;
}

export function readAllSiteCookies(): ParsedCookieEntry[] {
  if (typeof document === "undefined" || !document.cookie) return [];
  return document.cookie
    .split(";")
    .map((p) => p.trim())
    .filter(Boolean)
    .map((pair) => {
      const idx = pair.indexOf("=");
      if (idx < 0) return { name: pair, value: "" };
      return {
        name: decodeURIComponent(pair.slice(0, idx)),
        value: decodeURIComponent(pair.slice(idx + 1)),
      };
    });
}
