import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEMO_ACCOUNT_PRESETS,
  ROLE_CAPABILITIES,
  type DemoAccountPreset,
  type PortalCapability,
  type PortalRole,
  type PortalUser,
} from "../types/auth";

const AUTH_STORAGE_KEY = "inew_auth_user_v1";

interface LoginResult {
  ok: boolean;
  error?: string;
  user?: PortalUser;
}

interface RegisterMemberPayload {
  name: string;
  email: string;
  organization: string;
  country: string;
  password: string;
}

interface AuthContextValue {
  user: PortalUser | null;
  isAuthenticated: boolean;
  demoPresets: DemoAccountPreset[];
  loginWithCredentials: (email: string, password: string) => LoginResult;
  registerMemberRequest: (payload: RegisterMemberPayload) => LoginResult;
  switchRole: (role: PortalRole) => PortalUser;
  logout: () => void;
  can: (capability: PortalCapability) => boolean;
  hasRole: (...roles: PortalRole[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function makeInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "IN";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function userFromPreset(preset: DemoAccountPreset): PortalUser {
  return {
    id: `demo-${preset.role}`,
    name: preset.name,
    email: preset.email,
    role: preset.role,
    organization: preset.organization,
    avatarInitials: makeInitials(preset.name),
    title: preset.shortTitle,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PortalUser | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as PortalUser;
      if (parsed && parsed.role && ROLE_CAPABILITIES[parsed.role]) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (user) {
        window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [user]);

  const loginWithCredentials = useCallback(
    (rawEmail: string, rawPassword: string): LoginResult => {
      const email = rawEmail.trim().toLowerCase();
      const password = rawPassword.trim();

      if (!email || !email.includes("@")) {
        return { ok: false, error: "Please enter a valid email address." };
      }
      if (password.length < 4) {
        return { ok: false, error: "Password must be at least 4 characters." };
      }

      const preset = DEMO_ACCOUNT_PRESETS.find((p) => p.email.toLowerCase() === email);
      if (preset) {
        // Accept preset passwordHint or explicit demo passphrase
        if (password !== preset.passwordHint && password !== "demo" && password !== "inew2026") {
          return {
            ok: false,
            error: `Invalid password for ${preset.email}. Hint: ${preset.passwordHint}`,
          };
        }
        const nextUser = userFromPreset(preset);
        setUser(nextUser);
        return { ok: true, user: nextUser };
      }

      // Unrecognized emails are mapped safely to Member Org Contributor (least privilege), NEVER Admin
      const inferredName = email.split("@")[0].replace(/[._-]+/g, " ");
      const capitalized = inferredName
        .split(" ")
        .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
        .join(" ");

      const memberUser: PortalUser = {
        id: `user-${Date.now()}`,
        name: capitalized || "Member Contributor",
        email,
        role: "member",
        organization: "INEW Member Partner",
        avatarInitials: makeInitials(capitalized || "MC"),
        title: "Member Org Contributor",
      };
      setUser(memberUser);
      return { ok: true, user: memberUser };
    },
    []
  );

  const registerMemberRequest = useCallback((payload: RegisterMemberPayload): LoginResult => {
    const email = payload.email.trim().toLowerCase();
    if (!payload.name.trim() || !email.includes("@") || !payload.organization.trim()) {
      return { ok: false, error: "Please complete all required registration fields." };
    }
    if (payload.password.trim().length < 6) {
      return { ok: false, error: "Password must be at least 6 characters." };
    }
    const newUser: PortalUser = {
      id: `member-${Date.now()}`,
      name: payload.name.trim(),
      email,
      role: "member",
      organization: `${payload.organization.trim()} (${payload.country.trim() || "Global"})`,
      avatarInitials: makeInitials(payload.name),
      title: "Member Org Contributor",
    };
    setUser(newUser);
    return { ok: true, user: newUser };
  }, []);

  const switchRole = useCallback((role: PortalRole): PortalUser => {
    const preset =
      DEMO_ACCOUNT_PRESETS.find((p) => p.role === role) ?? DEMO_ACCOUNT_PRESETS[3];
    const nextUser = userFromPreset(preset);
    setUser(nextUser);
    return nextUser;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const can = useCallback(
    (capability: PortalCapability): boolean => {
      if (!user) return false;
      const caps = ROLE_CAPABILITIES[user.role] ?? [];
      return caps.includes(capability);
    },
    [user]
  );

  const hasRole = useCallback(
    (...roles: PortalRole[]): boolean => {
      if (!user) return false;
      return roles.includes(user.role);
    },
    [user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      demoPresets: DEMO_ACCOUNT_PRESETS,
      loginWithCredentials,
      registerMemberRequest,
      switchRole,
      logout,
      can,
      hasRole,
    }),
    [
      user,
      loginWithCredentials,
      registerMemberRequest,
      switchRole,
      logout,
      can,
      hasRole,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
