"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, Edit3, Plus, Trash2 } from "lucide-react";
import { useMindCraft } from "@/store/MindCraftContext";
import { PlannerBox } from "@/components/ui/PlannerBox";
import { Modal } from "@/components/ui/Modal";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import {
  ACTIVITY_CATEGORY_STYLES,
  addDaysIso,
  detectOverlaps,
  formatDateFr,
  getDurationMinutes,
  TODAY_ISO,
} from "@/lib/utils";
import type { ActivityCategory, PriorityLevel, ScheduleEvent } from "@/types/mindcraft";

type CalendarView = "day" | "week" | "month" | "agenda";

const CATEGORIES: ActivityCategory[] = [
  "Study",
  "Project",
  "Learning",
  "Sport",
  "Break",
  "Me Time",
  "Work",
  "Other",
];

export function ScheduleModule() {
  const { state, addEvent, updateEvent, deleteEvent } = useMindCraft();
  const [view, setView] = useState<CalendarView>("day");
  const [selectedDate, setSelectedDate] = useState(TODAY_ISO);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ScheduleEvent | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<ActivityCategory>("Project");
  const [date, setDate] = useState(TODAY_ISO);
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("11:00");
  const [priority, setPriority] = useState<PriorityLevel>("Medium");
  const [recurrence, setRecurrence] = useState<ScheduleEvent["recurrence"]>("none");
  const [projectId, setProjectId] = useState("");

  const openCreateEvent = () => {
    setEditingEvent(null);
    setTitle("");
    setDescription("");
    setCategory("Project");
    setDate(selectedDate);
    setStartTime("10:00");
    setEndTime("11:00");
    setPriority("Medium");
    setRecurrence("none");
    setProjectId("");
    setModalOpen(true);
  };

  const openEditEvent = (ev: ScheduleEvent) => {
    setEditingEvent(ev);
    setTitle(ev.title);
    setDescription(ev.description);
    setCategory(ev.category);
    setDate(ev.date);
    setStartTime(ev.startTime);
    setEndTime(ev.endTime);
    setPriority(ev.priority);
    setRecurrence(ev.recurrence);
    setProjectId(ev.projectId || "");
    setModalOpen(true);
  };

  const overlaps = useMemo(() => detectOverlaps(state.events), [state.events]);

  const dayEvents = useMemo(
    () =>
      state.events
        .filter((e) => e.date === selectedDate)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [state.events, selectedDate]
  );

  const weekDates = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDaysIso("2026-12-21", i)),
    []
  );

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      description: description.trim(),
      category,
      date,
      startTime,
      endTime,
      recurrence,
      priority,
      projectId: projectId || undefined,
    };
    if (editingEvent) {
      updateEvent(editingEvent.id, payload);
    } else {
      addEvent({ ...payload, status: "Scheduled" });
    }
    setEditingEvent(null);
    setTitle("");
    setDescription("");
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="mc-tag">Calendrier centralisé · {state.settings.timezone}</span>
          <h1 className="font-display text-xl sm:text-2xl mt-2">SCHEDULE</h1>
        </div>
        <button
          type="button"
          onClick={openCreateEvent}
          className="mc-btn mc-btn-primary"
        >
          <Plus className="w-4 h-4" /> Nouvel événement
        </button>
      </div>

      {/* View Switcher + Date selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["day", "Jour"],
              ["week", "Semaine"],
              ["month", "Mois"],
              ["agenda", "Agenda"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              className={`mc-btn text-xs py-1.5 ${
                view === id ? "mc-btn-primary" : "mc-btn-secondary"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="mc-input py-1.5 text-xs"
          aria-label="Date sélectionnée"
        />
      </div>

      {/* Category legend */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => (
          <span
            key={cat}
            className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${ACTIVITY_CATEGORY_STYLES[cat].bg} ${ACTIVITY_CATEGORY_STYLES[cat].text} ${ACTIVITY_CATEGORY_STYLES[cat].border}`}
          >
            {cat}
          </span>
        ))}
      </div>

      {/* VIEW: DAY */}
      {view === "day" && (
        <PlannerBox
          title={`Emploi du temps du ${formatDateFr(selectedDate)}`}
          bandColor="blue"
          bandRight={<span className="text-xs">{dayEvents.length} activité(s)</span>}
        >
          {dayEvents.length === 0 ? (
            <div className="p-8 text-center text-sm text-[var(--mc-muted)]">
              Aucune activité planifiée ce jour. Cliquez sur « Nouvel événement ».
            </div>
          ) : (
            <div className="divide-y divide-[var(--mc-divider)]">
              {dayEvents.map((ev) => {
                const st = ACTIVITY_CATEGORY_STYLES[ev.category];
                const hasOverlap = overlaps.has(ev.id);
                return (
                  <div
                    key={ev.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 p-3 hover:bg-[var(--mc-card-hover)]"
                  >
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-bold text-sm w-[108px]">
                        {ev.startTime} – {ev.endTime}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold border ${st.bg} ${st.text} ${st.border}`}
                      >
                        {ev.category}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm flex items-center gap-2 flex-wrap">
                        <span>{ev.title}</span>
                        {hasOverlap && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#F0A59B] text-[#2E3A24] text-[10px]">
                            <AlertTriangle className="w-3 h-3" /> Chevauchement
                          </span>
                        )}
                      </div>
                      {ev.description && (
                        <p className="text-xs text-[var(--mc-muted)] truncate">{ev.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <span className="text-xs text-[var(--mc-muted)]">
                        {getDurationMinutes(ev.startTime, ev.endTime)}m
                      </span>
                      <PriorityBadge priority={ev.priority} />
                      <button
                        type="button"
                        onClick={() =>
                          updateEvent(ev.id, {
                            status: ev.status === "Completed" ? "Scheduled" : "Completed",
                          })
                        }
                        className={`mc-btn py-1 px-2 text-[11px] min-h-[30px] ${
                          ev.status === "Completed" ? "mc-btn-primary" : "mc-btn-secondary"
                        }`}
                      >
                        {ev.status === "Completed" ? "Fait ✓" : "Marquer fait"}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditEvent(ev)}
                        aria-label="Modifier événement"
                        className="p-1.5 rounded hover:bg-[var(--mc-sidebar)] cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4 text-[var(--mc-muted)]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteEvent(ev.id)}
                        aria-label="Supprimer événement"
                        className="p-1.5 rounded hover:bg-[#F0A59B]/40 cursor-pointer"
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
      )}

      {/* VIEW: WEEK */}
      {view === "week" && (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-2.5">
          {weekDates.map((dIso) => {
            const list = state.events
              .filter((e) => e.date === dIso)
              .sort((a, b) => a.startTime.localeCompare(b.startTime));
            const isToday = dIso === TODAY_ISO;
            return (
              <PlannerBox
                key={dIso}
                title={formatDateFr(dIso).slice(0, 5)}
                bandColor={isToday ? "green" : "blue"}
              >
                <div className="p-2 flex flex-col gap-1.5 min-h-[160px]">
                  {list.length === 0 ? (
                    <span className="text-[11px] text-[var(--mc-muted)] italic">Libre</span>
                  ) : (
                    list.map((ev) => {
                      const st = ACTIVITY_CATEGORY_STYLES[ev.category];
                      return (
                        <div
                          key={ev.id}
                          className={`p-1.5 rounded border text-[11px] ${st.bg} ${st.text} ${st.border}`}
                        >
                          <div className="font-bold">{ev.startTime}</div>
                          <div className="truncate">{ev.title}</div>
                        </div>
                      );
                    })
                  )}
                </div>
              </PlannerBox>
            );
          })}
        </div>
      )}

      {/* VIEW: MONTH */}
      {view === "month" && (
        <PlannerBox title="Décembre 2026 — Vue mensuelle" bandColor="pink">
          <div className="grid grid-cols-7 gap-1 p-3">
            {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((d) => (
              <div key={d} className="text-center text-xs font-bold text-[var(--mc-muted)] pb-1">
                {d}
              </div>
            ))}
            <div />
            {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
              const iso = `2026-12-${String(day).padStart(2, "0")}`;
              const evs = state.events.filter((e) => e.date === iso);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => {
                    setSelectedDate(iso);
                    setView("day");
                  }}
                  className={`min-h-[64px] p-1.5 rounded-lg border text-left flex flex-col gap-1 transition-colors cursor-pointer ${
                    iso === TODAY_ISO
                      ? "border-[var(--mc-accent)] bg-[var(--mc-accent)]/15"
                      : "border-[var(--mc-divider)] hover:bg-[var(--mc-sidebar)]"
                  }`}
                >
                  <span className="text-xs font-bold">{day}</span>
                  {evs.slice(0, 2).map((ev) => (
                    <span
                      key={ev.id}
                      className="text-[10px] truncate px-1 rounded bg-[var(--mc-band-blue)] text-[#2E3A24]"
                    >
                      {ev.startTime} {ev.title}
                    </span>
                  ))}
                  {evs.length > 2 && (
                    <span className="text-[10px] text-[var(--mc-muted)]">
                      +{evs.length - 2} autres
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </PlannerBox>
      )}

      {/* VIEW: AGENDA */}
      {view === "agenda" && (
        <PlannerBox title="Agenda chronologique complet" bandColor="lavender">
          <div className="divide-y divide-[var(--mc-divider)]">
            {[...state.events]
              .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime))
              .map((ev) => {
                const st = ACTIVITY_CATEGORY_STYLES[ev.category];
                return (
                  <div key={ev.id} className="mc-row flex-wrap">
                    <span className="font-bold text-xs w-[84px]">{formatDateFr(ev.date)}</span>
                    <span className="text-xs text-[var(--mc-muted)] w-[92px]">
                      {ev.startTime}–{ev.endTime}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold border ${st.bg} ${st.text} ${st.border}`}
                    >
                      {ev.category}
                    </span>
                    <span className="font-bold flex-1 min-w-[140px]">{ev.title}</span>
                    <PriorityBadge priority={ev.priority} />
                    <button
                      type="button"
                      onClick={() => openEditEvent(ev)}
                      aria-label="Modifier événement"
                      className="p-1.5 rounded hover:bg-[var(--mc-sidebar)] cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4 text-[var(--mc-muted)]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEvent(ev.id)}
                      aria-label="Supprimer événement"
                      className="p-1.5 rounded hover:bg-[#F0A59B]/40 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 text-[#B5645F]" />
                    </button>
                  </div>
                );
              })}
          </div>
        </PlannerBox>
      )}

      {/* Create / Edit Event Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEvent ? "Modifier l'événement" : "Planifier un événement"}
        bandColor="blue"
      >
        <form onSubmit={handleSaveEvent} className="flex flex-col gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Titre *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mc-input w-full"
              placeholder="Ex : Session Deep Work"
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Catégorie</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ActivityCategory)}
                className="mc-input w-full"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mc-input w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Début</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="mc-input w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Fin</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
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
                <option value="Critical">Urgent</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Récurrence</label>
              <select
                value={recurrence}
                onChange={(e) => setRecurrence(e.target.value as ScheduleEvent["recurrence"])}
                className="mc-input w-full"
              >
                <option value="none">Aucune</option>
                <option value="daily">Quotidienne</option>
                <option value="weekly">Hebdomadaire</option>
                <option value="monthly">Mensuelle</option>
              </select>
            </div>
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
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="mc-btn mc-btn-secondary"
            >
              Annuler
            </button>
            <button type="submit" className="mc-btn mc-btn-primary">
              {editingEvent ? "Enregistrer" : "Planifier"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
