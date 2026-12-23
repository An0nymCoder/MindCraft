"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  BookOpen,
  Briefcase,
  Calendar,
  Check,
  GraduationCap,
  LayoutGrid,
  Lock,
  LogOut,
  Menu,
  Moon,
  RefreshCw,
  Search,
  Shield,
  SlidersHorizontal,
  Star,
  Sun,
  Target,
  User,
  X,
} from "lucide-react";
import { useMindCraft } from "@/store/MindCraftContext";
import { cn } from "@/lib/utils";
import type { ModuleId } from "@/types/mindcraft";
import { GlobalSearchModal } from "./GlobalSearchModal";

export const NAV_ITEMS: { id: ModuleId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { id: "profile", label: "My Profile", icon: User },
  { id: "projects", label: "Projects", icon: Briefcase },
  { id: "schedule", label: "Schedule", icon: Calendar },
  { id: "routine", label: "My Routine", icon: RefreshCw },
  { id: "goals", label: "Goals", icon: Target },
  { id: "tasks", label: "Tasks", icon: Check },
  { id: "priorities", label: "Priorities", icon: Star },
  { id: "learning", label: "Learning", icon: GraduationCap },
  { id: "journal", label: "Journal", icon: BookOpen },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: SlidersHorizontal },
];

const WORKBOOK_TABS: { id: ModuleId; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "routine", label: "Habit Tracker" },
  { id: "profile", label: "Vision Board" },
  { id: "journal", label: "Journal" },
  { id: "analytics", label: "Analytics" },
];

