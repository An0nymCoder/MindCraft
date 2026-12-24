"use client";

import React, { useMemo, useState } from "react";
import { Edit3, LayoutGrid, List, Plus, Trash2 } from "lucide-react";
import { useMindCraft } from "@/store/MindCraftContext";
import { PlannerBox } from "@/components/ui/PlannerBox";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Modal } from "@/components/ui/Modal";
import { formatDateFr, TODAY_ISO } from "@/lib/utils";
import type { PriorityLevel, Project, ProjectStatus } from "@/types/mindcraft";

const STATUSES: ProjectStatus[] = [
  "Idea",
  "Planned",
  "In Progress",
  "On Hold",
  "Completed",
  "Cancelled",
];

export function ProjectsModule() {
  const { state, addProject, updateProject, deleteProject, getProjectProgress } = useMindCraft();
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  // Create form
  const [name, setName] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [vision, setVision] = useState("");
  const [category, setCategory] = useState("Développement logiciel");
  const [status, setStatus] = useState<ProjectStatus>("Planned");
  const [priority, setPriority] = useState<PriorityLevel>("High");
  const [dueDate, setDueDate] = useState("2027-03-31");
  const [benefitsInput, setBenefitsInput] = useState("Acquisition de compétences, Portfolio");

  const filtered = useMemo(
    () =>
      statusFilter === "ALL"
        ? state.projects
        : state.projects.filter((p) => p.status === statusFilter),
    [state.projects, statusFilter]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addProject({
      name: name.trim(),
      shortDescription: shortDescription.trim(),
      vision: vision.trim(),
      category,
      status,
      priority,
      progress: status === "Completed" ? 100 : 0,
      autoProgress: false,
      startDate: TODAY_ISO,
      dueDate,
      benefits: benefitsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      expectedResults: "",
      realContributions: "",
      resources: [],
      notes: "",
    });
    setName("");
    setShortDescription("");
    setVision("");
    setCreateOpen(false);
  };

  const activeDetail = selectedProject
    ? state.projects.find((p) => p.id === selectedProject.id) || null
    : null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="mc-tag">Gestion centralisée des projets</span>
          <h1 className="font-display text-xl sm:text-2xl mt-2">PROJECTS</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border-2 border-[var(--mc-border)] overflow-hidden">
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              aria-label="Vue cartes"
              className={`p-2 cursor-pointer ${
                viewMode === "cards"
                  ? "bg-[var(--mc-accent)] text-[var(--mc-accent-fg)]"
                  : "bg-[var(--mc-card)]"
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-label="Vue tableau"
              className={`p-2 cursor-pointer ${
                viewMode === "table"
                  ? "bg-[var(--mc-accent)] text-[var(--mc-accent-fg)]"
                  : "bg-[var(--mc-card)]"
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          <button type="button" onClick={() => setCreateOpen(true)} className="mc-btn mc-btn-primary">
            <Plus className="w-4 h-4" /> Nouveau projet
          </button>
        </div>
      </div>

      {/* Status filters */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setStatusFilter("ALL")}
          className={`mc-btn text-xs py-1.5 ${
            statusFilter === "ALL" ? "mc-btn-primary" : "mc-btn-secondary"
          }`}
        >
          Tous ({state.projects.length})
        </button>
        {STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`mc-btn text-xs py-1.5 ${
              statusFilter === st ? "mc-btn-primary" : "mc-btn-secondary"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* CARDS VIEW */}
      {viewMode === "cards" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((proj) => {
            const prog = getProjectProgress(proj);
            const linkedTasks = state.tasks.filter((t) => t.projectId === proj.id);
            const band =
              proj.status === "Completed"
                ? "green"
                : proj.status === "In Progress"
                ? "blue"
                : proj.status === "On Hold"
                ? "pink"
                : "lavender";

            return (
              <PlannerBox
                key={proj.id}
                title={proj.name}
                bandColor={band}
                bandRight={<span className="text-[10px]">{proj.status}</span>}
                interactive
              >
                <div className="p-4 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs px-2 py-0.5 rounded bg-[var(--mc-sidebar)] border border-[var(--mc-border)]">
                      {proj.category}
                    </span>
                    <PriorityBadge priority={proj.priority} />
                  </div>

                  <p className="text-xs text-[var(--mc-muted)] leading-relaxed">
                    {proj.shortDescription}
                  </p>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-bold">Progression</span>
                      <span>
                        {prog}% {proj.autoProgress ? "(auto)" : "(manuel)"}
                      </span>
                    </div>
                    <ProgressBar value={prog} />
                  </div>

                  {proj.benefits.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {proj.benefits.map((b) => (
                        <span
                          key={b}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--mc-bg)] border border-[var(--mc-border)]"
                        >
                          ✦ {b}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-[var(--mc-divider)] text-xs text-[var(--mc-muted)]">
                    <span>
                      Échéance : <strong>{formatDateFr(proj.dueDate)}</strong> · {linkedTasks.length}{" "}
                      tâche(s)
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(proj)}
                        aria-label={`Modifier ${proj.name}`}
                        className="mc-btn mc-btn-secondary py-1 px-2.5 text-xs min-h-[32px]"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Supprimer le projet « ${proj.name} » ?`)) {
                            deleteProject(proj.id);
                          }
                        }}
                        aria-label={`Supprimer ${proj.name}`}
                        className="p-1.5 rounded-lg hover:bg-[#F0A59B]/40 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 text-[#B5645F]" />
                      </button>
                    </div>
                  </div>
                </div>
              </PlannerBox>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <PlannerBox title="Tableau des projets" bandColor="green">
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse min-w-[680px]">
              <thead>
                <tr className="bg-[var(--mc-sidebar)] text-left border-b border-[var(--mc-border)]">
                  <th className="p-2.5">Projet</th>
                  <th className="p-2.5">Catégorie</th>
                  <th className="p-2.5">Statut</th>
                  <th className="p-2.5">Priorité</th>
                  <th className="p-2.5">Progression</th>
                  <th className="p-2.5">Échéance</th>
                  <th className="p-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--mc-divider)]">
                {filtered.map((proj) => {
                  const prog = getProjectProgress(proj);
                  return (
                    <tr key={proj.id} className="hover:bg-[var(--mc-card-hover)]">
                      <td className="p-2.5 font-bold">{proj.name}</td>
                      <td className="p-2.5">{proj.category}</td>
                      <td className="p-2.5">{proj.status}</td>
                      <td className="p-2.5">
                        <PriorityBadge priority={proj.priority} />
                      </td>
                      <td className="p-2.5 w-[140px]">
                        <div className="flex items-center gap-2">
                          <ProgressBar value={prog} />
                          <span>{prog}%</span>
                        </div>
                      </td>
                      <td className="p-2.5">{formatDateFr(proj.dueDate)}</td>
                      <td className="p-2.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setSelectedProject(proj)}
                            aria-label={`Modifier ${proj.name}`}
                            className="p-1.5 rounded hover:bg-[var(--mc-sidebar)] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-[var(--mc-muted)]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Supprimer le projet « ${proj.name} » ?`)) {
                                deleteProject(proj.id);
                              }
                            }}
                            aria-label={`Supprimer ${proj.name}`}
                            className="p-1.5 rounded hover:bg-[#F0A59B]/40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-[#B5645F]" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </PlannerBox>
      )}

      {/* Detailed Project Sheet Modal */}
      <Modal
        open={!!activeDetail}
        onClose={() => setSelectedProject(null)}
        title={activeDetail ? `Fiche Projet · ${activeDetail.name}` : ""}
        bandColor="green"
        maxWidth="max-w-2xl"
      >
        {activeDetail && (
          <div className="flex flex-col gap-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Nom du projet</label>
                <input
                  value={activeDetail.name}
                  onChange={(e) => updateProject(activeDetail.id, { name: e.target.value })}
                  className="mc-input w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Catégorie</label>
                <select
                  value={activeDetail.category}
                  onChange={(e) => updateProject(activeDetail.id, { category: e.target.value })}
                  className="mc-input w-full"
                >
                  {state.settings.customCategories.projects.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Description courte</label>
                <input
                  value={activeDetail.shortDescription}
                  onChange={(e) =>
                    updateProject(activeDetail.id, { shortDescription: e.target.value })
                  }
                  className="mc-input w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Échéance</label>
                <input
                  type="date"
                  value={activeDetail.dueDate}
                  onChange={(e) => updateProject(activeDetail.id, { dueDate: e.target.value })}
                  className="mc-input w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Statut</label>
                <select
                  value={activeDetail.status}
                  onChange={(e) =>
                    updateProject(activeDetail.id, { status: e.target.value as ProjectStatus })
                  }
                  className="mc-input w-full"
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Priorité</label>
                <select
                  value={activeDetail.priority}
                  onChange={(e) =>
                    updateProject(activeDetail.id, { priority: e.target.value as PriorityLevel })
                  }
                  className="mc-input w-full"
                >
                  <option value="Critical">Urgent</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>

            {/* Auto vs Manual Progress */}
            <div className="p-3 rounded-lg bg-[var(--mc-bg)] border border-[var(--mc-border)] flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold">
                  Progression : {getProjectProgress(activeDetail)}%
                </span>
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeDetail.autoProgress}
                    onChange={(e) =>
                      updateProject(activeDetail.id, { autoProgress: e.target.checked })
                    }
                    className="accent-[var(--mc-accent)]"
                  />
                  Calcul automatique depuis les tâches
                </label>
              </div>
              {!activeDetail.autoProgress && (
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={activeDetail.progress}
                  onChange={(e) =>
                    updateProject(activeDetail.id, { progress: Number(e.target.value) })
                  }
                  className="w-full accent-[var(--mc-accent)]"
                />
              )}
              <ProgressBar value={getProjectProgress(activeDetail)} />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Vision</label>
              <textarea
                rows={2}
                value={activeDetail.vision}
                onChange={(e) => updateProject(activeDetail.id, { vision: e.target.value })}
                className="mc-input w-full"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Résultats attendus</label>
                <textarea
                  rows={2}
                  value={activeDetail.expectedResults}
                  onChange={(e) =>
                    updateProject(activeDetail.id, { expectedResults: e.target.value })
                  }
                  className="mc-input w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Apports réels</label>
                <textarea
                  rows={2}
                  value={activeDetail.realContributions}
                  onChange={(e) =>
                    updateProject(activeDetail.id, { realContributions: e.target.value })
                  }
                  className="mc-input w-full"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Notes</label>
              <textarea
                rows={2}
                value={activeDetail.notes}
                onChange={(e) => updateProject(activeDetail.id, { notes: e.target.value })}
                className="mc-input w-full"
              />
            </div>

            {/* Linked tasks */}
            <div>
              <div className="text-xs font-bold mb-1.5">Tâches associées</div>
              <div className="border border-[var(--mc-border)] rounded-lg divide-y divide-[var(--mc-divider)]">
                {state.tasks.filter((t) => t.projectId === activeDetail.id).length === 0 ? (
                  <div className="p-3 text-xs text-[var(--mc-muted)]">
                    Aucune tâche liée à ce projet.
                  </div>
                ) : (
                  state.tasks
                    .filter((t) => t.projectId === activeDetail.id)
                    .map((t) => (
                      <div key={t.id} className="px-3 py-2 flex items-center justify-between text-xs">
                        <span className={t.status === "Completed" ? "line-through opacity-60" : ""}>
                          {t.title}
                        </span>
                        <PriorityBadge priority={t.priority} />
                      </div>
                    ))
                )}
              </div>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-[var(--mc-divider)]">
              <button
                type="button"
                onClick={() => {
                  deleteProject(activeDetail.id);
                  setSelectedProject(null);
                }}
                className="mc-btn mc-btn-danger text-xs"
              >
                <Trash2 className="w-3.5 h-3.5" /> Supprimer
              </button>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="mc-btn mc-btn-primary text-xs"
              >
                Fermer
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Project Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Nouveau projet"
        bandColor="green"
      >
        <form onSubmit={handleCreate} className="flex flex-col gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Nom du projet *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mc-input w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Description courte</label>
            <textarea
              rows={2}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="mc-input w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Vision</label>
            <input
              value={vision}
              onChange={(e) => setVision(e.target.value)}
              className="mc-input w-full"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Catégorie</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mc-input w-full"
              >
                {state.settings.customCategories.projects.map((c) => (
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
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="mc-input w-full"
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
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
              <label className="block text-xs font-bold mb-1">Échéance</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mc-input w-full"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">
              Apports attendus (séparés par des virgules)
            </label>
            <input
              value={benefitsInput}
              onChange={(e) => setBenefitsInput(e.target.value)}
              className="mc-input w-full"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="mc-btn mc-btn-secondary"
            >
              Annuler
            </button>
            <button type="submit" className="mc-btn mc-btn-primary">
              Créer le projet
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
