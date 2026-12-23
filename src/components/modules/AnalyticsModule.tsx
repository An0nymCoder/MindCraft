"use client";

import React, { useMemo } from "react";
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
import { useMindCraft } from "@/store/MindCraftContext";
import { PlannerBox } from "@/components/ui/PlannerBox";
import { ACTIVITY_CATEGORY_STYLES, getDurationMinutes } from "@/lib/utils";
import type { ActivityCategory } from "@/types/mindcraft";

const PIE_COLORS = ["#5C7A3C", "#B3CBE2", "#E3B1AE", "#C8BEE0", "#F2C46B", "#8FA673"];

export function AnalyticsModule() {
  const { state, getGoalProgress } = useMindCraft();

  // Task completion rate
  const taskStats = useMemo(() => {
    const valid = state.tasks.filter((t) => t.status !== "Cancelled");
    const done = valid.filter((t) => t.status === "Completed").length;
    return {
      total: valid.length,
      done,
      rate: valid.length ? Math.round((done / valid.length) * 100) : 0,
    };
  }, [state.tasks]);

  // Average goal progression
  const avgGoalProgress = useMemo(() => {
    if (state.goals.length === 0) return 0;
    const sum = state.goals.reduce((acc, g) => acc + getGoalProgress(g), 0);
    return Math.round(sum / state.goals.length);
  }, [state.goals, getGoalProgress]);

  // Habit consistency (Dec 1..21)
  const habitConsistency = useMemo(() => {
    if (state.habits.length === 0) return 0;
    let done = 0;
    for (const h of state.habits) {
      for (let d = 1; d <= 21; d++) {
        if (h.logs[`2026-12-${String(d).padStart(2, "0")}`] === "completed") done++;
      }
    }
    return Math.round((done / (state.habits.length * 21)) * 100);
  }, [state.habits]);

  // Time distribution by Schedule category (minutes -> hours)
  const timeByCategory = useMemo(() => {
    const acc: Record<string, number> = {};
    for (const ev of state.events) {
      if (ev.status === "Cancelled") continue;
      acc[ev.category] = (acc[ev.category] || 0) + getDurationMinutes(ev.startTime, ev.endTime);
    }
    return Object.entries(acc).map(([name, mins]) => ({
      name,
      hours: Number((mins / 60).toFixed(1)),
      color: ACTIVITY_CATEGORY_STYLES[name as ActivityCategory]?.hex || "#5C7A3C",
    }));
  }, [state.events]);

  // Projects by status
  const projectsByStatus = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of state.projects) {
      counts[p.status] = (counts[p.status] || 0) + 1;
    }
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [state.projects]);

  // Goals progression chart
  const goalsChartData = useMemo(
    () =>
      state.goals.slice(0, 6).map((g) => ({
        name: g.title.length > 18 ? g.title.slice(0, 18) + "…" : g.title,
        progress: getGoalProgress(g),
      })),
    [state.goals, getGoalProgress]
  );

  return (
    <div className="flex flex-col gap-4">
      <div>
        <span className="mc-tag">Statistiques calculées sur vos données réelles</span>
        <h1 className="font-display text-xl sm:text-2xl mt-2">ANALYTICS</h1>
      </div>

      {/* 4 Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <PlannerBox title="Taux tâches" bandColor="green">
          <div className="font-display text-2xl text-center py-3">{taskStats.rate}%</div>
        </PlannerBox>
        <PlannerBox title="Progression objectifs" bandColor="blue">
          <div className="font-display text-2xl text-center py-3">{avgGoalProgress}%</div>
        </PlannerBox>
        <PlannerBox title="Régularité routines" bandColor="lavender">
          <div className="font-display text-2xl text-center py-3">{habitConsistency}%</div>
        </PlannerBox>
        <PlannerBox title="Projets terminés" bandColor="pink">
          <div className="font-display text-2xl text-center py-3">
            {state.projects.filter((p) => p.status === "Completed").length}
          </div>
        </PlannerBox>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PlannerBox title="Répartition du temps planifié (heures)" bandColor="blue">
          <div className="h-[240px] w-full p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeByCategory} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="var(--mc-divider)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--mc-muted)" }} />
                <YAxis tick={{ fontSize: 11, fill: "var(--mc-muted)" }} />
                <Tooltip
                  formatter={(v: number) => [`${v} h`, "Durée"]}
                  contentStyle={{
                    backgroundColor: "var(--mc-card)",
                    border: "2px solid var(--mc-border)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="hours" radius={[6, 6, 0, 0]}>
                  {timeByCategory.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </PlannerBox>

        <PlannerBox title="Répartition des projets par statut" bandColor="pink">
          <div className="h-[240px] w-full p-3 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={projectsByStatus}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={78}
                  label={({ name, value }) => `${name} (${value})`}
                >
                  {projectsByStatus.map((_, idx) => (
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
          </div>
        </PlannerBox>
      </div>

      {/* Goals Progress Bar Chart */}
      <PlannerBox title="Avancement des objectifs clés (%)" bandColor="green">
        <div className="h-[240px] w-full p-3">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={goalsChartData}
              layout="vertical"
              margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
            >
              <CartesianGrid stroke="var(--mc-divider)" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: "var(--mc-muted)" }} />
              <YAxis
                type="category"
                dataKey="name"
                width={140}
                tick={{ fontSize: 11, fill: "var(--mc-text)" }}
              />
              <Tooltip
                formatter={(v: number) => [`${v}%`, "Progression"]}
                contentStyle={{
                  backgroundColor: "var(--mc-card)",
                  border: "2px solid var(--mc-border)",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="progress" fill="#5C7A3C" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </PlannerBox>

      {/* Auto-generated summary */}
      <PlannerBox title="Bilan automatique — Décembre 2026" bandColor="lavender">
        <div className="p-4 text-xs sm:text-sm space-y-2 leading-relaxed">
          <p>
            • <strong>Exécution :</strong> Vous avez accompli{" "}
            <strong>
              {taskStats.done}/{taskStats.total}
            </strong>{" "}
            tâches ({taskStats.rate}%) et maintenez une régularité de{" "}
            <strong>{habitConsistency}%</strong> sur vos routines quotidiennes.
          </p>
          <p>
            • <strong>Direction :</strong> Vos {state.goals.length} objectifs affichent une
            progression moyenne de <strong>{avgGoalProgress}%</strong>, avec{" "}
            <strong>{state.projects.filter((p) => p.status === "In Progress").length}</strong>{" "}
            projets actifs en parallèle.
          </p>
          <p>
            • <strong>Recommandation :</strong> Priorisez vos tâches du quadrant Q1 (Urgent &
            Important) pour faire passer votre taux d&apos;accomplissement au-dessus de 70%.
          </p>
        </div>
      </PlannerBox>
    </div>
  );
}