const MOBILE_BOTTOM_TABS: { id: ModuleId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "dashboard", label: "Accueil", icon: LayoutGrid },
  { id: "tasks", label: "Tâches", icon: Check },
  { id: "schedule", label: "Agenda", icon: Calendar },
  { id: "routine", label: "Routine", icon: RefreshCw },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, state, activeModule, setActiveModule, setSearchOpen, updateSettings, xpInfo, logout } =
    useMindCraft();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);

  const initials =
    ((state.profile.firstName?.[0] || "") + (state.profile.lastName?.[0] || "")).toUpperCase() ||
    "MC";

  const isLocked = state.settings.pinLockEnabled && !unlocked;

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === state.settings.pinCode) {
      setUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
      setPinInput("");
    }
  };

  const toggleTheme = () => {
    updateSettings({ theme: state.settings.theme === "paper" ? "dark" : "paper" });
  };

  if (isLocked) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--mc-bg)]">
        <form onSubmit={handlePinSubmit} className="mc-box w-full max-w-sm">
          <div className="mc-band mc-band-green">
            <span className="flex items-center gap-2">
              <Lock className="w-4 h-4" /> MINDCRAFT · Accès protégé
            </span>
          </div>
          <div className="p-6 flex flex-col gap-4 text-center">
            <div className="font-display text-xl tracking-wider text-[var(--mc-accent)]">
              MINDCRAFT
            </div>
            <p className="text-xs text-[var(--mc-muted)]">
              Entrez votre code PIN personnel pour déverrouiller votre Life OS.
            </p>
            <input
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                setPinError(false);
              }}
              placeholder="Code PIN"
              autoFocus
              className="mc-input text-center text-lg tracking-[0.4em]"
              aria-label="Code PIN"
            />
            {pinError && (
              <p className="text-xs font-bold text-[#B5645F]" role="alert">
                Code PIN incorrect. Réessayez.
              </p>
            )}
            <button type="submit" className="mc-btn mc-btn-primary w-full">
              Déverrouiller
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--mc-bg)] text-[var(--mc-text)]">
      {/* Skip link for keyboard accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 mc-btn mc-btn-primary"
      >
        Aller au contenu principal
      </a>

      {/* DESKTOP SIDEBAR — PERMANENTLY FIXED */}
      <aside
        className="hidden lg:flex lg:flex-col lg:fixed lg:top-0 lg:left-0 lg:w-[224px] lg:h-screen lg:z-30 bg-[var(--mc-sidebar)] border-r-2 border-[var(--mc-border)] px-3.5 py-5"
        aria-label="Navigation principale"
      >
        <div className="flex items-center justify-between px-2.5 pb-4">
          <button
            type="button"
            onClick={() => setActiveModule("dashboard")}
            className="font-display text-[15px] tracking-wider text-[var(--mc-accent)] cursor-pointer text-left"
          >
            MINDCRAFT
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              state.settings.theme === "paper" ? "Activer le mode sombre" : "Activer le mode papier"
            }
            className="p-1.5 rounded-lg border border-[var(--mc-border)] bg-[var(--mc-card)] text-[var(--mc-text)] hover:opacity-85 cursor-pointer"
          >
            {state.settings.theme === "paper" ? (
              <Moon className="w-3.5 h-3.5" />
            ) : (
              <Sun className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Quick Search trigger */}
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="mb-3 mx-1 flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border-2 border-[var(--mc-border)] bg-[var(--mc-card)] text-xs text-[var(--mc-muted)] hover:border-[var(--mc-accent)] transition-colors cursor-pointer"
          aria-label="Recherche globale"
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5" />
            Rechercher...
          </span>
          <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--mc-sidebar)] border border-[var(--mc-border)]">
            ⌘K
          </kbd>
        </button>

        <nav className="flex-1 flex flex-col gap-1 overflow-y-auto pr-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveModule(item.id)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13.5px] text-left transition-colors cursor-pointer",
                  active
                    ? "bg-[var(--mc-accent)] text-[var(--mc-accent-fg)] font-bold"
                    : "text-[var(--mc-text)] hover:bg-[var(--mc-card)]"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          {user?.role === "admin" && (
            <Link
              href="/admin"
              className="mt-2 pt-2 border-t border-[var(--mc-border)] flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13.5px] font-bold text-[var(--mc-accent)] hover:bg-[var(--mc-card)] transition-colors"
            >
              <Shield className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Admin</span>
            </Link>
          )}
        </nav>

        {/* Compact profile footer + Logout */}
        <div className="pt-3 mt-3 border-t border-[var(--mc-border)] px-1.5 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[var(--mc-accent)] text-[var(--mc-accent-fg)] font-display text-xs flex items-center justify-center shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold truncate">
              {state.profile.firstName || "Mon compte"} {state.profile.lastName}
            </div>
            <div className="text-[11px] text-[var(--mc-muted)]">
              Niv. {xpInfo.level} · {xpInfo.currentXp} XP
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Déconnexion"
            aria-label="Se déconnecter"
            className="p-1.5 rounded hover:bg-[#F0A59B]/40 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-[#B5645F]" />
          </button>
        </div>
      </aside>

      {/* MOBILE / TABLET TOP BAR — PERMANENTLY FIXED */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-30 flex items-center justify-between gap-2 px-4 py-3 bg-[var(--mc-sidebar)] border-b-2 border-[var(--mc-border)]">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Ouvrir le menu"
            className="w-10 h-10 flex items-center justify-center rounded-lg border-2 border-[var(--mc-border)] bg-[var(--mc-card)] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <div className="font-display text-sm tracking-wider text-[var(--mc-accent)] leading-tight">
              MINDCRAFT
            </div>
            <div className="text-[11px] text-[var(--mc-muted)]">
              {NAV_ITEMS.find((n) => n.id === activeModule)?.label} · Niv. {xpInfo.level}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Rechercher"
            className="w-10 h-10 flex items-center justify-center rounded-lg border-2 border-[var(--mc-border)] bg-[var(--mc-card)] cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Changer de thème"
            className="w-10 h-10 flex items-center justify-center rounded-lg border-2 border-[var(--mc-border)] bg-[var(--mc-card)] cursor-pointer"
          >
            {state.settings.theme === "paper" ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4" />
            )}
          </button>
        </div>
      </header>

      {/* MOBILE SLIDE-OVER DRAWER */}
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex bg-black/50 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navigation"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-[275px] max-w-[85vw] h-full bg-[var(--mc-sidebar)] border-r-2 border-[var(--mc-border)] p-4 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[var(--mc-border)]">
              <span className="font-display text-base text-[var(--mc-accent)]">MINDCRAFT</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Fermer le menu"
                className="w-10 h-10 flex items-center justify-center rounded-lg border border-[var(--mc-border)] bg-[var(--mc-card)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-3 flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveModule(item.id);
                      setDrawerOpen(false);
                    }}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-lg text-sm text-left cursor-pointer",
                      active
                        ? "bg-[var(--mc-accent)] text-[var(--mc-accent-fg)] font-bold"
                        : "text-[var(--mc-text)] hover:bg-[var(--mc-card)]"
                    )}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              {user?.role === "admin" && (
                <Link
                  href="/admin"
                  onClick={() => setDrawerOpen(false)}
                  className="mt-2 pt-2 border-t border-[var(--mc-border)] flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-bold text-[var(--mc-accent)] hover:bg-[var(--mc-card)]"
                >
                  <Shield className="w-4 h-4 shrink-0" />
                  <span>Admin</span>
                </Link>
              )}
            </nav>

            <div className="pt-3 border-t border-[var(--mc-border)] flex items-center justify-between gap-2 text-xs text-[var(--mc-muted)]">
              <div className="min-w-0">
                <div className="font-bold text-[var(--mc-text)] truncate">
                  {state.profile.firstName || "Mon compte"} {state.profile.lastName}
                </div>
                <div>
                  Niveau {xpInfo.level} · {xpInfo.currentXp} / {xpInfo.nextLevelXp} XP
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  logout();
                }}
                aria-label="Se déconnecter"
                className="mc-btn mc-btn-danger py-1.5 px-2.5 text-xs min-h-[36px]"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN WORKSPACE AREA (offset for fixed sidebar on desktop & fixed topbar on mobile) */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen pt-[66px] lg:pt-0 lg:ml-[224px]">
        <main
          id="main-content"
          className="flex-1 w-full max-w-[1440px] mx-auto px-4 py-4 sm:px-6 sm:py-5 lg:px-7 lg:py-6 pb-24 lg:pb-6"
        >
          {children}
        </main>

        {/* DESKTOP SPREADSHEET WORKBOOK TABS (faithful to Option A mockup!) */}
        <footer className="hidden lg:flex items-center gap-1 px-7 pt-2 border-b-2 border-[var(--mc-border)] bg-[var(--mc-bg)] sticky bottom-0 z-20">
          {WORKBOOK_TABS.map((tab) => {
            const active = activeModule === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveModule(tab.id)}
                className={cn(
                  "px-3.5 py-1.5 text-xs border-2 border-b-0 border-[var(--mc-border)] rounded-t-lg transition-colors cursor-pointer",
                  active
                    ? "bg-[var(--mc-accent)] text-[var(--mc-accent-fg)] font-bold"
                    : "bg-[var(--mc-sidebar)] text-[var(--mc-text)] hover:bg-[var(--mc-card)]"
                )}
              >
                {tab.label}
              </button>
            );
          })}
          <span className="ml-auto text-[11px] text-[var(--mc-muted)] pb-1">
            MY LIFE OS · Organize your life. Control your time. Build your future.
          </span>
        </footer>
      </div>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--mc-sidebar)] border-t-2 border-[var(--mc-border)] px-2 pt-1.5 pb-safe"
        aria-label="Navigation rapide mobile"
      >
        <div className="grid grid-cols-5 gap-1">
          {MOBILE_BOTTOM_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeModule === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveModule(tab.id)}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 py-1.5 min-h-[48px] rounded-lg text-[11px] cursor-pointer",
                  active
                    ? "bg-[var(--mc-accent)] text-[var(--mc-accent-fg)] font-bold"
                    : "text-[var(--mc-text)]"
                )}
              >
                <Icon className="w-4 h-4" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 min-h-[48px] rounded-lg text-[11px] text-[var(--mc-text)] cursor-pointer"
          >
            <Menu className="w-4 h-4" />
            <span>Plus</span>
          </button>
        </div>
      </nav>

      <GlobalSearchModal />
    </div>
  );
}
