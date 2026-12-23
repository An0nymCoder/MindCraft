import type { MindCraftState } from "@/types/mindcraft";

export type UserRole = "admin" | "user";
export type UserStatus = "active" | "suspended";

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
}

export interface SessionUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
}

export interface UserWithStats {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  stats: {
    tasksTotal: number;
    tasksCompleted: number;
    projectsTotal: number;
    goalsTotal: number;
    habitsTotal: number;
    coursesTotal: number;
    journalTotal: number;
    eventsTotal: number;
  };
}

const USERS_KEY = "mindcraft_users_v1";
const SESSION_KEY = "mindcraft_session_v1";

export function getUserStorageKey(userId: string) {
  return `mindcraft_life_os_data_${userId}`;
}

export async function hashPassword(password: string): Promise<string> {
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode("mc_salt_v1:" + password);
    const buf = await window.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  let h = 2166136261;
  const str = "mc_salt_v1:" + password;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

function loadUsers(): AuthUser[] {
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<AuthUser>[];
    // Backfill role & status for accounts created before admin module
    return parsed.map((u, idx) => ({
      id: u.id || `usr-${idx}`,
      firstName: u.firstName || "",
      lastName: u.lastName || "",
      email: u.email || "",
      passwordHash: u.passwordHash || "",
      role: u.role || (idx === 0 ? "admin" : "user"),
      status: u.status || "active",
      createdAt: u.createdAt || new Date().toISOString(),
    }));
  } catch {
    return [];
  }
}

function saveUsers(users: AuthUser[]) {
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getSavedSession(): SessionUser | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as Partial<SessionUser>;
    if (!session.id) return null;
    // Sync role/status against stored users
    const users = loadUsers();
    const match = users.find((u) => u.id === session.id);
    if (match && match.status === "suspended") {
      window.localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return {
      id: session.id,
      firstName: match?.firstName ?? session.firstName ?? "",
      lastName: match?.lastName ?? session.lastName ?? "",
      email: match?.email ?? session.email ?? "",
      role: match?.role ?? session.role ?? "admin",
    };
  } catch {
    return null;
  }
}

export function saveSession(user: SessionUser | null) {
  if (!user) {
    window.localStorage.removeItem(SESSION_KEY);
  } else {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }
}

export async function registerAccount(params: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role?: UserRole;
  autoLogin?: boolean;
}): Promise<{ ok: true; user: SessionUser } | { ok: false; error: string }> {
  const email = params.email.trim().toLowerCase();
  const firstName = params.firstName.trim();
  const lastName = params.lastName.trim();

  if (!firstName) {
    return { ok: false, error: "Veuillez renseigner votre nom complet." };
  }
  if (!email.includes("@")) {
    return { ok: false, error: "Adresse e-mail invalide." };
  }
  if (params.password.length < 8) {
    return { ok: false, error: "Le mot de passe doit contenir au moins 8 caractères." };
  }

  const users = loadUsers();
  if (users.some((u) => u.email === email)) {
    return { ok: false, error: "Un compte existe déjà avec cette adresse e-mail." };
  }

  const passwordHash = await hashPassword(params.password);
  // First registered account automatically receives admin privileges
  const assignedRole: UserRole = params.role ?? (users.length === 0 ? "admin" : "user");

  const newUser: AuthUser = {
    id: `usr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    firstName,
    lastName,
    email,
    passwordHash,
    role: assignedRole,
    status: "active",
    createdAt: new Date().toISOString(),
  };

  saveUsers([...users, newUser]);
  const session: SessionUser = {
    id: newUser.id,
    firstName: newUser.firstName,
    lastName: newUser.lastName,
    email: newUser.email,
    role: newUser.role,
  };
  if (params.autoLogin !== false) {
    saveSession(session);
  }
  return { ok: true, user: session };
}

export async function loginAccount(params: {
  email: string;
  password: string;
}): Promise<{ ok: true; user: SessionUser } | { ok: false; error: string }> {
  const email = params.email.trim().toLowerCase();
  const users = loadUsers();
  const found = users.find((u) => u.email === email);
  if (!found) {
    return { ok: false, error: "Aucun compte trouvé pour cette adresse e-mail." };
  }
  if (found.status === "suspended") {
    return { ok: false, error: "Ce compte a été suspendu par un administrateur." };
  }
  const hash = await hashPassword(params.password);
  if (hash !== found.passwordHash) {
    return { ok: false, error: "Mot de passe incorrect." };
  }
  const session: SessionUser = {
    id: found.id,
    firstName: found.firstName,
    lastName: found.lastName,
    email: found.email,
    role: found.role,
  };
  saveSession(session);
  return { ok: true, user: session };
}

/* ================= ADMIN UTILITIES ================= */

export function getAllUsersWithStats(): UserWithStats[] {
  const users = loadUsers();
  return users.map((u) => {
    let data: Partial<MindCraftState> = {};
    try {
      const raw = window.localStorage.getItem(getUserStorageKey(u.id));
      if (raw) data = JSON.parse(raw) as Partial<MindCraftState>;
    } catch {
      // ignore
    }
    const tasks = data.tasks ?? [];
    return {
      id: u.id,
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      role: u.role,
      status: u.status,
      createdAt: u.createdAt,
      stats: {
        tasksTotal: tasks.length,
        tasksCompleted: tasks.filter((t) => t.status === "Completed").length,
        projectsTotal: (data.projects ?? []).length,
        goalsTotal: (data.goals ?? []).length,
        habitsTotal: (data.habits ?? []).length,
        coursesTotal: (data.courses ?? []).length,
        journalTotal: (data.journal ?? []).length,
        eventsTotal: (data.events ?? []).length,
      },
    };
  });
}

export function updateUserAdmin(
  userId: string,
  patch: Partial<Pick<AuthUser, "role" | "status" | "firstName" | "lastName">>
) {
  const users = loadUsers();
  const updated = users.map((u) => (u.id === userId ? { ...u, ...patch } : u));
  saveUsers(updated);
}

export function deleteUserAdmin(userId: string) {
  const users = loadUsers();
  saveUsers(users.filter((u) => u.id !== userId));
  try {
    window.localStorage.removeItem(getUserStorageKey(userId));
  } catch {
    // ignore
  }
  const session = getSavedSession();
  if (session?.id === userId) {
    saveSession(null);
  }
}
