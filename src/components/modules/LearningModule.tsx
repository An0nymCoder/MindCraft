"use client";

import React, { useMemo, useState } from "react";
import { CalendarPlus, Edit3, GraduationCap, Plus, Trash2, X } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useMindCraft } from "@/store/MindCraftContext";
import { PlannerBox } from "@/components/ui/PlannerBox";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Modal } from "@/components/ui/Modal";
import { formatDateFr } from "@/lib/utils";
import type { Course } from "@/types/mindcraft";

export function LearningModule() {
  const { state, addCourse, updateCourse, deleteCourse } = useMindCraft();

  // Course modal (add/edit course info only)
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [instructor, setInstructor] = useState("");
  const [workload, setWorkload] = useState<string>("");

  // Dedicated Grade modal (+ Ajouter une note)
  const [gradeModalOpen, setGradeModalOpen] = useState(false);
  const [gradeCourseId, setGradeCourseId] = useState("");
  const [currentGrade, setCurrentGrade] = useState("");
  const [targetGrade, setTargetGrade] = useState("");

  // Dedicated Exam modal (+ Ajouter un examen)
  const [examModalOpen, setExamModalOpen] = useState(false);
  const [examCourseId, setExamCourseId] = useState("");
  const [nextAssignment, setNextAssignment] = useState("");
  const [nextDeadline, setNextDeadline] = useState("");

  const openCreateCourse = () => {
    setEditingCourse(null);
    setName("");
    setCode("");
    setInstructor("");
    setWorkload("");
    setCourseModalOpen(true);
  };

  const openEditCourse = (c: Course) => {
    setEditingCourse(c);
    setName(c.name);
    setCode(c.code);
    setInstructor(c.instructor);
    setWorkload(c.workloadHoursPerWeek ? String(c.workloadHoursPerWeek) : "");
    setCourseModalOpen(true);
  };

  const openGradeModal = (course?: Course) => {
    const target = course ?? state.courses[0];
    setGradeCourseId(target?.id || "");
    setCurrentGrade(target?.currentGrade != null ? String(target.currentGrade) : "");
    setTargetGrade(target?.targetGrade != null ? String(target.targetGrade) : "");
    setGradeModalOpen(true);
  };

  const openExamModal = (course?: Course) => {
    const target = course ?? state.courses[0];
    setExamCourseId(target?.id || "");
    setNextAssignment(target?.nextAssignment || "");
    setNextDeadline(target?.nextDeadline || "");
    setExamModalOpen(true);
  };

  const gradedCourses = useMemo(
    () => state.courses.filter((c) => c.currentGrade != null && !Number.isNaN(c.currentGrade)),
    [state.courses]
  );
  const targetCourses = useMemo(
    () => state.courses.filter((c) => c.targetGrade != null && !Number.isNaN(c.targetGrade)),
    [state.courses]
  );
  const upcomingCourses = useMemo(
    () =>
      state.courses
        .filter((c) => Boolean(c.nextAssignment?.trim() || c.nextDeadline?.trim()))
        .sort((a, b) => (a.nextDeadline || "9999").localeCompare(b.nextDeadline || "9999")),
    [state.courses]
  );

  const avgGrade = gradedCourses.length
    ? `${(
        gradedCourses.reduce((acc, c) => acc + (c.currentGrade ?? 0), 0) / gradedCourses.length
      ).toFixed(1)}/20`
    : "—";

  const avgTarget = targetCourses.length
    ? `${(
        targetCourses.reduce((acc, c) => acc + (c.targetGrade ?? 0), 0) / targetCourses.length
      ).toFixed(1)}/20`
    : "—";

  const totalWorkload = state.courses.reduce((acc, c) => acc + (c.workloadHoursPerWeek || 0), 0);

  const handleSaveCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const parsedWorkload =
      workload.trim() !== "" && !Number.isNaN(Number(workload)) ? Number(workload) : 0;

    if (editingCourse) {
      updateCourse(editingCourse.id, {
        name: name.trim(),
        code: code.trim() || editingCourse.code,
        instructor: instructor.trim(),
        workloadHoursPerWeek: parsedWorkload,
      });
    } else {
      addCourse({
        name: name.trim(),
        code: code.trim() || `MAT-${state.courses.length + 1}`,
        instructor: instructor.trim(),
        workloadHoursPerWeek: parsedWorkload,
        progress: 0,
        currentGrade: null,
        targetGrade: null,
        nextAssignment: "",
        nextDeadline: "",
        color: "#5C7A3C",
      });
    }
    setEditingCourse(null);
    setCourseModalOpen(false);
  };

  const handleSaveGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradeCourseId) return;
    const parsedCurrent =
      currentGrade.trim() !== "" && !Number.isNaN(Number(currentGrade))
        ? Number(currentGrade)
        : null;
    const parsedTarget =
      targetGrade.trim() !== "" && !Number.isNaN(Number(targetGrade))
        ? Number(targetGrade)
        : null;
    updateCourse(gradeCourseId, {
      currentGrade: parsedCurrent,
      targetGrade: parsedTarget,
    });
    setGradeModalOpen(false);
  };

  const handleSaveExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examCourseId) return;
    updateCourse(examCourseId, {
      nextAssignment: nextAssignment.trim(),
      nextDeadline: nextDeadline.trim(),
    });
    setExamModalOpen(false);
  };

  const handleSelectGradeCourse = (id: string) => {
    setGradeCourseId(id);
    const c = state.courses.find((x) => x.id === id);
    setCurrentGrade(c?.currentGrade != null ? String(c.currentGrade) : "");
    setTargetGrade(c?.targetGrade != null ? String(c.targetGrade) : "");
  };

  const handleSelectExamCourse = (id: string) => {
    setExamCourseId(id);
    const c = state.courses.find((x) => x.id === id);
    setNextAssignment(c?.nextAssignment || "");
    setNextDeadline(c?.nextDeadline || "");
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="mc-tag">Academic &amp; Learning Dashboard · 2026–2027</span>
          <h1 className="font-display text-xl sm:text-2xl mt-2">LEARNING</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={openCreateCourse} className="mc-btn mc-btn-primary text-xs">
            <Plus className="w-4 h-4" /> Cours
          </button>
          <button
            type="button"
            disabled={state.courses.length === 0}
            onClick={() => openGradeModal()}
            className="mc-btn mc-btn-secondary text-xs disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> Note
          </button>
          <button
            type="button"
            disabled={state.courses.length === 0}
            onClick={() => openExamModal()}
            className="mc-btn mc-btn-secondary text-xs disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> Examen
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <PlannerBox title="Cours actifs" bandColor="lavender">
          <div className="font-display text-2xl text-center py-3">{state.courses.length}</div>
        </PlannerBox>
        <PlannerBox title="Charge / semaine" bandColor="green">
          <div className="font-display text-2xl text-center py-3">
            {totalWorkload > 0 ? `${totalWorkload}h` : "—"}
          </div>
        </PlannerBox>
        <PlannerBox title="Moyenne actuelle" bandColor="blue">
          <div className="font-display text-2xl text-center py-3">{avgGrade}</div>
        </PlannerBox>
        <PlannerBox title="Objectif moyen" bandColor="pink">
          <div className="font-display text-2xl text-center py-3">{avgTarget}</div>
        </PlannerBox>
      </div>

      {/* Chart + Exams (Exams card only appears once an exam has been added!) */}
      <div
        className={`grid grid-cols-1 gap-4 items-start ${
          upcomingCourses.length > 0 ? "lg:grid-cols-2" : ""
        }`}
      >
        <PlannerBox title="Évolution par matière (%)" bandColor="blue">
          {state.courses.length === 0 ? (
            <div className="p-8 text-center text-xs text-[var(--mc-muted)]">
              Ajoutez un cours pour suivre votre évolution.
            </div>
          ) : (
            <div
              className="w-full p-3"
              style={{ height: `${Math.max(220, state.courses.length * 34 + 48)}px` }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={state.courses.map((c) => ({
                    label: c.code || c.name.slice(0, 12),
                    fullName: c.name,
                    progress: c.progress,
                  }))}
                  layout="vertical"
                  margin={{ top: 6, right: 24, left: 6, bottom: 6 }}
                  barSize={18}
                >
                  <CartesianGrid stroke="var(--mc-divider)" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    ticks={[0, 25, 50, 75, 100]}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fontSize: 11, fill: "var(--mc-muted)" }}
                  />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={84}
                    interval={0}
                    tick={{ fontSize: 11, fill: "var(--mc-text)" }}
                  />
                  <Tooltip
                    formatter={(v: number) => [`${v}%`, "Évolution"]}
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.fullName || ""
                    }
                    contentStyle={{
                      backgroundColor: "var(--mc-card)",
                      border: "2px solid var(--mc-border)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="progress" radius={[0, 6, 6, 0]}>
                    {state.courses.map((c, idx) => (
                      <Cell
                        key={idx}
                        fill={
                          c.progress >= 75
                            ? "#5C7A3C"
                            : c.progress >= 45
                            ? "#4E7294"
                            : "#C98A2E"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </PlannerBox>

        {upcomingCourses.length > 0 && (
          <PlannerBox title="Examens & Échéances à venir" bandColor="pink">
            <div className="divide-y divide-[var(--mc-divider)]">
              {upcomingCourses.map((c) => (
                <div key={c.id} className="mc-row justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="font-bold truncate">
                      {c.nextAssignment || "Examen / Évaluation"}
                    </div>
                    <div className="text-[11px] text-[var(--mc-muted)]">
                      {c.code} · {c.name}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {c.nextDeadline && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-[var(--mc-sidebar)]">
                        {formatDateFr(c.nextDeadline)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => openExamModal(c)}
                      aria-label={`Modifier l'examen de ${c.name}`}
                      className="p-1.5 rounded hover:bg-[var(--mc-sidebar)] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[var(--mc-muted)]" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateCourse(c.id, { nextAssignment: "", nextDeadline: "" })
                      }
                      aria-label={`Supprimer l'examen de ${c.name}`}
                      title="Supprimer cet examen"
                      className="p-1.5 rounded hover:bg-[#F0A59B]/40 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-[#B5645F]" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </PlannerBox>
        )}
      </div>

      {/* Course Progress & Grades List */}
      <PlannerBox title="Suivi des matières — Progression & Notes" bandColor="green">
        {state.courses.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--mc-muted)]">
            Aucune matière enregistrée. Cliquez sur <strong>+ Cours</strong> pour commencer !
          </div>
        ) : (
          <div className="divide-y divide-[var(--mc-divider)]">
            {state.courses.map((c) => {
              const hasAnyGrade = c.currentGrade != null || c.targetGrade != null;
              return (
                <div
                  key={c.id}
                  className="p-3.5 flex flex-col md:flex-row md:items-center gap-3 hover:bg-[var(--mc-card-hover)]"
                >
                  <div className="min-w-0 md:w-[240px]">
                    <div className="font-bold text-sm truncate">
                      {c.code} · {c.name}
                    </div>
                    <div className="text-[11px] text-[var(--mc-muted)]">
                      {[
                        c.instructor || null,
                        c.workloadHoursPerWeek > 0 ? `${c.workloadHoursPerWeek}h/sem` : null,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "Matière en cours"}
                    </div>
                  </div>

                  <div className="flex-1 flex items-center gap-3">
                    <ProgressBar value={c.progress} color={c.color} />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={c.progress}
                      onChange={(e) => updateCourse(c.id, { progress: Number(e.target.value) })}
                      aria-label={`Progression ${c.name}`}
                      className="w-24 accent-[var(--mc-accent)]"
                    />
                    <span className="text-xs font-bold w-9 text-right">{c.progress}%</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 justify-between md:justify-end">
                    {hasAnyGrade && (
                      <span className="text-xs inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[var(--mc-sidebar)]">
                        <span>
                          Note :{" "}
                          <strong>{c.currentGrade != null ? `${c.currentGrade}/20` : "—"}</strong>
                          {c.targetGrade != null && (
                            <span className="text-[var(--mc-muted)]"> (obj. {c.targetGrade})</span>
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={() => openGradeModal(c)}
                          aria-label={`Modifier la note de ${c.name}`}
                          className="hover:opacity-75 cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3 text-[var(--mc-muted)]" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateCourse(c.id, { currentGrade: null, targetGrade: null })
                          }
                          aria-label={`Supprimer la note de ${c.name}`}
                          title="Supprimer la note"
                          className="hover:opacity-75 cursor-pointer"
                        >
                          <X className="w-3 h-3 text-[#B5645F]" />
                        </button>
                      </span>
                    )}

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditCourse(c)}
                        aria-label={`Modifier ${c.name}`}
                        className="p-1.5 rounded hover:bg-[var(--mc-sidebar)] cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4 text-[var(--mc-muted)]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCourse(c.id)}
                        aria-label={`Supprimer ${c.name}`}
                        className="p-1.5 rounded hover:bg-[#F0A59B]/40 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 text-[#B5645F]" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </PlannerBox>

      {/* MODAL 1: Add / Edit Course (clean, NO grade or exam fields!) */}
      <Modal
        open={courseModalOpen}
        onClose={() => setCourseModalOpen(false)}
        title={editingCourse ? "Modifier le cours" : "Ajouter un cours"}
        bandColor="green"
      >
        <form onSubmit={handleSaveCourse} className="flex flex-col gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold mb-1">Nom du cours *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mc-input w-full"
                placeholder="Ex : Réseaux & Systèmes Distribués"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Code (optionnel)</label>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="mc-input w-full"
                placeholder="INF-1"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Enseignant / Source (optionnel)</label>
              <input
                value={instructor}
                onChange={(e) => setInstructor(e.target.value)}
                className="mc-input w-full"
                placeholder="Ex : Pr. Diallo"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Charge h/sem (optionnel)</label>
              <input
                type="number"
                min={0}
                max={40}
                value={workload}
                onChange={(e) => setWorkload(e.target.value)}
                className="mc-input w-full"
                placeholder="Ex : 4"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCourseModalOpen(false)}
              className="mc-btn mc-btn-secondary"
            >
              Annuler
            </button>
            <button type="submit" className="mc-btn mc-btn-primary">
              {editingCourse ? "Enregistrer" : "Ajouter"}
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: Dedicated + Note */}
      <Modal
        open={gradeModalOpen}
        onClose={() => setGradeModalOpen(false)}
        title="Ajouter / Modifier une note"
        bandColor="blue"
      >
        <form onSubmit={handleSaveGrade} className="flex flex-col gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Matière *</label>
            <select
              required
              value={gradeCourseId}
              onChange={(e) => handleSelectGradeCourse(e.target.value)}
              className="mc-input w-full"
            >
              {state.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} · {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Note actuelle /20</label>
              <input
                type="number"
                step="0.25"
                min={0}
                max={20}
                value={currentGrade}
                onChange={(e) => setCurrentGrade(e.target.value)}
                className="mc-input w-full"
                placeholder="Ex : 15.5"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Note objectif /20 (optionnel)</label>
              <input
                type="number"
                step="0.25"
                min={0}
                max={20}
                value={targetGrade}
                onChange={(e) => setTargetGrade(e.target.value)}
                className="mc-input w-full"
                placeholder="Ex : 17"
              />
            </div>
          </div>

          <div className="flex justify-between items-center pt-2">
            <button
              type="button"
              onClick={() => {
                if (gradeCourseId) {
                  updateCourse(gradeCourseId, { currentGrade: null, targetGrade: null });
                }
                setGradeModalOpen(false);
              }}
              className="mc-btn mc-btn-danger text-xs"
            >
              <Trash2 className="w-3.5 h-3.5" /> Supprimer
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setGradeModalOpen(false)}
                className="mc-btn mc-btn-secondary"
              >
                Annuler
              </button>
              <button type="submit" className="mc-btn mc-btn-primary">
                <GraduationCap className="w-4 h-4" /> Enregistrer
              </button>
            </div>
          </div>
        </form>
      </Modal>

      {/* MODAL 3: Dedicated + Examen */}
      <Modal
        open={examModalOpen}
        onClose={() => setExamModalOpen(false)}
        title="Ajouter / Modifier un examen"
        bandColor="pink"
      >
        <form onSubmit={handleSaveExam} className="flex flex-col gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Matière *</label>
            <select
              required
              value={examCourseId}
              onChange={(e) => handleSelectExamCourse(e.target.value)}
              className="mc-input w-full"
            >
              {state.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} · {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Intitulé de l&apos;examen *</label>
              <input
                required
                value={nextAssignment}
                onChange={(e) => setNextAssignment(e.target.value)}
                className="mc-input w-full"
                placeholder="Ex : Partiel final"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Date d&apos;examen *</label>
              <input
                required
                type="date"
                value={nextDeadline}
                onChange={(e) => setNextDeadline(e.target.value)}
                className="mc-input w-full"
              />
            </div>
          </div>

          <div className="flex justify-between items-center pt-2">
            <button
              type="button"
              onClick={() => {
                if (examCourseId) {
                  updateCourse(examCourseId, { nextAssignment: "", nextDeadline: "" });
                }
                setExamModalOpen(false);
              }}
              className="mc-btn mc-btn-danger text-xs"
            >
              <Trash2 className="w-3.5 h-3.5" /> Supprimer
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setExamModalOpen(false)}
                className="mc-btn mc-btn-secondary"
              >
                Annuler
              </button>
              <button type="submit" className="mc-btn mc-btn-primary">
                <CalendarPlus className="w-4 h-4" /> Enregistrer
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
