"use client";

import React, { useMemo, useState } from "react";
import { CalendarClock, Edit3, Plus, Search, Trash2 } from "lucide-react";
import { useMindCraft } from "@/store/MindCraftContext";
import { PlannerBox } from "@/components/ui/PlannerBox";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Modal } from "@/components/ui/Modal";
import { addDaysIso, formatDateFr, TODAY_ISO } from "@/lib/utils";
import type { EisenhowerQuadrant, PriorityLevel, Task, TaskStatus } from "@/types/mindcraft";

type TaskView = "all" | "today" | "week" | "month" | "overdue" | "completed";

const VIEW_TABS: { id: TaskView; label: string }[] = [
  { id: "all", label: "Toutes" },
  { id: "today", label: "Aujourd'hui" },
  { id: "week", label: "Cette semaine" },
  { id: "month", label: "Ce mois-ci" },
  { id: "overdue", label: "En retard" },
  { id: "completed", label: "Terminées" },
];

export function TasksModule() {
  const { state, addTask, updateTask, toggleTaskComplete, deleteTask } = useMindCraft();
  const [view, setView] = useState<TaskView>("all");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState<string>("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState(TODAY_ISO);
  const [priority, setPriority] = useState<PriorityLevel>("Medium");
  const [status, setStatus] = useState<TaskStatus>("To Do");
  const [category, setCategory] = useState("Daily Tasks");
  const [projectId, setProjectId] = useState("");
  const [goalId, setGoalId] = useState("");
  const [quadrant, setQuadrant] = useState<EisenhowerQuadrant>("do");

  const openCreate = () => {
    setEditingTask(null);
    setTitle("");
    setDescription("");
    setDueDate(TODAY_ISO);
    setPriority("Medium");
    setStatus("To Do");
    setCategory(state.settings.customCategories.tasks[0] || "Daily Tasks");
    setProjectId("");
    setGoalId("");
    setQuadrant("do");
    setModalOpen(true);
  };

  const openEdit = (t: Task) => {
    setEditingTask(t);
    setTitle(t.title);
    setDescription(t.description);
    setDueDate(t.dueDate);
    setPriority(t.priority);
    setStatus(t.status);
    setCategory(t.category);
    setProjectId(t.projectId || "");
    setGoalId(t.goalId || "");
    setQuadrant(t.quadrant);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      description: description.trim(),
      date: TODAY_ISO,
      dueDate,
      priority,
      status,
      category,
      projectId: projectId || undefined,
      goalId: goalId || undefined,
      quadrant,
    };
    if (editingTask) {
      updateTask(editingTask.id, payload);
    } else {
      addTask(payload);
    }
    setModalOpen(false);
  };

  const filteredTasks = useMemo(() => {
    const weekEnd = addDaysIso(TODAY_ISO, 7);
    return state.tasks.filter((t) => {
      if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
      if (categoryFilter !== "ALL" && t.category !== categoryFilter) return false;
      if (priorityFilter !== "ALL" && t.priority !== priorityFilter) return false;

      if (view === "today") return t.dueDate === TODAY_ISO && t.status !== "Completed";
      if (view === "week")
        return t.dueDate >= TODAY_ISO && t.dueDate <= weekEnd && t.status !== "Completed";
      if (view === "month") return t.dueDate.startsWith("2026-12");
      if (view === "overdue") return t.dueDate < TODAY_ISO && t.status !== "Completed";
      if (view === "completed") return t.status === "Completed";
      return true;
    });
  }, [state.tasks, view, search, categoryFilter, priorityFilter]);

  const doneCount = state.tasks.filter((t) => t.status === "Completed").length;
  const completionPct = state.tasks.length
    ? Math.round((doneCount / state.tasks.length) * 100)
    : 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="mc-tag">Monthly Tasks Tracker</span>
          <h1 className="font-display text-xl sm:text-2xl mt-2">TASKS</h1>
        </div>
        <button type="button" onClick={openCreate} className="mc-btn mc-btn-primary">
          <Plus className="w-4 h-4" /> Nouvelle tâche
        </button>
      </div>

      {/* View tabs */}
      <div className="flex flex-wrap gap-1.5">
        {VIEW_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setView(tab.id)}
            className={`mc-btn text-xs py-1.5 ${
              view === tab.id ? "mc-btn-primary" : "mc-btn-secondary"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filters bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--mc-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrer par titre..."
            className="mc-input w-full pl-9"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="mc-input"
          aria-label="Filtrer par catégorie"
        >
          <option value="ALL">Toutes les catégories</option>
          {state.settings.customCategories.tasks.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="mc-input"
          aria-label="Filtrer par priorité"
        >
          <option value="ALL">Toutes les priorités</option>
          <option value="Critical">Urgent (Critical)</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      {/* Main Tasks Tracker Box */}
      <PlannerBox
        title={`Liste des tâches (${filteredTasks.length})`}
        bandColor="green"
        bandRight={<span className="text-xs">{completionPct}% complété</span>}
      >
        <div className="px-3 py-2.5">
          <ProgressBar value={completionPct} />
        </div>

        {filteredTasks.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--mc-muted)]">
            Aucune tâche ne correspond à ces filtres.
          </div>
        ) : (
          <div className="divide-y divide-[var(--mc-divider)]">
            {filteredTasks.map((task) => {
              const done = task.status === "Completed";
              const proj = state.projects.find((p) => p.id === task.projectId);
              const overdue = task.dueDate < TODAY_ISO && !done;
              return (
                <div
                  key={task.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 px-3 py-2.5 hover:bg-[var(--mc-card-hover)]"
                >
                  <div className="flex items-start sm:items-center gap-2.5 flex-1 min-w-0">
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={() => toggleTaskComplete(task.id)}
                      className="w-4 h-4 mt-0.5 sm:mt-0 accent-[var(--mc-accent)] shrink-0 cursor-pointer"
                      aria-label={task.title}
                    />
                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-sm font-bold truncate ${
                          done ? "line-through text-[var(--mc-strike)]" : ""
                        }`}
                      >
                        {task.title}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--mc-muted)] mt-0.5">
                        <span>{task.category}</span>
                        <span>·</span>
                        <span className={overdue ? "text-[#B5645F] font-bold" : ""}>
                          Échéance : {formatDateFr(task.dueDate)}
                        </span>
                        {proj && (
                          <>
                            <span>·</span>
                            <span className="px-1.5 py-0.2 rounded bg-[var(--mc-sidebar)]">
                              {proj.name}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 self-end sm:self-center">
                    <PriorityBadge priority={task.priority} />
                    {!done && (
                      <button
                        type="button"
                        onClick={() =>
                          updateTask(task.id, { dueDate: addDaysIso(task.dueDate, 1) })
                        }
                        title="Reporter d'un jour"
                        aria-label="Reporter d'un jour"
                        className="p-2 rounded-lg hover:bg-[var(--mc-sidebar)] cursor-pointer"
                      >
                        <CalendarClock className="w-4 h-4 text-[var(--mc-muted)]" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(task)}
                      aria-label="Modifier la tâche"
                      className="p-2 rounded-lg hover:bg-[var(--mc-sidebar)] cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4 text-[var(--mc-muted)]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(task.id)}
                      aria-label="Supprimer la tâche"
                      className="p-2 rounded-lg hover:bg-[#F0A59B]/40 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 text-[#B5645F]" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </PlannerBox>

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? "Modifier la tâche" : "Nouvelle tâche"}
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
              placeholder="Ex : Terminer le TP Réseaux"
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
              <label className="block text-xs font-bold mb-1">Échéance</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mc-input w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Priorité</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="mc-input w-full"
              >
                <option value="Critical">Urgent (Critical)</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Catégorie</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mc-input w-full"
              >
                {state.settings.customCategories.tasks.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Statut</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="mc-input w-full"
              >
                <option value="To Do">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Projet associé</label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="mc-input w-full"
              >
                <option value="">Aucun</option>
                {state.projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Objectif associé</label>
              <select
                value={goalId}
                onChange={(e) => setGoalId(e.target.value)}
                className="mc-input w-full"
              >
                <option value="">Aucun</option>
                {state.goals.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Matrice d&apos;Eisenhower</label>
            <select
              value={quadrant}
              onChange={(e) => setQuadrant(e.target.value as EisenhowerQuadrant)}
              className="mc-input w-full"
            >
              <option value="do">Urgent & Important (Faire immédiatement)</option>
              <option value="schedule">Non urgent & Important (Planifier)</option>
              <option value="delegate">Urgent & Non important (Déléguer / limiter)</option>
              <option value="eliminate">Non urgent & Non important (Réduire / supprimer)</option>
            </select>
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
              Enregistrer
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={!!confirmDeleteId}
        onClose={() => setConfirmDeleteId(null)}
        title="Confirmer la suppression"
        bandColor="pink"
        maxWidth="max-w-sm"
      >
        <p className="text-sm mb-4">
          Voulez-vous vraiment supprimer cette tâche ? Cette action est irréversible.
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setConfirmDeleteId(null)}
            className="mc-btn mc-btn-secondary"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={() => {
              if (confirmDeleteId) deleteTask(confirmDeleteId);
              setConfirmDeleteId(null);
            }}
            className="mc-btn mc-btn-danger"
          >
            Supprimer
          </button>
        </div>
      </Modal>
    </div>
  );
}
