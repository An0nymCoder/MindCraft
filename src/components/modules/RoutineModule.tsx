"use client";

import React, { useMemo, useState } from "react";
import { Edit3, Flame, Plus, Trash2 } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useMindCraft } from "@/store/MindCraftContext";
import { PlannerBox } from "@/components/ui/PlannerBox";
import { Modal } from "@/components/ui/Modal";
import { getHabitStreak, TODAY_ISO } from "@/lib/utils";
import type { Habit, RoutineType } from "@/types/mindcraft";

const ROUTINE_TYPES: RoutineType[] = [
  "Morning Routine",
  "Evening Routine",
  "Study Routine",
  "Sport Routine",
  "Productivity Routine",
  "Personal Development Routine",
];

const WEEKS = [
  { label: "WEEK 1", days: [1, 2, 3, 4, 5, 6, 7], color: "bg-[#5C7A3C] text-white" },
  { label: "WEEK 2", days: [8, 9, 10, 11, 12, 13, 14], color: "bg-[#8FA673] text-[#2E3A24]" },
  { label: "WEEK 3", days: [15, 16, 17, 18, 19, 20, 21], color: "bg-[#BBD6A0] text-[#2E3A24]" },
  { label: "WEEK 4", days: [22, 23, 24, 25, 26, 27, 28, 29, 30, 31], color: "bg-[#E3B1AE] text-[#2E3A24]" },
];

