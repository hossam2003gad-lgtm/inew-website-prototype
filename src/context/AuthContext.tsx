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
  INITIAL_STAFF_ACCOUNTS,
  ROLE_CAPABILITIES,
  type DemoAccountPreset,
  type PortalCapability,
  type PortalRole,
  type PortalUser,
  type StaffAccount,
} from "../types/auth";

const AUTH_STORAGE_KEY = "inew_auth_user_v1";
const STAFF_RBAC_STORAGE_KEY = "inew_staff_rbac_v1";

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

interface StoredRbacState {
  staffAccounts: StaffAccount[];
  rolePermissions: Record<PortalRole, PortalCapability[]>;
}

interface AuthContextValue {
  user: PortalUser | null;
  isAuthenticated: boolean;
  demoPresets: DemoAccountPreset[];
  staffAccounts: StaffAccount[];
  rolePermissions: Record<PortalRole, PortalCapability[]>;
  loginWithCredentials: (email: string, password: string) => LoginResult;
  registerMemberRequest: (payload: RegisterMemberPayload) => LoginResult;
  switchRole: (role: PortalRole) => PortalUser;
  impersonateStaff: (staffId: string) => PortalUser | null;
  upsertStaffAccount: (staff: StaffAccount) => void;
  deleteStaffAccount: (staffId: string) => void;
  toggleStaffStatus: (staffId: string) => void;
  updateRolePermission: (
    role: PortalRole,
    cap: PortalCapability,
    enabled: boolean
  ) => void;
  resetRolePermissions: () => void;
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

function userFromStaff(staff: StaffAccount): PortalUser {
  return {
    id: staff.id,
    name: staff.name,
    email: staff.email,
    role: staff.role,
    organization: staff.organization,
    avatarInitials: staff.avatarInitials || makeInitials(staff.name),
    title: staff.title,
  };
}

function defaultRbacState(): StoredRbacState {
  return {
    staffAccounts: INITIAL_STAFF_ACCOUNTS,
    rolePermissions: {
      admin: [...ROLE_CAPABILITIES.admin],
      editor: [...ROLE_CAPABILITIES.editor],
      researcher: [...ROLE_CAPABILITIES.researcher],
      member: [...ROLE_CAPABILITIES.member],
    },
  };
}

function loadRbacState(): StoredRbacState {
  const defaults = defaultRbacState();
  if (typeof window === "undefined") return defaults;
  try {
    const raw = window.localStorage.getItem(STAFF_RBAC_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<StoredRbacState>;
    return {
      staffAccounts:
        Array.isArray(parsed.staffAccounts) && parsed.staffAccounts.length > 0
          ? parsed.staffAccounts
          : defaults.staffAccounts,
      rolePermissions: parsed.rolePermissions
        ? {
            admin: parsed.rolePermissions.admin ?? defaults.rolePermissions.admin,
            editor: parsed.rolePermissions.editor ?? defaults.rolePermissions.editor,
            researcher:
              parsed.rolePermissions.researcher ?? defaults.rolePermissions.researcher,
            member: parsed.rolePermissions.member ?? defaults.rolePermissions.member,
          }
        : defaults.rolePermissions,
    };
  } catch {
    return defaults;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [rbacState, setRbacState] = useState<StoredRbacState>(loadRbacState);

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

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STAFF_RBAC_STORAGE_KEY, JSON.stringify(rbacState));
    } catch {
      // Ignore quota errors
    }
  }, [rbacState]);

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

      const staffMatch = rbacState.staffAccounts.find(
        (s) => s.email.toLowerCase() === email
      );
      if (staffMatch && staffMatch.status === "suspended") {
        return {
          ok: false,
          error: `Account ${staffMatch.email} is currently suspended by an administrator.`,
        };
      }

      const preset = DEMO_ACCOUNT_PRESETS.find((p) => p.email.toLowerCase() === email);
      if (preset) {
        if (
          password !== preset.passwordHint &&
          password !== "demo" &&
          password !== "inew2026"
        ) {
          return {
            ok: false,
            error: `Invalid password for ${preset.email}. Hint: ${preset.passwordHint}`,
          };
        }
        const nextUser = staffMatch ? userFromStaff(staffMatch) : userFromPreset(preset);
        setUser(nextUser);
        return { ok: true, user: nextUser };
      }

      if (staffMatch) {
        const nextUser = userFromStaff(staffMatch);
        setUser(nextUser);
        return { ok: true, user: nextUser };
      }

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
    [rbacState.staffAccounts]
  );

  const registerMemberRequest = useCallback(
    (payload: RegisterMemberPayload): LoginResult => {
      const email = payload.email.trim().toLowerCase();
      if (!payload.name.trim() || !email.includes("@") || !payload.organization.trim()) {
        return { ok: false, error: "Please complete all required registration fields." };
      }
      if (payload.password.trim().length < 6) {
        return { ok: false, error: "Password must be at least 6 characters." };
      }
      const today = new Date().toISOString().slice(0, 10);
      const newStaff: StaffAccount = {
        id: `staff-${Date.now()}`,
        name: payload.name.trim(),
        email,
        role: "member",
        organization: `${payload.organization.trim()} (${payload.country.trim() || "Global"})`,
        title: "Member Org Contributor",
        status: "active",
        avatarInitials: makeInitials(payload.name),
        createdAt: today,
        lastActiveAt: today,
      };
      setRbacState((prev) => ({
        ...prev,
        staffAccounts: [newStaff, ...prev.staffAccounts],
      }));
      const newUser = userFromStaff(newStaff);
      setUser(newUser);
      return { ok: true, user: newUser };
    },
    []
  );

  const switchRole = useCallback((role: PortalRole): PortalUser => {
    const preset =
      DEMO_ACCOUNT_PRESETS.find((p) => p.role === role) ?? DEMO_ACCOUNT_PRESETS[3];
    const nextUser = userFromPreset(preset);
    setUser(nextUser);
    return nextUser;
  }, []);

  const impersonateStaff = useCallback(
    (staffId: string): PortalUser | null => {
      const target = rbacState.staffAccounts.find((s) => s.id === staffId);
      if (!target || target.status === "suspended") return null;
      const nextUser = userFromStaff(target);
      setUser(nextUser);
      return nextUser;
    },
    [rbacState.staffAccounts]
  );

  const upsertStaffAccount = useCallback((staff: StaffAccount) => {
    setRbacState((prev) => {
      const exists = prev.staffAccounts.some((s) => s.id === staff.id);
      const nextList = exists
        ? prev.staffAccounts.map((s) => (s.id === staff.id ? staff : s))
        : [staff, ...prev.staffAccounts];
      return { ...prev, staffAccounts: nextList };
    });
    setUser((cur) => {
      if (cur && cur.email.toLowerCase() === staff.email.toLowerCase()) {
        if (staff.status === "suspended") return null;
        return userFromStaff(staff);
      }
      return cur;
    });
  }, []);

  const deleteStaffAccount = useCallback((staffId: string) => {
    setRbacState((prev) => ({
      ...prev,
      staffAccounts: prev.staffAccounts.filter((s) => s.id !== staffId),
    }));
  }, []);

  const toggleStaffStatus = useCallback((staffId: string) => {
    setRbacState((prev) => ({
      ...prev,
      staffAccounts: prev.staffAccounts.map((s) =>
        s.id === staffId
          ? { ...s, status: s.status === "active" ? "suspended" : "active" }
          : s
      ),
    }));
  }, []);

  const updateRolePermission = useCallback(
    (role: PortalRole, cap: PortalCapability, enabled: boolean) => {
      setRbacState((prev) => {
        const current = new Set(prev.rolePermissions[role] ?? []);
        if (enabled) {
          current.add(cap);
        } else {
          // Keep Admin always able to manage staff & view portal so they never lock themselves out
          if (role === "admin" && (cap === "view_portal" || cap === "manage_staff")) {
            return prev;
          }
          current.delete(cap);
        }
        return {
          ...prev,
          rolePermissions: {
            ...prev.rolePermissions,
            [role]: Array.from(current),
          },
        };
      });
    },
    []
  );

  const resetRolePermissions = useCallback(() => {
    setRbacState((prev) => ({
      ...prev,
      rolePermissions: defaultRbacState().rolePermissions,
    }));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const can = useCallback(
    (capability: PortalCapability): boolean => {
      if (!user) return false;
      const matchedStaff = rbacState.staffAccounts.find(
        (s) => s.id === user.id || s.email.toLowerCase() === user.email.toLowerCase()
      );
      if (matchedStaff && matchedStaff.status === "suspended") {
        return false;
      }
      const roleCaps = new Set(rbacState.rolePermissions[user.role] ?? []);
      if (matchedStaff?.customCapabilities) {
        for (const c of matchedStaff.customCapabilities) roleCaps.add(c);
      }
      if (matchedStaff?.revokedCapabilities) {
        for (const c of matchedStaff.revokedCapabilities) roleCaps.delete(c);
      }
      return roleCaps.has(capability);
    },
    [user, rbacState]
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
      staffAccounts: rbacState.staffAccounts,
      rolePermissions: rbacState.rolePermissions,
      loginWithCredentials,
      registerMemberRequest,
      switchRole,
      impersonateStaff,
      upsertStaffAccount,
      deleteStaffAccount,
      toggleStaffStatus,
      updateRolePermission,
      resetRolePermissions,
      logout,
      can,
      hasRole,
    }),
    [
      user,
      rbacState,
      loginWithCredentials,
      registerMemberRequest,
      switchRole,
      impersonateStaff,
      upsertStaffAccount,
      deleteStaffAccount,
      toggleStaffStatus,
      updateRolePermission,
      resetRolePermissions,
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
