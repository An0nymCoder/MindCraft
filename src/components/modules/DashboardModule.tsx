"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Plus, Sparkles } from "lucide-react";
import { useMindCraft } from "@/store/MindCraftContext";
import { PlannerBox } from "@/components/ui/PlannerBox";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getDurationMinutes, TODAY_ISO } from "@/lib/utils";

export function DashboardModule() {
  const {
    state,
    xpInfo,
    setActiveModule,
    toggleTaskComplete,
    addTask,
    getProjectProgress,
  } = useMindCraft();

  const [quickTask, setQuickTask] = useState("");
  const [selectedDay, setSelectedDay] = useState<number>(21);
  const [nowTime, setNowTime] = useState<string>("");

  useEffect(() => {
    const update = () => {
      const d = new Date();
      setNowTime(
        d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
      );
    };
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, []);

  // KPI metrics computed from live state
  const goalsMet = state.goals.filter((g) => g.status === "Completed").length;
  const goalsLeft = state.goals.filter((g) => g.status !== "Completed").length;
  const tasksRemaining = state.tasks.filter(
    (t) => t.status !== "Completed" && t.status !== "Cancelled"
  ).length;
  const habitsDoneToday = state.habits.filter(
    (h) => h.logs[TODAY_ISO] === "completed"
  ).length;

  // 14-day Daily Analysis chart data from real habit logs (Dec 8..21)
  const dailyAnalysisData = useMemo(() => {
    const totalHabits = Math.max(1, state.habits.length);
    return Array.from({ length: 14 }, (_, idx) => {
      const day = 8 + idx;
      const iso = `2026-12-${String(day).padStart(2, "0")}`;
      const done = state.habits.filter((h) => h.logs[iso] === "completed").length;
      const pct = Math.round((done / totalHabits) * 100);
      return { day: `${day} déc`, pct };
    });
  }, [state.habits]);

  // Active projects
  const activeProjects = useMemo(
    () =>
      state.projects
        .filter((p) => p.status === "In Progress" || p.status === "Planned")
        .slice(0, 4),
    [state.projects]
  );

  // Upcoming events on selected day (defaults to Dec 21)
  const selectedIso = `2026-12-${String(selectedDay).padStart(2, "0")}`;
  const upcomingEvents = useMemo(() => {
    const dayEvents = state.events
      .filter((e) => e.date === selectedIso && e.status !== "Cancelled")
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
    const scheduled = dayEvents.filter((e) => e.status !== "Completed");
    return scheduled.length > 0 ? scheduled : dayEvents;
  }, [state.events, selectedIso]);

  // Days in Dec 2026 that have real user events
  const eventDays = useMemo(() => {
    const s = new Set<number>();
    for (const e of state.events) {
      if (e.date.startsWith("2026-12-")) {
        s.add(Number(e.date.slice(8, 10)));
      }
    }
    return s;
  }, [state.events]);

  // Monthly tasks tracker completion %
  const taskCompletionPct = useMemo(() => {
    const valid = state.tasks.filter((t) => t.status !== "Cancelled");
    if (valid.length === 0) return 0;
    const done = valid.filter((t) => t.status === "Completed").length;
    return Math.round((done / valid.length) * 100);
  }, [state.tasks]);

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const title = quickTask.trim();
    if (!title) return;
    addTask({
      title,
      description: "",
      date: TODAY_ISO,
      dueDate: TODAY_ISO,
      priority: "Medium",
      status: "To Do",
      category: "Daily Tasks",
      quadrant: "do",
    });
    setQuickTask("");
  };

  return (
    <div className="flex flex-col gap-4">
      {/* HEADER + XP LEVEL CARD */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mc-tag">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              {state.profile.tagline || "Build Your Own World"}
            </span>
            <span className="text-xs text-[var(--mc-muted)]">
              Bonjour {state.profile.firstName} · {nowTime || "21 déc. 2026"}
            </span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl mt-2 tracking-wider">
            MINDCRAFT · DÉCEMBRE 2026
          </h1>
        </div>

        {/* XP Gamification Card */}
        <PlannerBox
          title={`Niveau ${xpInfo.level}`}
          bandColor="lavender"
          className="w-full md:w-[270px] shrink-0"
        >
          <div className="mc-row border-t-0">
            <ProgressBar value={xpInfo.percent} color="var(--mc-xp)" />
            <span className="text-xs text-[var(--mc-muted)] whitespace-nowrap">
              {xpInfo.currentXp.toLocaleString("fr-FR")} /{" "}
              {xpInfo.nextLevelXp.toLocaleString("fr-FR")} XP
            </span>
          </div>
        </PlannerBox>
      </div>

      {/* 4 KPI CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => setActiveModule("goals")}
          className="text-left cursor-pointer"
        >
          <PlannerBox title="Goals met" bandColor="green" interactive>
            <div className="font-display text-2xl sm:text-[28px] text-center py-3">
              {goalsMet}
            </div>
          </PlannerBox>
        </button>

        <button
          type="button"
          onClick={() => setActiveModule("goals")}
          className="text-left cursor-pointer"
        >
          <PlannerBox title="Goals left" bandColor="pink" interactive>
            <div className="font-display text-2xl sm:text-[28px] text-center py-3">
              {goalsLeft}
            </div>
          </PlannerBox>
        </button>

        <button
          type="button"
          onClick={() => setActiveModule("tasks")}
          className="text-left cursor-pointer"
        >
          <PlannerBox title="Tâches à finir" bandColor="blue" interactive>
            <div className="font-display text-2xl sm:text-[28px] text-center py-3">
              {tasksRemaining}
            </div>
          </PlannerBox>
        </button>

        <button
          type="button"
          onClick={() => setActiveModule("routine")}
          className="text-left cursor-pointer"
        >
          <PlannerBox title="Habitudes du jour" bandColor="lavender" interactive>
            <div className="font-display text-2xl sm:text-[28px] text-center py-3">
              {habitsDoneToday}/{state.habits.length}
            </div>
          </PlannerBox>
        </button>
      </div>

      {/* MAIN TWO-COLUMN BENTO GRID (Option A Mockup Layout) */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_1.1fr] gap-4 items-start">
        {/* LEFT COLUMN */}
        <div className="flex flex-col gap-4">
          {/* DAILY ANALYSIS CHART */}
          <PlannerBox
            title="Daily analysis"
            bandColor="blue"
            bandRight={
              <span className="text-[10px] tracking-normal font-normal opacity-80">
                14 derniers jours
              </span>
            }
          >
            <div className="h-[165px] w-full p-2 pr-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={dailyAnalysisData}
                  margin={{ top: 8, right: 6, left: -24, bottom: 0 }}
                >
                  <CartesianGrid stroke="var(--mc-divider)" vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 10, fill: "var(--mc-muted)" }}
                    tickLine={false}
                    axisLine={false}
                    interval={2}
                  />
                  <YAxis
                    domain={[0, 100]}
                    ticks={[0, 50, 100]}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fontSize: 10, fill: "var(--mc-muted)" }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    formatter={(val: number) => [`${val}%`, "Régularité"]}
                    contentStyle={{
                      backgroundColor: "var(--mc-card)",
                      border: "2px solid var(--mc-border)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="pct"
                    stroke="var(--mc-chart-stroke)"
                    strokeWidth={3}
                    fill="var(--mc-chart-fill)"
                    fillOpacity={0.48}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </PlannerBox>

          {/* PROJETS ACTIFS */}
          <PlannerBox
            title="Projets actifs"
            bandColor="green"
            bandRight={
              <button
                type="button"
                onClick={() => setActiveModule("projects")}
                className="text-[11px] underline tracking-normal font-normal cursor-pointer"
              >
                Gérer
              </button>
            }
          >
            <div>
              {activeProjects.length === 0 ? (
                <div className="p-4 text-xs text-[var(--mc-muted)] text-center">
                  Aucun projet actif pour le moment.{" "}
                  <button
                    type="button"
                    onClick={() => setActiveModule("projects")}
                    className="underline font-bold text-[var(--mc-accent)] cursor-pointer"
                  >
                    Créer un projet
                  </button>
                </div>
              ) : (
                activeProjects.map((project, idx) => {
                  const prog = getProjectProgress(project);
                  return (
                    <div
                      key={project.id}
                      className={`mc-row ${idx === 0 ? "border-t-0" : ""}`}
                    >
                      <span className="w-[140px] sm:w-[175px] truncate font-bold">
                        {project.name}
                      </span>
                      <div className="flex-1 min-w-[60px]">
                        <ProgressBar value={prog} />
                      </div>
                      <span className="text-xs text-[var(--mc-muted)] shrink-0">
                        {project.status} ({prog}%)
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </PlannerBox>

          {/* PROCHAINEMENT */}
          <PlannerBox
            title={`Prochainement · ${selectedDay} déc.`}
            bandColor="blue"
            bandRight={
              <button
                type="button"
                onClick={() => setActiveModule("schedule")}
                className="text-[11px] underline tracking-normal font-normal cursor-pointer"
              >
                Agenda
              </button>
            }
          >
            <div>
              {upcomingEvents.length === 0 ? (
                <div className="p-4 text-xs text-[var(--mc-muted)] text-center">
                  Aucune activité planifiée pour le {selectedDay} décembre.
                </div>
              ) : (
                upcomingEvents.map((ev, idx) => (
                  <div
                    key={ev.id}
                    className={`mc-row ${idx === 0 ? "border-t-0" : ""}`}
                  >
                    <span className="font-bold">{ev.startTime}</span>
                    <span>· {ev.title}</span>
                    <span className="ml-auto text-xs text-[var(--mc-muted)]">
                      {getDurationMinutes(ev.startTime, ev.endTime)} min
                    </span>
                  </div>
                ))
              )}
            </div>
          </PlannerBox>
        </div>

        {/* RIGHT COLUMN */}
        <div className="flex flex-col gap-4">
          {/* MONTHLY TASKS TRACKER */}
          <PlannerBox
            title="Monthly tasks tracker"
            bandColor="green"
            bandRight={
              <span className="text-[11px] tracking-normal font-bold">
                {taskCompletionPct}%
              </span>
            }
          >
            <div className="px-3 py-2.5">
              <ProgressBar value={taskCompletionPct} />
            </div>

            <div className="max-h-[340px] overflow-y-auto">
              {state.tasks.length === 0 ? (
                <div className="p-5 text-xs text-[var(--mc-muted)] text-center">
                  Aucune tâche enregistrée. Ajoutez votre première tâche ci-dessous !
                </div>
              ) : (
                state.tasks.slice(0, 8).map((task) => {
                  const done = task.status === "Completed";
                  return (
                    <label
                      key={task.id}
                      className="mc-row cursor-pointer hover:bg-[var(--mc-card-hover)]"
                    >
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() => toggleTaskComplete(task.id)}
                        className="w-4 h-4 accent-[var(--mc-accent)] shrink-0 cursor-pointer"
                        aria-label={task.title}
                      />
                      <span
                        className={`flex-1 truncate ${
                          done ? "line-through text-[var(--mc-strike)]" : ""
                        }`}
                      >
                        {task.title}
                      </span>
                      <PriorityBadge priority={task.priority} />
                    </label>
                  );
                })
              )}
            </div>

            {/* Quick inline add */}
            <form
              onSubmit={handleQuickAdd}
              className="flex items-center gap-2 p-2.5 border-t border-[var(--mc-divider)] bg-[var(--mc-sidebar)]/40"
            >
              <input
                type="text"
                value={quickTask}
                onChange={(e) => setQuickTask(e.target.value)}
                placeholder="Ajouter une tâche rapide..."
                className="mc-input flex-1 py-1.5 text-xs"
                aria-label="Nouvelle tâche rapide"
              />
              <button type="submit" className="mc-btn mc-btn-primary py-1.5 px-3 text-xs">
                <Plus className="w-3.5 h-3.5" /> Ajouter
              </button>
            </form>
          </PlannerBox>

          {/* MINI CALENDAR DÉCEMBRE 2026 */}
          <PlannerBox
            title="Décembre 2026"
            bandColor="pink"
            bandRight={
              <span className="text-[10px] tracking-normal font-normal">
                Cliquez un jour
              </span>
            }
          >
            <div className="grid grid-cols-7 gap-1 p-3 text-center">
              {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
                <span key={i} className="text-xs text-[var(--mc-muted)] font-bold pb-1">
                  {d}
                </span>
              ))}
              {/* Dec 1 2026 is Tuesday -> 1 empty offset */}
              <span className="h-8" />
              {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                const isToday = day === 21;
                const isSelected = day === selectedDay;
                const hasEvent = eventDays.has(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`h-8 rounded-md text-xs flex items-center justify-center transition-all cursor-pointer ${
                      isToday
                        ? "bg-[var(--mc-accent)] text-[var(--mc-accent-fg)] font-bold"
                        : hasEvent
                        ? "bg-[var(--mc-band-pink)] text-[var(--mc-band-pink-fg)] font-bold"
                        : "hover:bg-[var(--mc-sidebar)]"
                    } ${isSelected && !isToday ? "ring-2 ring-[var(--mc-text)]" : ""}`}
                    aria-label={`${day} décembre 2026`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </PlannerBox>
        </div>
      </div>
    </div>
  );
}
