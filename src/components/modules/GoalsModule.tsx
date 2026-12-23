"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, ChevronRight, Edit3, Plus, Trash2 } from "lucide-react";
import { useMindCraft } from "@/store/MindCraftContext";
import { PlannerBox } from "@/components/ui/PlannerBox";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Modal } from "@/components/ui/Modal";
import { formatDateFr, TODAY_ISO } from "@/lib/utils";
import type { Goal, GoalLevel, PriorityLevel } from "@/types/mindcraft";

const LEVEL_META: Record<GoalLevel, { label: string; band: "green" | "blue" | "lavender" }> = {
  annual: { label: "Objectifs Annuels", band: "green" },
  monthly: { label: "Objectifs Mensuels", band: "blue" },
  weekly: { label: "Objectifs Hebdomadaires", band: "lavender" },
};

export function GoalsModule() {
  const { state, addGoal, updateGoal, deleteGoal, getGoalProgress } = useMindCraft();
  const [domainFilter, setDomainFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [domain, setDomain] = useState("Projets");
  const [level, setLevel] = useState<GoalLevel>("monthly");
  const [parentId, setParentId] = useState("");
  const [dueDate, setDueDate] = useState("2026-12-31");
  const [priority, setPriority] = useState<PriorityLevel>("High");
  const [successIndicator, setSuccessIndicator] = useState("");

  const openCreateGoal = () => {
    setEditingGoal(null);
    setTitle("");
    setDescription("");
    setDomain("Projets");
    setLevel("monthly");
    setParentId("");
    setDueDate("2026-12-31");
    setPriority("High");
    setSuccessIndicator("");
    setModalOpen(true);
  };

  const openEditGoal = (g: Goal) => {
    setEditingGoal(g);
    setTitle(g.title);
    setDescription(g.description);
    setDomain(g.domain);
    setLevel(g.level);
    setParentId(g.parentId || "");
    setDueDate(g.dueDate);
    setPriority(g.priority);
    setSuccessIndicator(g.successIndicator);
    setModalOpen(true);
  };

  const filteredGoals = useMemo(
    () =>
      domainFilter === "ALL"
        ? state.goals
        : state.goals.filter((g) => g.domain === domainFilter),
    [state.goals, domainFilter]
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      description: description.trim(),
      domain,
      level,
      parentId: parentId || undefined,
      dueDate,
      priority,
      expectedOutcome: description.trim(),
      successIndicator: successIndicator.trim() || "100% accompli",
    };
    if (editingGoal) {
      updateGoal(editingGoal.id, payload);
    } else {
      addGoal({
        ...payload,
        startDate: TODAY_ISO,
        progress: 0,
        autoProgress: false,
        status: "In Progress",
      });
    }
    setEditingGoal(null);
    setTitle("");
    setDescription("");
    setSuccessIndicator("");
    setModalOpen(false);
  };

  const renderGoalCard = (goal: Goal) => {
    const prog = getGoalProgress(goal);
    const parent = state.goals.find((g) => g.id === goal.parentId);
    const children = state.goals.filter((g) => g.parentId === goal.id);
    const isDone = goal.status === "Completed" || prog >= 100;

    return (
      <div
        key={goal.id}
        className="p-3.5 border-t border-[var(--mc-divider)] first:border-t-0 flex flex-col gap-2 hover:bg-[var(--mc-card-hover)]"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            {parent && (
              <div className="text-[11px] text-[var(--mc-muted)] flex items-center gap-1 mb-0.5">
                <span className="truncate">{parent.title}</span>
                <ChevronRight className="w-3 h-3 shrink-0" />
              </div>
            )}
            <div className="font-bold text-sm flex items-center gap-2">
              {isDone && <CheckCircle2 className="w-4 h-4 text-[var(--mc-accent)] shrink-0" />}
              <span>{goal.title}</span>
            </div>
            {goal.description && (
              <p className="text-xs text-[var(--mc-muted)] mt-0.5">{goal.description}</p>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] px-2 py-0.5 rounded bg-[var(--mc-sidebar)] border border-[var(--mc-border)]">
              {goal.domain}
            </span>
            <PriorityBadge priority={goal.priority} />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="flex-1 flex items-center gap-2.5">
            <ProgressBar value={prog} />
            <span className="text-xs font-bold w-10 text-right">{prog}%</span>
          </div>

          {!goal.autoProgress && (
            <input
              type="range"
              min={0}
              max={100}
              value={goal.progress}
              onChange={(e) => {
                const v = Number(e.target.value);
                updateGoal(goal.id, {
                  progress: v,
                  status: v === 100 ? "Completed" : "In Progress",
                });
              }}
              aria-label={`Progression de ${goal.title}`}
              className="w-28 accent-[var(--mc-accent)]"
            />
          )}

          <div className="flex items-center gap-2 text-[11px] text-[var(--mc-muted)]">
            <span>Éch. {formatDateFr(goal.dueDate)}</span>
            {children.length > 0 && <span>· {children.length} sous-obj.</span>}
            <button
              type="button"
              onClick={() => openEditGoal(goal)}
              aria-label="Modifier l'objectif"
              className="p-1 rounded hover:bg-[var(--mc-sidebar)] cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-[var(--mc-muted)]" />
            </button>
            <button
              type="button"
              onClick={() => deleteGoal(goal.id)}
              aria-label="Supprimer l'objectif"
              className="p-1 rounded hover:bg-[#F0A59B]/40 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-[#B5645F]" />
            </button>
          </div>
        </div>

        {goal.successIndicator && (
          <div className="text-[11px] text-[var(--mc-muted)]">
            🎯 Indicateur : <strong>{goal.successIndicator}</strong>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="mc-tag">Hiérarchie Annuel → Mensuel → Hebdomadaire</span>
          <h1 className="font-display text-xl sm:text-2xl mt-2">GOALS</h1>
        </div>
        <button type="button" onClick={openCreateGoal} className="mc-btn mc-btn-primary">
          <Plus className="w-4 h-4" /> Nouvel objectif
        </button>
      </div>

      {/* Domain filters */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setDomainFilter("ALL")}
          className={`mc-btn text-xs py-1.5 ${
            domainFilter === "ALL" ? "mc-btn-primary" : "mc-btn-secondary"
          }`}
        >
          Tous les domaines
        </button>
        {state.settings.customCategories.goalDomains.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDomainFilter(d)}
            className={`mc-btn text-xs py-1.5 ${
              domainFilter === d ? "mc-btn-primary" : "mc-btn-secondary"
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      {/* 3 Hierarchical Tiers */}
      {(["annual", "monthly", "weekly"] as GoalLevel[]).map((lvl) => {
        const list = filteredGoals.filter((g) => g.level === lvl);
        return (
          <PlannerBox
            key={lvl}
            title={`${LEVEL_META[lvl].label} (${list.length})`}
            bandColor={LEVEL_META[lvl].band}
          >
            {list.length === 0 ? (
              <div className="p-5 text-xs text-[var(--mc-muted)] text-center">
                Aucun objectif à ce niveau pour le filtre actuel.
              </div>
            ) : (
              <div>{list.map(renderGoalCard)}</div>
            )}
          </PlannerBox>
        );
      })}

      {/* Add / Edit Goal Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingGoal ? "Modifier l'objectif" : "Créer un objectif"}
        bandColor="green"
      >
        <form onSubmit={handleSave} className="flex flex-col gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Titre *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mc-input w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mc-input w-full"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Niveau temporel</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as GoalLevel)}
                className="mc-input w-full"
              >
                <option value="annual">Annuel</option>
                <option value="monthly">Mensuel</option>
                <option value="weekly">Hebdomadaire</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Domaine</label>
              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="mc-input w-full"
              >
                {state.settings.customCategories.goalDomains.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Objectif parent</label>
              <select
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className="mc-input w-full"
              >
                <option value="">Aucun</option>
                {state.goals
                  .filter((g) => g.level !== "weekly")
                  .map((g) => (
                    <option key={g.id} value={g.id}>
                      [{g.level}] {g.title}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Échéance</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mc-input w-full"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Priorité</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="mc-input w-full"
              >
                <option value="Critical">Urgent</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Indicateur de réussite</label>
              <input
                value={successIndicator}
                onChange={(e) => setSuccessIndicator(e.target.value)}
                className="mc-input w-full"
                placeholder="Ex : Note >= 16/20"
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
              {editingGoal ? "Enregistrer" : "Créer"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
