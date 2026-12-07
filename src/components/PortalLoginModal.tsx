import { useState } from "react";
import { KeyRound, ShieldCheck, UserCheck, UserPlus, X } from "lucide-react";

export type PortalRole = "admin" | "researcher" | "campaigns" | "member";

export interface PortalUser {
  id: string;
  name: string;
  email: string;
  organisation: string;
  role: PortalRole;
  roleLabel: string;
}

export const DEMO_USERS: PortalUser[] = [
  {
    id: "u-admin",
    name: "Júlia Codina Sariols (Demo)",
    email: "julia@inew.org",
    organisation: "INEW Global Secretariat / Article 36",
    role: "admin",
    roleLabel: "Global Lead · Admin Portal",
  },
  {
    id: "u-researcher",
    name: "EWM Data Analyst (Demo)",
    email: "monitor@explosiveweaponsmonitor.org",
    organisation: "Explosive Weapons Monitor",
    role: "researcher",
    roleLabel: "Monitor Researcher · Data Portal",
  },
  {
    id: "u-campaigns",
    name: "Advocacy Coordinator (Demo)",
    email: "comms@inew.org",
    organisation: "INEW Communications",
    role: "campaigns",
    roleLabel: "Comms & Campaigns · Advocacy Portal",
  },
  {
    id: "u-member",
    name: "Partner Focal Point (Demo)",
    email: "partner@member-ngo.org",
    organisation: "Member NGO Partner",
    role: "member",
    roleLabel: "Member NGO · Partner Portal",
  },
];

interface PortalLoginModalProps {
  open: boolean;
  onClose: () => void;
  onLoginSuccess: (user: PortalUser) => void;
}

export function PortalLoginModal({ open, onClose, onLoginSuccess }: PortalLoginModalProps) {
  const [mode, setMode] = useState<"signin" | "register">("signin");

  // Sign-in form
  const [email, setEmail] = useState("julia@inew.org");
  const [password, setPassword] = useState("INEW-Demo-2026");

  // Demo Registration form
  const [regName, setRegName] = useState("");
  const [regOrg, setRegOrg] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regRole, setRegRole] = useState<PortalRole>("member");

  if (!open) return null;

  const roleLabels: Record<PortalRole, string> = {
    admin: "Global Lead · Admin Portal",
    researcher: "Monitor Researcher · Data Portal",
    campaigns: "Comms & Campaigns · Advocacy Portal",
    member: "Member NGO · Partner Portal",
  };

  const handleManualSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = DEMO_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (matched) {
      onLoginSuccess(matched);
      return;
    }
    onLoginSuccess({
      id: `u-${Date.now()}`,
      name: email.split("@")[0] || "Demo Evaluator",
      email: email.trim(),
      organisation: "INEW Evaluation Committee",
      role: "admin",
      roleLabel: roleLabels.admin,
    });
  };

  const handleRegisterDemo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim()) return;
    onLoginSuccess({
      id: `u-reg-${Date.now()}`,
      name: regName.trim(),
      email: regEmail.trim(),
      organisation: regOrg.trim() || "Partner Civil Society Organisation",
      role: regRole,
      roleLabel: roleLabels[regRole],
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="portal-login-title"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-[#1C2124]/15 overflow-hidden max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="p-5 bg-[#1C2124] text-white flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#FFD357] text-[#1C2124] text-[10px] font-extrabold uppercase tracking-wider mb-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Argon2 + Role-Based RBAC + Demo Access
            </div>
            <h2 id="portal-login-title" className="font-editorial text-2xl font-semibold">
              INEW Portal Access &amp; Demo Registration
            </h2>
            <p className="text-xs text-[#C6C8C9] mt-0.5">
              Try any of the 4 SHAT-style control portals instantly with one click, or register a custom demo account.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close portal login"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-6 pt-4 border-b border-[#1C2124]/10 flex gap-2 bg-[#FAF8F4]">
          <button
            type="button"
            onClick={() => setMode("signin")}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-t-xl text-xs font-bold border-b-2 transition-colors ${
              mode === "signin"
                ? "border-[#1C2124] bg-white text-[#1C2124]"
                : "border-transparent text-[#4B5358] hover:text-[#1C2124]"
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            Sign In &amp; 1-Click Demo Roles
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-t-xl text-xs font-bold border-b-2 transition-colors ${
              mode === "register"
                ? "border-[#1C2124] bg-white text-[#1C2124]"
                : "border-transparent text-[#4B5358] hover:text-[#1C2124]"
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            Register Demo Account
          </button>
        </div>

        <div className="p-6">
          {mode === "signin" ? (
            <div className="space-y-6">
              {/* 1-Click Demo Role Cards */}
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#0369A1] mb-2.5">
                  Instant 1-Click Demo Sign-In (4 Role-Based Portals)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {DEMO_USERS.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => onLoginSuccess(u)}
                      className="text-left rounded-xl border border-[#1C2124]/15 bg-[#FAF8F4] hover:bg-[#FFF6DC] hover:border-[#1C2124] p-3.5 transition-all card-3d"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#0369A1]">{u.roleLabel}</span>
                        <UserCheck className="w-4 h-4 text-[#1C2124] shrink-0" />
                      </div>
                      <div className="font-bold text-sm text-[#1C2124] mt-1">{u.name}</div>
                      <div className="text-[11px] text-[#4B5358]">{u.email}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Standard Email / Password Form */}
              <form onSubmit={handleManualSignIn} className="pt-4 border-t border-[#1C2124]/10 space-y-3">
                <div className="text-xs font-bold text-[#1C2124]">Or sign in with credentials:</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="login-email" className="block text-[11px] font-bold text-[#4B5358] mb-1">
                      Work Email
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="login-pass" className="block text-[11px] font-bold text-[#4B5358] mb-1">
                      Password (Demo)
                    </label>
                    <input
                      id="login-pass"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#1C2124] text-[#FFD357] font-bold text-xs hover:bg-[#2C3236]"
                >
                  Sign In to Control Portals
                </button>
              </form>
            </div>
          ) : (
            <form onSubmit={handleRegisterDemo} className="space-y-4">
              <div className="p-3 rounded-xl bg-[#FFF6DC] border border-[#FFD357] text-xs text-[#1C2124]">
                Create a live demo account in 5 seconds to test how INEW staff, Monitor researchers, and member NGOs authenticate and collaborate.
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-bold text-[#1C2124] mb-1">
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Sarah Lindqvist"
                    className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="reg-org" className="block text-xs font-bold text-[#1C2124] mb-1">
                    Organisation
                  </label>
                  <input
                    id="reg-org"
                    type="text"
                    value={regOrg}
                    onChange={(e) => setRegOrg(e.target.value)}
                    placeholder="e.g. Article 36 / PAX"
                    className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-email" className="block text-xs font-bold text-[#1C2124] mb-1">
                    Email Address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="name@organisation.org"
                    className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="reg-role" className="block text-xs font-bold text-[#1C2124] mb-1">
                    Assign Portal Role
                  </label>
                  <select
                    id="reg-role"
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value as PortalRole)}
                    className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-sm bg-white"
                  >
                    <option value="admin">Global Lead (Admin Portal)</option>
                    <option value="researcher">Monitor Researcher (Data Portal)</option>
                    <option value="campaigns">Comms &amp; Campaigns Portal</option>
                    <option value="member">Member NGO Partner Portal</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#1C2124] text-[#FFD357] font-bold text-sm hover:bg-[#2C3236]"
              >
                Create Demo Account &amp; Enter Portal
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
