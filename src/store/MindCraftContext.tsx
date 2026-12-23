"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { createEmptyState } from "@/data/seedData";
import { generateId, TODAY_ISO } from "@/lib/utils";
import {
  getSavedSession,
  loginAccount,
  registerAccount,
  saveSession,
  type SessionUser,
} from "@/lib/auth";
import type {
  Course,
  Goal,
  Habit,
  HabitDayStatus,
  JournalEntry,
  MindCraftState,
  ModuleId,
  Project,
  ScheduleEvent,
  Skill,
  Task,
  TimelineItem,
  UserProfile,
  UserSettings,
} from "@/types/mindcraft";

export type AuthScreen = "splash" | "login" | "register";

function getUserStorageKey(userId: string) {
  return `mindcraft_life_os_data_${userId}`;
}

interface MindCraftContextValue {
  user: SessionUser | null;
  authScreen: AuthScreen;
  setAuthScreen: (screen: AuthScreen) => void;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (params: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  state: MindCraftState;
  hydrated: boolean;
  activeModule: ModuleId;
  setActiveModule: (id: ModuleId) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  xpInfo: { level: number; currentXp: number; nextLevelXp: number; percent: number };
  // Profile
  updateProfile: (patch: Partial<UserProfile>) => void;
  addSkill: (skill: Omit<Skill, "id">) => void;
  updateSkill: (id: string, patch: Partial<Skill>) => void;
  deleteSkill: (id: string) => void;
  addTimelineItem: (item: Omit<TimelineItem, "id">) => void;
  deleteTimelineItem: (id: string) => void;
  // Projects
  addProject: (project: Omit<Project, "id">) => void;
  updateProject: (id: string, patch: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  getProjectProgress: (project: Project) => number;
  // Schedule
  addEvent: (event: Omit<ScheduleEvent, "id">) => void;
  updateEvent: (id: string, patch: Partial<ScheduleEvent>) => void;
  deleteEvent: (id: string) => void;
  // Habits
  addHabit: (habit: Omit<Habit, "id" | "logs">) => void;
  updateHabit: (id: string, patch: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  toggleHabitDay: (habitId: string, dateIso: string, status?: HabitDayStatus) => void;
  // Goals
  addGoal: (goal: Omit<Goal, "id">) => void;
  updateGoal: (id: string, patch: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  getGoalProgress: (goal: Goal) => number;
  // Tasks
  addTask: (task: Omit<Task, "id">) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  toggleTaskComplete: (id: string) => void;
  deleteTask: (id: string) => void;
  // Courses
  addCourse: (course: Omit<Course, "id">) => void;
  updateCourse: (id: string, patch: Partial<Course>) => void;
  deleteCourse: (id: string) => void;
  // Journal
  addJournalEntry: (entry: Omit<JournalEntry, "id">) => void;
  updateJournalEntry: (id: string, patch: Partial<JournalEntry>) => void;
  deleteJournalEntry: (id: string) => void;
  // Settings & Data
  updateSettings: (patch: Partial<UserSettings>) => void;
  exportDataJson: () => string;
  importDataJson: (json: string) => { ok: boolean; error?: string };
  clearAllData: () => void;
}

const MindCraftContext = createContext<MindCraftContextValue | null>(null);

export function MindCraftProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [authScreen, setAuthScreen] = useState<AuthScreen>("splash");
  const [state, setState] = useState<MindCraftState>(() => createEmptyState());
  const [hydrated, setHydrated] = useState(false);
  const [activeModule, setActiveModule] = useState<ModuleId>("dashboard");
  const [searchOpen, setSearchOpen] = useState(false);

  const loadUserData = (sessionUser: SessionUser) => {
    try {
      const raw = window.localStorage.getItem(getUserStorageKey(sessionUser.id));
      if (raw) {
        const parsed = JSON.parse(raw) as MindCraftState;
        if (parsed && parsed.profile && Array.isArray(parsed.tasks)) {
          setState(parsed);
          return;
        }
      }
    } catch {
      // fallback
    }
    setState(
      createEmptyState(sessionUser.firstName, sessionUser.lastName, sessionUser.email)
    );
  };

  // Hydrate existing session on mount
  useEffect(() => {
    const saved = getSavedSession();
    if (saved) {
      setUser(saved);
      loadUserData(saved);
    }
    setHydrated(true);
  }, []);

  // Persist user-isolated state whenever it changes
  useEffect(() => {
    if (!hydrated || !user) return;
    try {
      window.localStorage.setItem(getUserStorageKey(user.id), JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state, hydrated, user]);

  // Apply theme & accent attributes
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", state.settings.theme);
    root.setAttribute("data-accent", state.settings.accentColor);
  }, [state.settings.theme, state.settings.accentColor]);

  // Global Cmd+K / Ctrl+K shortcut for search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && user) {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [user]);

  const login = async (email: string, password: string) => {
    const res = await loginAccount({ email, password });
    if (!res.ok) return res;
    setUser(res.user);
    loadUserData(res.user);
    setActiveModule("dashboard");
    return { ok: true };
  };

  const register = async (params: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) => {
    const res = await registerAccount(params);
    if (!res.ok) return res;
    setUser(res.user);
    const fresh = createEmptyState(res.user.firstName, res.user.lastName, res.user.email);
    setState(fresh);
    setActiveModule("dashboard");
    return { ok: true };
  };

  const logout = () => {
    saveSession(null);
    setUser(null);
    setAuthScreen("splash");
    setState(createEmptyState());
  };

  // Real XP calculation starting cleanly at Level 1 (0 / 500 XP)
  const xpInfo = useMemo(() => {
    const completedTasks = state.tasks.filter((t) => t.status === "Completed").length;
    const completedGoals = state.goals.filter((g) => g.status === "Completed").length;
    const completedHabitsTotal = state.habits.reduce(
      (acc, h) => acc + Object.values(h.logs).filter((v) => v === "completed").length,
      0
    );
    const totalXp =
      state.xpBonus +
      completedTasks * 50 +
      completedGoals * 120 +
      completedHabitsTotal * 20;

    const levelSize = 500;
    const level = 1 + Math.floor(totalXp / levelSize);
    const currentXp = totalXp % levelSize;
    const percent = Math.min(100, Math.round((currentXp / levelSize) * 100));
    return { level, currentXp, nextLevelXp: levelSize, percent };
  }, [state.xpBonus, state.tasks, state.goals, state.habits]);

  const getProjectProgress = (project: Project): number => {
    if (!project.autoProgress) return project.progress;
    const linked = state.tasks.filter((t) => t.projectId === project.id && t.status !== "Cancelled");
    if (linked.length === 0) return project.progress;
    const done = linked.filter((t) => t.status === "Completed").length;
    return Math.round((done / linked.length) * 100);
  };

  const getGoalProgress = (goal: Goal): number => {
    if (!goal.autoProgress) return goal.progress;
    const children = state.goals.filter((g) => g.parentId === goal.id);
    if (children.length > 0) {
      const avg = children.reduce((acc, c) => acc + getGoalProgress(c), 0) / children.length;
      return Math.round(avg);
    }
    const linkedTasks = state.tasks.filter((t) => t.goalId === goal.id && t.status !== "Cancelled");
    if (linkedTasks.length > 0) {
      const done = linkedTasks.filter((t) => t.status === "Completed").length;
      return Math.round((done / linkedTasks.length) * 100);
    }
    return goal.progress;
  };

  const value: MindCraftContextValue = {
    user,
    authScreen,
    setAuthScreen,
    login,
    register,
    logout,
    state,
    hydrated,
    activeModule,
    setActiveModule,
    searchOpen,
    setSearchOpen,
    xpInfo,

    updateProfile: (patch) =>
      setState((s) => ({ ...s, profile: { ...s.profile, ...patch } })),
    addSkill: (skill) =>
      setState((s) => ({
        ...s,
        profile: {
          ...s.profile,
          skills: [...s.profile.skills, { ...skill, id: generateId("sk") }],
        },
      })),
    updateSkill: (id, patch) =>
      setState((s) => ({
        ...s,
        profile: {
          ...s.profile,
          skills: s.profile.skills.map((sk) => (sk.id === id ? { ...sk, ...patch } : sk)),
        },
      })),
    deleteSkill: (id) =>
      setState((s) => ({
        ...s,
        profile: {
          ...s.profile,
          skills: s.profile.skills.filter((sk) => sk.id !== id),
        },
      })),
    addTimelineItem: (item) =>
      setState((s) => ({
        ...s,
        profile: {
          ...s.profile,
          timeline: [{ ...item, id: generateId("tl") }, ...s.profile.timeline],
        },
      })),
    deleteTimelineItem: (id) =>
      setState((s) => ({
        ...s,
        profile: {
          ...s.profile,
          timeline: s.profile.timeline.filter((tl) => tl.id !== id),
        },
      })),

    addProject: (project) =>
      setState((s) => ({
        ...s,
        projects: [{ ...project, id: generateId("proj") }, ...s.projects],
      })),
    updateProject: (id, patch) =>
      setState((s) => ({
        ...s,
        projects: s.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      })),
    deleteProject: (id) =>
      setState((s) => ({
        ...s,
        projects: s.projects.filter((p) => p.id !== id),
      })),
    getProjectProgress,

    addEvent: (event) =>
      setState((s) => ({
        ...s,
        events: [...s.events, { ...event, id: generateId("ev") }],
      })),
    updateEvent: (id, patch) =>
      setState((s) => ({
        ...s,
        events: s.events.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      })),
    deleteEvent: (id) =>
      setState((s) => ({
        ...s,
        events: s.events.filter((e) => e.id !== id),
      })),

    addHabit: (habit) =>
      setState((s) => ({
        ...s,
        habits: [...s.habits, { ...habit, id: generateId("hab"), logs: {} }],
      })),
    updateHabit: (id, patch) =>
      setState((s) => ({
        ...s,
        habits: s.habits.map((h) => (h.id === id ? { ...h, ...patch } : h)),
      })),
    deleteHabit: (id) =>
      setState((s) => ({
        ...s,
        habits: s.habits.filter((h) => h.id !== id),
      })),
    toggleHabitDay: (habitId, dateIso, forcedStatus) =>
      setState((s) => ({
        ...s,
        habits: s.habits.map((h) => {
          if (h.id !== habitId) return h;
          const current = h.logs[dateIso] ?? "none";
          const next: HabitDayStatus =
            forcedStatus ?? (current === "completed" ? "none" : "completed");
          const logs = { ...h.logs };
          if (next === "none") delete logs[dateIso];
          else logs[dateIso] = next;
          return { ...h, logs };
        }),
      })),

    addGoal: (goal) =>
      setState((s) => ({
        ...s,
        goals: [{ ...goal, id: generateId("goal") }, ...s.goals],
      })),
    updateGoal: (id, patch) =>
      setState((s) => ({
        ...s,
        goals: s.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)),
      })),
    deleteGoal: (id) =>
      setState((s) => ({
        ...s,
        goals: s.goals.filter((g) => g.id !== id),
      })),
    getGoalProgress,

    addTask: (task) =>
      setState((s) => ({
        ...s,
        tasks: [{ ...task, id: generateId("task") }, ...s.tasks],
      })),
    updateTask: (id, patch) =>
      setState((s) => ({
        ...s,
        tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      })),
    toggleTaskComplete: (id) =>
      setState((s) => ({
        ...s,
        tasks: s.tasks.map((t) =>
          t.id === id
            ? { ...t, status: t.status === "Completed" ? "To Do" : "Completed" }
            : t
        ),
      })),
    deleteTask: (id) =>
      setState((s) => ({
        ...s,
        tasks: s.tasks.filter((t) => t.id !== id),
      })),

    addCourse: (course) =>
      setState((s) => ({
        ...s,
        courses: [...s.courses, { ...course, id: generateId("crs") }],
      })),
    updateCourse: (id, patch) =>
      setState((s) => ({
        ...s,
        courses: s.courses.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      })),
    deleteCourse: (id) =>
      setState((s) => ({
        ...s,
        courses: s.courses.filter((c) => c.id !== id),
      })),

    addJournalEntry: (entry) =>
      setState((s) => ({
        ...s,
        journal: [{ ...entry, id: generateId("jrn") }, ...s.journal],
      })),
    updateJournalEntry: (id, patch) =>
      setState((s) => ({
        ...s,
        journal: s.journal.map((j) => (j.id === id ? { ...j, ...patch } : j)),
      })),
    deleteJournalEntry: (id) =>
      setState((s) => ({
        ...s,
        journal: s.journal.filter((j) => j.id !== id),
      })),

    updateSettings: (patch) =>
      setState((s) => ({ ...s, settings: { ...s.settings, ...patch } })),
    exportDataJson: () => JSON.stringify(state, null, 2),
    importDataJson: (json) => {
      try {
        const parsed = JSON.parse(json) as MindCraftState;
        if (!parsed || !parsed.profile || !Array.isArray(parsed.tasks)) {
          return { ok: false, error: "Format JSON MINDCRAFT invalide." };
        }
        setState(parsed);
        return { ok: true };
      } catch (e) {
        return { ok: false, error: (e as Error).message };
      }
    },
    clearAllData: () => {
      if (!user) return;
      const fresh = createEmptyState(user.firstName, user.lastName, user.email);
      setState(fresh);
      try {
        window.localStorage.setItem(getUserStorageKey(user.id), JSON.stringify(fresh));
      } catch {
        // ignore
      }
    },
  };

  // Avoid unused import warning for TODAY_ISO if needed later
  void TODAY_ISO;

  return <MindCraftContext.Provider value={value}>{children}</MindCraftContext.Provider>;
}

export function useMindCraft() {
  const ctx = useContext(MindCraftContext);
  if (!ctx) throw new Error("useMindCraft must be used within MindCraftProvider");
  return ctx;
}
