"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Edit3,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  deleteUserAdmin,
  getAllUsersWithStats,
  getSavedSession,
  registerAccount,
  updateUserAdmin,
  type SessionUser,
  type UserRole,
  type UserStatus,
  type UserWithStats,
} from "@/lib/auth";
import { PlannerBox } from "@/components/ui/PlannerBox";
import { Modal } from "@/components/ui/Modal";

const ADMIN_PASSCODE = "MINDCRAFT-ADMIN";
const PIE_COLORS = ["#5C7A3C", "#E3B1AE", "#B3CBE2", "#C8BEE0"];

export function AdminDashboard() {
  const [hydrated, setHydrated] = useState(false);
  const [storageMode, setStorageMode] = useState<"cloud" | "local">("local");
  const [session, setSession] = useState<SessionUser | null>(null);
  const [passcodeUnlocked, setPasscodeUnlocked] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState("");
  const [passcodeError, setPasscodeError] = useState(false);

  const [tab, setTab] = useState<"users" | "stats">("users");
  const [users, setUsers] = useState<UserWithStats[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | UserRole>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | UserStatus>("ALL");

  const [createOpen, setCreateOpen] = useState(false);
  const [newFullName, setNewFullName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<UserRole>("user");
  const [createError, setCreateError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<UserWithStats | null>(null);
  const [editingUser, setEditingUser] = useState<UserWithStats | null>(null);
  const [editUserName, setEditUserName] = useState("");
  const [editUserRole, setEditUserRole] = useState<UserRole>("user");
  const [editUserStatus, setEditUserStatus] = useState<UserStatus>("active");

  const adminHeaders = (pass?: string): HeadersInit => {
    const key = pass ?? (passcodeUnlocked ? passcodeInput.trim() : "");
    return key ? { "x-admin-passcode": key } : {};
  };

  const refreshUsers = async (modeOverride?: "cloud" | "local", passOverride?: string) => {
    const mode = modeOverride ?? storageMode;
    if (mode === "cloud") {
      try {
        const res = await fetch("/api/admin/users", {
          cache: "no-store",
          headers: adminHeaders(passOverride),
        });
        if (res.ok) {
          const data = (await res.json()) as { users: UserWithStats[] };
          setUsers(data.users || []);
        }
      } catch {
        // ignore
      }
      return;
    }
    setUsers(getAllUsersWithStats());
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as { user: SessionUser | null; mode: "cloud" | "local" };
          if (!active) return;
          setStorageMode(data.mode);
          if (data.mode === "cloud") {
            setSession(data.user);
            if (data.user?.role === "admin") {
              await refreshUsers("cloud");
            }
            if (active) setHydrated(true);
            return;
          }
        }
      } catch {
        // fallback local
      }
      if (!active) return;
      setStorageMode("local");
      setSession(getSavedSession());
      setUsers(getAllUsersWithStats());
      setHydrated(true);
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isAuthorized = session?.role === "admin" || passcodeUnlocked;

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = search.trim().toLowerCase();
      if (
        q &&
        !(
          `${u.firstName} ${u.lastName}`.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (statusFilter !== "ALL" && u.status !== statusFilter) return false;
      return true;
    });
  }, [users, search, roleFilter, statusFilter]);

  const globalStats = useMemo(() => {
    const totalUsers = users.length;
    const activeUsers = users.filter((u) => u.status === "active").length;
    const suspendedUsers = users.filter((u) => u.status === "suspended").length;
    const adminCount = users.filter((u) => u.role === "admin").length;

    const tasksTotal = users.reduce((a, u) => a + u.stats.tasksTotal, 0);
    const tasksCompleted = users.reduce((a, u) => a + u.stats.tasksCompleted, 0);
    const projectsTotal = users.reduce((a, u) => a + u.stats.projectsTotal, 0);
    const goalsTotal = users.reduce((a, u) => a + u.stats.goalsTotal, 0);
    const habitsTotal = users.reduce((a, u) => a + u.stats.habitsTotal, 0);
    const coursesTotal = users.reduce((a, u) => a + u.stats.coursesTotal, 0);
    const journalTotal = users.reduce((a, u) => a + u.stats.journalTotal, 0);
    const eventsTotal = users.reduce((a, u) => a + u.stats.eventsTotal, 0);

    const completionRate = tasksTotal ? Math.round((tasksCompleted / tasksTotal) * 100) : 0;

    return {
      totalUsers,
      activeUsers,
      suspendedUsers,
      adminCount,
      tasksTotal,
      tasksCompleted,
      completionRate,
      projectsTotal,
      goalsTotal,
      habitsTotal,
      coursesTotal,
      journalTotal,
      eventsTotal,
    };
  }, [users]);

  const activityBarData = useMemo(
    () => [
      { name: "Tâches", count: globalStats.tasksTotal, color: "#5C7A3C" },
      { name: "Projets", count: globalStats.projectsTotal, color: "#B3CBE2" },
      { name: "Objectifs", count: globalStats.goalsTotal, color: "#C8BEE0" },
      { name: "Habitudes", count: globalStats.habitsTotal, color: "#E3B1AE" },
      { name: "Agenda", count: globalStats.eventsTotal, color: "#F2C46B" },
      { name: "Cours", count: globalStats.coursesTotal, color: "#8FA673" },
      { name: "Journal", count: globalStats.journalTotal, color: "#B5645F" },
    ],
    [globalStats]
  );

  const userStatusPieData = useMemo(
    () =>
      [
        { name: "Actifs", value: globalStats.activeUsers },
        { name: "Suspendus", value: globalStats.suspendedUsers },
      ].filter((d) => d.value > 0),
    [globalStats]
  );

  const topUsersData = useMemo(
    () =>
      [...users]
        .map((u) => ({
          name: u.firstName || u.email.split("@")[0],
          elements:
            u.stats.tasksTotal +
            u.stats.projectsTotal +
            u.stats.goalsTotal +
            u.stats.habitsTotal +
            u.stats.journalTotal,
        }))
        .sort((a, b) => b.elements - a.elements)
        .slice(0, 6),
    [users]
  );

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    const parts = newFullName.trim().split(/\s+/);
    const firstName = parts[0] || "";
    const lastName = parts.slice(1).join(" ");

    if (storageMode === "cloud") {
      try {
        const res = await fetch("/api/admin/users", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...adminHeaders() },
          body: JSON.stringify({
            firstName,
            lastName,
            email: newEmail,
            password: newPassword,
            role: newRole,
          }),
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          setCreateError(data.error || "Erreur création utilisateur.");
          return;
        }
      } catch {
        setCreateError("Impossible de joindre le serveur.");
        return;
      }
    } else {
      const res = await registerAccount({
        firstName,
        lastName,
        email: newEmail,
        password: newPassword,
        role: newRole,
        autoLogin: false,
      });
      if (!res.ok) {
        setCreateError(res.error);
        return;
      }
    }

    setNewFullName("");
    setNewEmail("");
    setNewPassword("");
    setNewRole("user");
    setCreateOpen(false);
    await refreshUsers();
  };

  const handleUpdateUser = async (
    userId: string,
    patch: Partial<{ role: UserRole; status: UserStatus; firstName: string; lastName: string }>
  ) => {
    if (storageMode === "cloud") {
      await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...adminHeaders() },
        body: JSON.stringify(patch),
      });
    } else {
      updateUserAdmin(userId, patch);
    }
    await refreshUsers();
  };

  const handleDeleteUser = async (userId: string) => {
    if (storageMode === "cloud") {
      await fetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
        headers: adminHeaders(),
      });
    } else {
      deleteUserAdmin(userId);
    }
    setConfirmDelete(null);
    await refreshUsers();
  };

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--mc-bg)] text-[var(--mc-accent)]">
        <div className="font-display text-lg tracking-widest animate-pulse">MINDCRAFT ADMIN</div>
      </div>
    );
  }

  // Gate for non-admin visitors
  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--mc-bg)] text-[var(--mc-text)]">
        <div className="w-full max-w-md flex flex-col gap-4">
          <Link
            href="/"
            className="self-start inline-flex items-center gap-1.5 text-xs font-bold text-[var(--mc-muted)] hover:text-[var(--mc-text)]"
          >
            <ArrowLeft className="w-4 h-4" /> Retour à MINDCRAFT
          </Link>
          <PlannerBox title="Accès Administrateur" bandColor="green">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const code = passcodeInput.trim();
                if (storageMode === "cloud") {
                  const res = await fetch("/api/admin/users", {
                    cache: "no-store",
                    headers: { "x-admin-passcode": code },
                  });
                  if (res.ok) {
                    const data = (await res.json()) as { users: UserWithStats[] };
                    setUsers(data.users || []);
                    setPasscodeUnlocked(true);
                    setPasscodeError(false);
                  } else {
                    setPasscodeError(true);
                  }
                } else if (code === ADMIN_PASSCODE) {
                  setPasscodeUnlocked(true);
                  setPasscodeError(false);
                } else {
                  setPasscodeError(true);
                }
              }}
              className="p-5 flex flex-col gap-4"
            >
              <div className="flex items-center gap-2.5">
                <Shield className="w-6 h-6 text-[var(--mc-accent)] shrink-0" />
                <div>
                  <div className="font-display text-base">MINDCRAFT · ADMIN</div>
                  <p className="text-xs text-[var(--mc-muted)]">
                    Connectez-vous avec un compte administrateur ou entrez la clé d&apos;accès.
                  </p>
                </div>
              </div>
              <input
                type="password"
                value={passcodeInput}
                onChange={(e) => {
                  setPasscodeInput(e.target.value);
                  setPasscodeError(false);
                }}
                placeholder="Clé d'accès admin (MINDCRAFT-ADMIN)"
                className="mc-input w-full"
                autoFocus
              />
              {passcodeError && (
                <p className="text-xs font-bold text-[#B5645F]" role="alert">
                  Clé d&apos;accès invalide.
                </p>
              )}
              <button type="submit" className="mc-btn mc-btn-primary w-full">
                Ouvrir le panneau Admin
              </button>
            </form>
          </PlannerBox>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--mc-bg)] text-[var(--mc-text)]">
      {/* FIXED ADMIN TOP NAVBAR */}
      <header className="fixed top-0 inset-x-0 z-30 bg-[var(--mc-sidebar)] border-b-2 border-[var(--mc-border)] px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="mc-btn mc-btn-secondary py-1.5 px-2.5 text-xs min-h-[36px]"
            aria-label="Retour à l'application"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">App</span>
          </Link>
          <div className="min-w-0">
            <div className="font-display text-sm sm:text-base tracking-wider text-[var(--mc-accent)] truncate flex items-center gap-2">
              <span>MINDCRAFT · ADMIN</span>
              <span
                className={`text-[10px] font-mono-body px-2 py-0.5 rounded-full font-bold ${
                  storageMode === "cloud"
                    ? "bg-[#BBD6A0] text-[#2E3A24]"
                    : "bg-[#F2C46B] text-[#2E3A24]"
                }`}
              >
                {storageMode === "cloud" ? "PostgreSQL Cloud" : "Mode Local"}
              </span>
            </div>
            <div className="text-[11px] text-[var(--mc-muted)] hidden sm:block">
              Gestion des utilisateurs &amp; Statistiques globales
            </div>
          </div>
        </div>

        {/* Focused 2-tab switcher: ONLY Users & Stats + Refresh */}
        <nav className="flex items-center gap-1.5" aria-label="Navigation Admin">
          <button
            type="button"
            onClick={() => refreshUsers()}
            title="Actualiser la liste"
            aria-label="Actualiser la liste"
            className="mc-btn mc-btn-secondary text-xs py-1.5 px-2.5 min-h-[38px]"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("users");
              refreshUsers();
            }}
            className={`mc-btn text-xs py-1.5 px-3 min-h-[38px] ${
              tab === "users" ? "mc-btn-primary" : "mc-btn-secondary"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Utilisateurs ({globalStats.totalUsers})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("stats")}
            className={`mc-btn text-xs py-1.5 px-3 min-h-[38px] ${
              tab === "stats" ? "mc-btn-primary" : "mc-btn-secondary"
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Statistiques</span>
          </button>
        </nav>
      </header>

      {/* MAIN CONTENT (offset for fixed topbar) */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-22 pb-12 flex flex-col gap-5">
        {/* Global KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <PlannerBox title="Utilisateurs" bandColor="green">
            <div className="font-display text-2xl text-center py-3">{globalStats.totalUsers}</div>
            <div className="text-[11px] text-center pb-2.5 text-[var(--mc-muted)]">
              {globalStats.activeUsers} actifs · {globalStats.suspendedUsers} suspendus
            </div>
          </PlannerBox>

          <PlannerBox title="Administrateurs" bandColor="lavender">
            <div className="font-display text-2xl text-center py-3">{globalStats.adminCount}</div>
            <div className="text-[11px] text-center pb-2.5 text-[var(--mc-muted)]">
              Accès privilégié
            </div>
          </PlannerBox>

          <PlannerBox title="Tâches globales" bandColor="blue">
            <div className="font-display text-2xl text-center py-3">{globalStats.tasksTotal}</div>
            <div className="text-[11px] text-center pb-2.5 text-[var(--mc-muted)]">
              {globalStats.completionRate}% complétées
            </div>
          </PlannerBox>

          <PlannerBox title="Projets & Objectifs" bandColor="pink">
            <div className="font-display text-2xl text-center py-3">
              {globalStats.projectsTotal + globalStats.goalsTotal}
            </div>
            <div className="text-[11px] text-center pb-2.5 text-[var(--mc-muted)]">
              {globalStats.projectsTotal} projets · {globalStats.goalsTotal} objectifs
            </div>
          </PlannerBox>
        </div>

        {/* TAB 1: USERS MANAGEMENT */}
        {tab === "users" && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--mc-muted)]" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Rechercher nom ou e-mail..."
                    className="mc-input w-full pl-9 text-xs"
                  />
                </div>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value as "ALL" | UserRole)}
                  className="mc-input text-xs"
                  aria-label="Filtrer par rôle"
                >
                  <option value="ALL">Tous les rôles</option>
                  <option value="admin">Admin</option>
                  <option value="user">Utilisateur</option>
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as "ALL" | UserStatus)}
                  className="mc-input text-xs"
                  aria-label="Filtrer par statut"
                >
                  <option value="ALL">Tous les statuts</option>
                  <option value="active">Actifs</option>
                  <option value="suspended">Suspendus</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="mc-btn mc-btn-primary text-xs shrink-0"
              >
                <Plus className="w-4 h-4" /> Nouvel utilisateur
              </button>
            </div>

            <PlannerBox
              title={`Liste des utilisateurs (${filteredUsers.length})`}
              bandColor="green"
            >
              {filteredUsers.length === 0 ? (
                <div className="p-8 text-center text-sm text-[var(--mc-muted)]">
                  Aucun utilisateur trouvé. Créez un compte depuis l&apos;application ou via « Nouvel
                  utilisateur ».
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse min-w-[740px]">
                    <thead>
                      <tr className="bg-[var(--mc-sidebar)] text-left border-b border-[var(--mc-border)]">
                        <th className="p-3">Utilisateur</th>
                        <th className="p-3">Rôle</th>
                        <th className="p-3">Statut</th>
                        <th className="p-3">Activité</th>
                        <th className="p-3">Inscrit le</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--mc-divider)]">
                      {filteredUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-[var(--mc-card-hover)]">
                          <td className="p-3">
                            <div className="font-bold">
                              {u.firstName} {u.lastName}
                            </div>
                            <div className="text-[11px] text-[var(--mc-muted)]">{u.email}</div>
                          </td>
                          <td className="p-3">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-bold text-[11px] ${
                                u.role === "admin"
                                  ? "bg-[#C8BEE0] text-[#2E3A24]"
                                  : "bg-[#DCE3D0] text-[#2E3A24]"
                              }`}
                            >
                              {u.role === "admin" ? (
                                <ShieldCheck className="w-3 h-3" />
                              ) : (
                                <Users className="w-3 h-3" />
                              )}
                              {u.role === "admin" ? "Admin" : "User"}
                            </span>
                          </td>
                          <td className="p-3">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-bold text-[11px] ${
                                u.status === "active"
                                  ? "bg-[#BBD6A0] text-[#2E3A24]"
                                  : "bg-[#F0A59B] text-[#2E3A24]"
                              }`}
                            >
                              {u.status === "active" ? (
                                <CheckCircle2 className="w-3 h-3" />
                              ) : (
                                <ShieldAlert className="w-3 h-3" />
                              )}
                              {u.status === "active" ? "Actif" : "Suspendu"}
                            </span>
                          </td>
                          <td className="p-3 text-[11px] text-[var(--mc-muted)]">
                            {u.stats.tasksTotal} tâches · {u.stats.projectsTotal} proj. ·{" "}
                            {u.stats.habitsTotal} hab. · {u.stats.goalsTotal} obj.
                          </td>
                          <td className="p-3 text-[11px] text-[var(--mc-muted)]">
                            {new Date(u.createdAt).toLocaleDateString("fr-FR")}
                          </td>
                          <td className="p-3">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateUser(u.id, {
                                    role: u.role === "admin" ? "user" : "admin",
                                  })
                                }
                                title={
                                  u.role === "admin"
                                    ? "Passer en utilisateur standard"
                                    : "Promouvoir administrateur"
                                }
                                className="mc-btn mc-btn-secondary py-1 px-2 text-[11px] min-h-[30px]"
                              >
                                {u.role === "admin" ? "Rétrograder" : "Promouvoir"}
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateUser(u.id, {
                                    status: u.status === "active" ? "suspended" : "active",
                                  })
                                }
                                title={
                                  u.status === "active"
                                    ? "Suspendre le compte"
                                    : "Réactiver le compte"
                                }
                                className="p-1.5 rounded-lg border border-[var(--mc-border)] hover:bg-[var(--mc-sidebar)] cursor-pointer"
                              >
                                {u.status === "active" ? (
                                  <UserX className="w-4 h-4 text-[#B5645F]" />
                                ) : (
                                  <UserCheck className="w-4 h-4 text-[var(--mc-accent)]" />
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setEditingUser(u);
                                  setEditUserName(`${u.firstName} ${u.lastName}`.trim());
                                  setEditUserRole(u.role);
                                  setEditUserStatus(u.status);
                                }}
                                aria-label={`Modifier ${u.email}`}
                                title="Modifier l'utilisateur"
                                className="p-1.5 rounded-lg border border-[var(--mc-border)] hover:bg-[var(--mc-sidebar)] cursor-pointer"
                              >
                                <Edit3 className="w-4 h-4 text-[var(--mc-muted)]" />
                              </button>

                              <button
                                type="button"
                                onClick={() => setConfirmDelete(u)}
                                aria-label={`Supprimer ${u.email}`}
                                className="p-1.5 rounded-lg border border-[#B5645F]/40 hover:bg-[#F0A59B]/40 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4 text-[#B5645F]" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </PlannerBox>
          </div>
        )}

        {/* TAB 2: GLOBAL STATISTICS */}
        {tab === "stats" && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <PlannerBox title="Volume d'activité par module (tous utilisateurs)" bandColor="blue">
                <div className="h-[260px] w-full p-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={activityBarData}
                      margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
                    >
                      <CartesianGrid stroke="var(--mc-divider)" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--mc-muted)" }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "var(--mc-muted)" }} />
                      <Tooltip
                        formatter={(v: number) => [v, "Total"]}
                        contentStyle={{
                          backgroundColor: "var(--mc-card)",
                          border: "2px solid var(--mc-border)",
                          borderRadius: "8px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                        {activityBarData.map((entry, idx) => (
                          <Cell key={idx} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </PlannerBox>

              <PlannerBox title="Répartition des comptes (Actifs vs Suspendus)" bandColor="pink">
                <div className="h-[260px] w-full p-3 flex items-center justify-center">
                  {userStatusPieData.length === 0 ? (
                    <span className="text-xs text-[var(--mc-muted)]">
                      Aucun utilisateur inscrit pour le moment.
                    </span>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={userStatusPieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={82}
                          label={({ name, value }) => `${name} (${value})`}
                        >
                          {userStatusPieData.map((_, idx) => (
                            <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "var(--mc-card)",
                            border: "2px solid var(--mc-border)",
                            borderRadius: "8px",
                            fontSize: "12px",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </PlannerBox>
            </div>

            <PlannerBox title="Top utilisateurs par nombre d'éléments créés" bandColor="lavender">
              <div className="h-[230px] w-full p-3">
                {topUsersData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-[var(--mc-muted)]">
                    Aucune donnée utilisateur disponible.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={topUsersData}
                      layout="vertical"
                      margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                    >
                      <CartesianGrid stroke="var(--mc-divider)" horizontal={false} />
                      <XAxis
                        type="number"
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: "var(--mc-muted)" }}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={110}
                        tick={{ fontSize: 11, fill: "var(--mc-text)" }}
                      />
                      <Tooltip
                        formatter={(v: number) => [v, "Éléments"]}
                        contentStyle={{
                          backgroundColor: "var(--mc-card)",
                          border: "2px solid var(--mc-border)",
                          borderRadius: "8px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="elements" fill="#5C7A3C" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </PlannerBox>
          </div>
        )}
      </main>

      {/* Create User Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Créer un utilisateur"
        bandColor="green"
      >
        <form onSubmit={handleCreateUser} className="flex flex-col gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Nom complet *</label>
            <input
              required
              value={newFullName}
              onChange={(e) => setNewFullName(e.target.value)}
              className="mc-input w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Adresse e-mail *</label>
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="mc-input w-full"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Mot de passe (8 car. min) *</label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mc-input w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Rôle</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
                className="mc-input w-full"
              >
                <option value="user">Utilisateur</option>
                <option value="admin">Administrateur</option>
              </select>
            </div>
          </div>
          {createError && (
            <p className="text-xs font-bold text-[#B5645F]" role="alert">
              {createError}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="mc-btn mc-btn-secondary"
            >
              Annuler
            </button>
            <button type="submit" className="mc-btn mc-btn-primary">
              Créer le compte
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal
        open={!!editingUser}
        onClose={() => setEditingUser(null)}
        title="Modifier l'utilisateur"
        bandColor="blue"
      >
        {editingUser && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const parts = editUserName.trim().split(/\s+/);
              await handleUpdateUser(editingUser.id, {
                firstName: parts[0] || editingUser.firstName,
                lastName: parts.slice(1).join(" "),
                role: editUserRole,
                status: editUserStatus,
              });
              setEditingUser(null);
            }}
            className="flex flex-col gap-3"
          >
            <div>
              <label className="block text-xs font-bold mb-1">Nom complet</label>
              <input
                required
                value={editUserName}
                onChange={(e) => setEditUserName(e.target.value)}
                className="mc-input w-full"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Rôle</label>
                <select
                  value={editUserRole}
                  onChange={(e) => setEditUserRole(e.target.value as UserRole)}
                  className="mc-input w-full"
                >
                  <option value="user">Utilisateur</option>
                  <option value="admin">Administrateur</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Statut</label>
                <select
                  value={editUserStatus}
                  onChange={(e) => setEditUserStatus(e.target.value as UserStatus)}
                  className="mc-input w-full"
                >
                  <option value="active">Actif</option>
                  <option value="suspended">Suspendu</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="mc-btn mc-btn-secondary"
              >
                Annuler
              </button>
              <button type="submit" className="mc-btn mc-btn-primary">
                Enregistrer
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete User Confirmation Modal */}
      <Modal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Supprimer l'utilisateur"
        bandColor="pink"
        maxWidth="max-w-sm"
      >
        {confirmDelete && (
          <div className="flex flex-col gap-4">
            <p className="text-xs sm:text-sm leading-relaxed">
              Voulez-vous vraiment supprimer{" "}
              <strong>
                {confirmDelete.firstName} {confirmDelete.lastName}
              </strong>{" "}
              ({confirmDelete.email}) ainsi que toutes ses données personnelles ?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="mc-btn mc-btn-secondary"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => handleDeleteUser(confirmDelete.id)}
                className="mc-btn mc-btn-danger"
              >
                Supprimer définitivement
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