export function RoutineModule() {
  const { state, toggleHabitDay, addHabit, updateHabit, deleteHabit } = useMindCraft();
  const [routineFilter, setRoutineFilter] = useState<string>("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [routineType, setRoutineType] = useState<RoutineType>("Morning Routine");
  const [preferredTime, setPreferredTime] = useState("08:00");
  const [durationMinutes, setDurationMinutes] = useState(30);

  const openCreateHabit = () => {
    setEditingHabit(null);
    setName("");
    setDescription("");
    setRoutineType("Morning Routine");
    setPreferredTime("08:00");
    setDurationMinutes(30);
    setModalOpen(true);
  };

  const openEditHabit = (h: Habit) => {
    setEditingHabit(h);
    setName(h.name);
    setDescription(h.description);
    setRoutineType(h.routineType);
    setPreferredTime(h.preferredTime);
    setDurationMinutes(h.durationMinutes);
    setModalOpen(true);
  };

  const visibleHabits = useMemo(
    () =>
      routineFilter === "ALL"
        ? state.habits
        : state.habits.filter((h) => h.routineType === routineFilter),
    [state.habits, routineFilter]
  );

  // Daily curve across days 1..21
  const curveData = useMemo(() => {
    const total = Math.max(1, state.habits.length);
    return Array.from({ length: 21 }, (_, idx) => {
      const day = idx + 1;
      const iso = `2026-12-${String(day).padStart(2, "0")}`;
      const done = state.habits.filter((h) => h.logs[iso] === "completed").length;
      return { day: `${day}`, pct: Math.round((done / total) * 100) };
    });
  }, [state.habits]);

  const overallRate = useMemo(() => {
    if (state.habits.length === 0) return 0;
    let totalDone = 0;
    const totalSlots = state.habits.length * 21;
    for (const h of state.habits) {
      for (let d = 1; d <= 21; d++) {
        const iso = `2026-12-${String(d).padStart(2, "0")}`;
        if (h.logs[iso] === "completed") totalDone++;
      }
    }
    return Math.round((totalDone / totalSlots) * 100);
  }, [state.habits]);

  const bestStreak = useMemo(
    () => Math.max(0, ...state.habits.map((h) => getHabitStreak(h, TODAY_ISO))),
    [state.habits]
  );

  const handleSaveHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload = {
      name: name.trim(),
      description: description.trim(),
      routineType,
      category: routineType.replace(" Routine", ""),
      preferredTime,
      frequency: "Quotidienne" as const,
      durationMinutes: Number(durationMinutes) || 20,
    };
    if (editingHabit) {
      updateHabit(editingHabit.id, payload);
    } else {
      addHabit(payload);
    }
    setEditingHabit(null);
    setName("");
    setDescription("");
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="mc-tag">Habit Tracker · Décembre 2026</span>
          <h1 className="font-display text-xl sm:text-2xl mt-2">MY ROUTINE</h1>
        </div>
        <button type="button" onClick={openCreateHabit} className="mc-btn mc-btn-primary">
          <Plus className="w-4 h-4" /> Nouvelle habitude
        </button>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <PlannerBox title="Taux de réalisation (Déc.)" bandColor="green">
          <div className="font-display text-2xl text-center py-3">{overallRate}%</div>
        </PlannerBox>
        <PlannerBox title="Meilleure série active" bandColor="pink">
          <div className="font-display text-2xl text-center py-3 flex items-center justify-center gap-2">
            <Flame className="w-5 h-5 text-[#B5645F]" /> {bestStreak} j
          </div>
        </PlannerBox>
        <PlannerBox title="Aujourd'hui (21 déc.)" bandColor="lavender">
          <div className="font-display text-2xl text-center py-3">
            {state.habits.filter((h) => h.logs[TODAY_ISO] === "completed").length} /{" "}
            {state.habits.length}
          </div>
        </PlannerBox>
      </div>

      {/* Daily Analysis Curve (inspired by img1.jpeg) */}
      <PlannerBox title="Daily Analysis — Courbe de régularité" bandColor="blue">
        <div className="h-[150px] w-full p-2 pr-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={curveData} margin={{ top: 8, right: 6, left: -24, bottom: 0 }}>
              <CartesianGrid stroke="var(--mc-divider)" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: "var(--mc-muted)" }} />
              <YAxis
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 10, fill: "var(--mc-muted)" }}
              />
              <Tooltip
                formatter={(v: number) => [`${v}%`, "Complété"]}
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
                strokeWidth={2.5}
                fill="var(--mc-chart-fill)"
                fillOpacity={0.45}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </PlannerBox>

      {/* Routine type filter pills */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setRoutineFilter("ALL")}
          className={`mc-btn text-xs py-1.5 ${
            routineFilter === "ALL" ? "mc-btn-primary" : "mc-btn-secondary"
          }`}
        >
          Toutes les routines
        </button>
        {ROUTINE_TYPES.map((rt) => (
          <button
            key={rt}
            type="button"
            onClick={() => setRoutineFilter(rt)}
            className={`mc-btn text-xs py-1.5 ${
              routineFilter === rt ? "mc-btn-primary" : "mc-btn-secondary"
            }`}
          >
            {rt.replace(" Routine", "")}
          </button>
        ))}
      </div>

      {/* 31-Day Spreadsheet Habit Grid (img1.jpeg homage!) */}
      <PlannerBox
        title="Grille mensuelle des habitudes — Décembre 2026"
        bandColor="green"
        bandRight={<span className="text-[10px]">Cliquez une case pour cocher</span>}
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs min-w-[920px]">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 bg-[var(--mc-sidebar)] text-left p-2.5 border-b border-r border-[var(--mc-border)] w-[210px]">
                  Habitude
                </th>
                <th className="bg-[var(--mc-sidebar)] p-2 border-b border-r border-[var(--mc-border)] text-center w-[64px]">
                  Série
                </th>
                {WEEKS.map((w) => (
                  <th
                    key={w.label}
                    colSpan={w.days.length}
                    className={`p-1.5 text-center font-bold tracking-wider border-b border-r border-[var(--mc-border)] ${w.color}`}
                  >
                    {w.label}
                  </th>
                ))}
              </tr>
              <tr className="bg-[var(--mc-card)]">
                <th className="sticky left-0 z-10 bg-[var(--mc-card)] border-b border-r border-[var(--mc-border)] p-1.5 text-left text-[11px] text-[var(--mc-muted)]">
                  Heure · Durée
                </th>
                <th className="border-b border-r border-[var(--mc-border)] p-1 text-center text-[10px] text-[var(--mc-muted)]">
                  Jours
                </th>
                {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                  <th
                    key={d}
                    className={`p-1 text-center border-b border-r border-[var(--mc-divider)] font-bold ${
                      d === 21 ? "bg-[var(--mc-accent)] text-[var(--mc-accent-fg)]" : ""
                    }`}
                  >
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleHabits.map((habit) => {
                const streak = getHabitStreak(habit, TODAY_ISO);
                return (
                  <tr
                    key={habit.id}
                    className="border-b border-[var(--mc-divider)] hover:bg-[var(--mc-card-hover)]"
                  >
                    <td className="sticky left-0 z-10 bg-[var(--mc-card)] p-2.5 border-r border-[var(--mc-border)]">
                      <div className="flex items-center justify-between gap-1">
                        <div className="min-w-0">
                          <div className="font-bold truncate">{habit.name}</div>
                          <div className="text-[10px] text-[var(--mc-muted)]">
                            {habit.preferredTime} · {habit.durationMinutes}m ·{" "}
                            {habit.routineType.replace(" Routine", "")}
                          </div>
                        </div>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditHabit(habit)}
                            aria-label={`Modifier ${habit.name}`}
                            className="p-1 rounded hover:bg-[var(--mc-sidebar)] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-[var(--mc-muted)]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteHabit(habit.id)}
                            aria-label={`Supprimer ${habit.name}`}
                            className="p-1 rounded hover:bg-[#F0A59B]/40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-[#B5645F]" />
                          </button>
                        </div>
                      </div>
                    </td>
                    <td className="p-1.5 text-center border-r border-[var(--mc-border)] font-bold">
                      {streak}🔥
                    </td>
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => {
                      const iso = `2026-12-${String(d).padStart(2, "0")}`;
                      const st = habit.logs[iso] ?? "none";
                      return (
                        <td
                          key={d}
                          className={`p-0.5 text-center border-r border-[var(--mc-divider)] ${
                            d === 21 ? "bg-[var(--mc-accent)]/15" : ""
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleHabitDay(habit.id, iso)}
                            aria-label={`${habit.name} le ${d} décembre`}
                            className={`w-6 h-6 rounded border text-[11px] font-bold transition-colors cursor-pointer ${
                              st === "completed"
                                ? "bg-[var(--mc-accent)] text-[var(--mc-accent-fg)] border-[var(--mc-accent)]"
                                : st === "skipped"
                                ? "bg-[#E3B1AE] text-[#2E3A24] border-[#B5645F]"
                                : "bg-[var(--mc-bg)] border-[var(--mc-border)] hover:border-[var(--mc-accent)]"
                            }`}
                          >
                            {st === "completed" ? "✓" : st === "skipped" ? "–" : ""}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </PlannerBox>

      {/* Add / Edit Habit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingHabit ? "Modifier l'habitude" : "Nouvelle habitude"}
        bandColor="lavender"
      >
        <form onSubmit={handleSaveHabit} className="flex flex-col gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Nom de l&apos;habitude *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mc-input w-full"
              placeholder="Ex : Méditation 10 min"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Description</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mc-input w-full"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Type de routine</label>
              <select
                value={routineType}
                onChange={(e) => setRoutineType(e.target.value as RoutineType)}
                className="mc-input w-full"
              >
                {ROUTINE_TYPES.map((rt) => (
                  <option key={rt} value={rt}>
                    {rt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Heure souhaitée</label>
              <input
                type="time"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                className="mc-input w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Durée (min)</label>
              <input
                type="number"
                min={5}
                max={240}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="mc-input w-full"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="mc-btn mc-btn-secondary"
            >
              Annuler
            </button>
            <button type="submit" className="mc-btn mc-btn-primary">
              {editingHabit ? "Enregistrer" : "Créer"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
