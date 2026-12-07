import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { useToast } from "../../context/ToastContext";
import type { PortalRole } from "../../types/auth";
import { InewStarburstLogo, RoleBadge } from "./portalShared";

export default function PortalAuthPage() {
  const {
    user,
    demoPresets,
    loginWithCredentials,
    registerMemberRequest,
    switchRole,
  } = useAuth();
  const { locale, setLocale, localesMeta, pack } = useI18n();
  const { navigate } = useRouter();
  const { pushToast } = useToast();

  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [langOpen, setLangOpen] = useState(false);

  // Sign In state
  const [email, setEmail] = useState("admin@inew.org");
  const [password, setPassword] = useState("inew-admin-2026");
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Register state
  const [regName, setRegName] = useState("");
  const [regOrg, setRegOrg] = useState("");
  const [regCountry, setRegCountry] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regError, setRegError] = useState<string | null>(null);

  const currentLocaleMeta = localesMeta.find((l) => l.code === locale) ?? localesMeta[0];

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const res = loginWithCredentials(email, password);
    if (!res.ok || !res.user) {
      setFormError(res.error ?? pack.portal.invalidCreds);
      return;
    }
    pushToast({
      variant: "success",
      title: `Signed in as ${res.user.name}`,
      description: `${res.user.organization} (${res.user.role})`,
    });
    navigate("/portal");
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    const res = registerMemberRequest({
      name: regName,
      organization: regOrg,
      country: regCountry,
      email: regEmail,
      password: regPassword,
    });
    if (!res.ok || !res.user) {
      setRegError(res.error ?? "Please complete all required fields.");
      return;
    }
    pushToast({
      variant: "success",
      title: pack.portal.registerSuccess,
      description: `${res.user.name} · Member Org Contributor`,
    });
    navigate("/portal");
  };

  const handleQuickRole = (role: PortalRole) => {
    const next = switchRole(role);
    pushToast({
      variant: "success",
      title: `Entered workspace as ${next.name}`,
      description: `Active role: ${next.role}`,
    });
    navigate("/portal");
  };

  const fillDemoCredentials = (presetEmail: string, presetPass: string) => {
    setMode("signin");
    setEmail(presetEmail);
    setPassword(presetPass);
    setFormError(null);
  };

  return (
    <div className="relative min-h-[100dvh] bg-[#FAF8F4] text-[#1C2124] overflow-x-clip">
      {/* Subtle atmospheric orbs */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -top-24 start-1/4 h-96 w-96 rounded-full bg-[#FFD357]/18 blur-3xl" />
        <div className="absolute bottom-0 end-1/6 h-80 w-80 rounded-full bg-[#0369A1]/10 blur-3xl" />
      </div>

      {/* Top utility header */}
      <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#1C2124]/15 bg-white px-3.5 py-2 text-sm font-semibold text-[#1C2124] shadow-xs hover:bg-[#FFF6DC] transition-colors"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          <span>{pack.nav.backToWebsite}</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#1C2124]/15 bg-white px-3 py-1.5 text-xs font-bold text-[#1C2124]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0369A1]" aria-hidden="true" />
            {pack.portal.gatewayBadge}
          </span>

          {/* Compact Language Switcher */}
          <div className="relative">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={langOpen}
              aria-label={pack.nav.languageLabel}
              onClick={() => setLangOpen((v) => !v)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#1C2124]/15 bg-white px-3 py-2 text-sm font-semibold text-[#1C2124] hover:bg-[#FFF6DC]"
            >
              <Globe className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
              <span>{currentLocaleMeta.shortLabel}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${langOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
            {langOpen && (
              <ul
                role="listbox"
                aria-label={pack.nav.languageLabel}
                className="absolute end-0 top-full z-40 mt-2 w-48 rounded-2xl border border-[#1C2124]/15 bg-white p-1.5 shadow-xl"
              >
                {localesMeta.map((m) => {
                  const selected = m.code === locale;
                  return (
                    <li key={m.code} role="option" aria-selected={selected}>
                      <button
                        type="button"
                        onClick={() => {
                          setLocale(m.code);
                          setLangOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm ${
                          selected
                            ? "bg-[#FFF6DC] font-bold text-[#1C2124]"
                            : "text-[#2C3236] hover:bg-[#FAF8F4]"
                        }`}
                      >
                        <span>
                          <span className="me-2 text-xs font-bold text-[#4B5358]">
                            {m.shortLabel}
                          </span>
                          {m.nativeName}
                        </span>
                        {selected && <Check className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="relative z-10 mx-auto max-w-6xl px-4 pb-16 pt-2 sm:px-6">
        {user && (
          <div className="mx-auto mb-6 flex max-w-4xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#15803D]/30 bg-[#DCFCE7] px-4 py-3 text-sm text-[#14532D]">
            <div className="flex items-center gap-2.5">
              <UserCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>
                Active session: <strong>{user.name}</strong> ({user.organization})
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate("/portal")}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1C2124] px-4 py-1.5 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236]"
            >
              <span>Continue to Control Portal</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: SHAT-grade Centered Auth Card */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-[#1C2124]/12 bg-white shadow-lg">
              {/* Top 1.5px INEW brand gradient accent strip */}
              <div className="h-1.5 w-full bg-gradient-to-r rtl:bg-gradient-to-l from-[#1C2124] via-[#FFD357] to-[#0369A1]" />

              <div className="p-6 sm:p-7">
                <div className="flex items-center gap-3">
                  <InewStarburstLogo size={42} />
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider rtl:tracking-normal text-[#0369A1]">
                      INEW Control Portals
                    </div>
                    <h1 className="font-editorial text-2xl font-bold text-[#1C2124] leading-tight">
                      {pack.portal.loginTitle}
                    </h1>
                  </div>
                </div>
                <p className="mt-2.5 text-sm text-[#4B5358] leading-relaxed">
                  {pack.portal.loginSubtitle}
                </p>

                {/* Segmented Tab Switcher */}
                <div
                  role="tablist"
                  aria-label="Authentication mode"
                  className="mt-5 grid grid-cols-2 gap-1.5 rounded-2xl bg-[#FAF8F4] p-1 border border-[#1C2124]/10"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === "signin"}
                    onClick={() => setMode("signin")}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold transition-colors ${
                      mode === "signin"
                        ? "bg-[#1C2124] text-[#FFD357] shadow-xs"
                        : "text-[#4B5358] hover:text-[#1C2124]"
                    }`}
                  >
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                    <span>{pack.portal.signInTab}</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === "register"}
                    onClick={() => setMode("register")}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold transition-colors ${
                      mode === "register"
                        ? "bg-[#1C2124] text-[#FFD357] shadow-xs"
                        : "text-[#4B5358] hover:text-[#1C2124]"
                    }`}
                  >
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    <span>{pack.portal.registerTab}</span>
                  </button>
                </div>

                {mode === "signin" ? (
                  <form onSubmit={handleSignIn} className="mt-5 space-y-4">
                    {formError && (
                      <div
                        role="alert"
                        className="rounded-xl border border-[#B91C1C]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C]"
                      >
                        {formError}
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="portal-email"
                        className="mb-1.5 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]"
                      >
                        {pack.portal.emailLabel}
                      </label>
                      <input
                        id="portal-email"
                        type="email"
                        required
                        dir="ltr"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@inew.org"
                        className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 bg-white px-3.5 py-2 text-base md:text-sm text-[#1C2124]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="portal-password"
                        className="mb-1.5 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]"
                      >
                        {pack.portal.passwordLabel}
                      </label>
                      <div className="relative flex items-center">
                        <input
                          id="portal-password"
                          type={showPassword ? "text" : "password"}
                          required
                          dir="ltr"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 bg-white py-2 ps-3.5 pe-12 text-base md:text-sm text-[#1C2124]"
                        />
                        <button
                          type="button"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          aria-pressed={showPassword}
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute end-1 inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#4B5358] hover:bg-[#FAF8F4] hover:text-[#1C2124]"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                      <p className="mt-1.5 text-xs text-[#4B5358]">
                        Unknown emails authenticate with least-privilege{" "}
                        <span className="font-semibold text-[#1C2124]">Member Contributor</span>{" "}
                        permissions. Demo passwords shown on role cards.
                      </p>
                    </div>

                    <button
                      type="submit"
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1C2124] px-5 py-2.5 text-sm font-bold text-[#FFD357] hover:bg-[#2C3236] transition-colors"
                    >
                      <span>{pack.portal.signInBtn}</span>
                      <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
                    {regError && (
                      <div
                        role="alert"
                        className="rounded-xl border border-[#B91C1C]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C]"
                      >
                        {regError}
                      </div>
                    )}
                    <div className="rounded-xl border border-[#FFD357] bg-[#FFF6DC] px-3.5 py-2.5 text-xs text-[#1C2124]">
                      Member organisation requests enter the portal with <strong>Member Org Contributor</strong> permissions (can draft news, events &amp; case studies for Editorial review).
                    </div>
                    <div>
                      <label
                        htmlFor="reg-name"
                        className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]"
                      >
                        {pack.portal.registerNameLabel}
                      </label>
                      <input
                        id="reg-name"
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="e.g. Amina Al-Mansour"
                        className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-base md:text-sm"
                      />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="reg-org"
                          className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]"
                        >
                          {pack.portal.registerOrgLabel}
                        </label>
                        <input
                          id="reg-org"
                          type="text"
                          required
                          value={regOrg}
                          onChange={(e) => setRegOrg(e.target.value)}
                          placeholder="e.g. PAX / Humanity & Inclusion"
                          className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-base md:text-sm"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="reg-country"
                          className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]"
                        >
                          {pack.portal.registerCountryLabel}
                        </label>
                        <input
                          id="reg-country"
                          type="text"
                          required
                          value={regCountry}
                          onChange={(e) => setRegCountry(e.target.value)}
                          placeholder="e.g. Netherlands"
                          className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-base md:text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label
                        htmlFor="reg-email"
                        className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]"
                      >
                        {pack.portal.emailLabel}
                      </label>
                      <input
                        id="reg-email"
                        type="email"
                        required
                        dir="ltr"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="focal.point@organisation.org"
                        className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-base md:text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="reg-pass"
                        className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]"
                      >
                        {pack.portal.passwordLabel} (min 6 chars)
                      </label>
                      <input
                        id="reg-pass"
                        type="password"
                        required
                        minLength={6}
                        dir="ltr"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-base md:text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1C2124] px-5 py-2.5 text-sm font-bold text-[#FFD357] hover:bg-[#2C3236]"
                    >
                      <span>{pack.portal.registerSubmitBtn}</span>
                      <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* Right: Interactive "Quick Role Access" 4-Role Card Grid */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-3xl border border-[#1C2124]/12 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider rtl:tracking-normal text-[#0369A1]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{pack.portal.quickRoleTitle}</span>
                  </div>
                  <h2 className="mt-1 font-editorial text-xl font-bold text-[#1C2124]">
                    Role-Based Control Portals (RBAC Enforced)
                  </h2>
                </div>
              </div>
              <p className="mt-1.5 text-sm text-[#4B5358]">
                {pack.portal.quickRoleSubtitle}
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {demoPresets.map((preset) => (
                  <div
                    key={preset.role}
                    className="flex flex-col justify-between rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-4 transition-colors hover:border-[#1C2124]/35 hover:bg-[#FFFDF7]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <RoleBadge role={preset.role} />
                        <span className="text-[11px] font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                          {preset.shortTitle}
                        </span>
                      </div>
                      <h3 className="mt-3 font-editorial text-lg font-bold text-[#1C2124]">
                        {preset.label}
                      </h3>
                      <p className="mt-1 text-xs text-[#4B5358] leading-relaxed">
                        {preset.description}
                      </p>

                      {/* Demo Credential Hints */}
                      <div className="mt-3 rounded-xl border border-[#1C2124]/10 bg-white px-3 py-2 text-[11px] text-[#2C3236]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#4B5358]">Email:</span>
                          <bdi dir="ltr" className="font-mono font-semibold text-[#1C2124]">
                            {preset.email}
                          </bdi>
                        </div>
                        <div className="mt-0.5 flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#4B5358]">Password:</span>
                          <bdi dir="ltr" className="font-mono font-semibold text-[#0369A1]">
                            {preset.passwordHint}
                          </bdi>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleQuickRole(preset.role)}
                        className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1C2124] px-3.5 py-2 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236] transition-colors"
                      >
                        <span>{pack.portal.enterAsRole}</span>
                        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => fillDemoCredentials(preset.email, preset.passwordHint)}
                        className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[#1C2124]/15 bg-white px-3 py-2 text-xs font-semibold text-[#1C2124] hover:bg-[#FFF6DC]"
                        title="Fill sign-in form with these credentials"
                      >
                        Fill form
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
