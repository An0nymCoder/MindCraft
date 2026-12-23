"use client";

import React, { useMemo, useState } from "react";
import { Edit3, Plus, Search, Trash2 } from "lucide-react";
import { useMindCraft } from "@/store/MindCraftContext";
import { PlannerBox } from "@/components/ui/PlannerBox";
import { Modal } from "@/components/ui/Modal";
import { formatDateFr, TODAY_ISO } from "@/lib/utils";
import type { JournalEntry } from "@/types/mindcraft";

const MOODS: JournalEntry["mood"][] = [
  "Énergique",
  "Serein",
  "Concentré",
  "Fatigué",
  "Stressé",
];

const PERIODS: { id: "all" | JournalEntry["periodType"]; label: string }[] = [
  { id: "all", label: "Tout l'historique" },
  { id: "daily", label: "Quotidien" },
  { id: "weekly", label: "Hebdomadaire" },
  { id: "monthly", label: "Mensuel" },
  { id: "annual", label: "Annuel" },
];

export function JournalModule() {
  const { state, addJournalEntry, updateJournalEntry, deleteJournalEntry } = useMindCraft();
  const [periodFilter, setPeriodFilter] = useState<"all" | JournalEntry["periodType"]>("all");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);

  const [date, setDate] = useState(TODAY_ISO);
  const [periodType, setPeriodType] = useState<JournalEntry["periodType"]>("daily");
  const [mood, setMood] = useState<JournalEntry["mood"]>("Concentré");
  const [summary, setSummary] = useState("");
  const [wins, setWins] = useState("");
  const [challenges, setChallenges] = useState("");
  const [lessons, setLessons] = useState("");
  const [gratitude, setGratitude] = useState("");
  const [tomorrowPrep, setTomorrowPrep] = useState("");

  const openCreateEntry = () => {
    setEditingEntry(null);
    setDate(TODAY_ISO);
    setPeriodType("daily");
    setMood("Concentré");
    setSummary("");
    setWins("");
    setChallenges("");
    setLessons("");
    setGratitude("");
    setTomorrowPrep("");
    setModalOpen(true);
  };

  const openEditEntry = (entry: JournalEntry) => {
    setEditingEntry(entry);
    setDate(entry.date);
    setPeriodType(entry.periodType);
    setMood(entry.mood);
    setSummary(entry.summary);
    setWins(entry.wins);
    setChallenges(entry.challenges);
    setLessons(entry.lessons);
    setGratitude(entry.gratitude);
    setTomorrowPrep(entry.tomorrowPrep);
    setModalOpen(true);
  };

  const filtered = useMemo(() => {
    return state.journal.filter((j) => {
      if (periodFilter !== "all" && j.periodType !== periodFilter) return false;
      if (
        search &&
        !(
          j.summary.toLowerCase().includes(search.toLowerCase()) ||
          j.wins.toLowerCase().includes(search.toLowerCase()) ||
          j.lessons.toLowerCase().includes(search.toLowerCase())
        )
      ) {
        return false;
      }
      return true;
    });
  }, [state.journal, periodFilter, search]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.trim()) return;
    const payload = {
      date,
      periodType,
      mood,
      summary: summary.trim(),
      highlights: "",
      wins: wins.trim(),
      challenges: challenges.trim(),
      lessons: lessons.trim(),
      improvements: "",
      gratitude: gratitude.trim(),
      tomorrowPrep: tomorrowPrep.trim(),
    };
    if (editingEntry) {
      updateJournalEntry(editingEntry.id, payload);
    } else {
      addJournalEntry(payload);
    }
    setEditingEntry(null);
    setSummary("");
    setWins("");
    setChallenges("");
    setLessons("");
    setGratitude("");
    setTomorrowPrep("");
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="mc-tag">Journal personnel & Bilans périodiques</span>
          <h1 className="font-display text-xl sm:text-2xl mt-2">JOURNAL</h1>
        </div>
        <button type="button" onClick={openCreateEntry} className="mc-btn mc-btn-primary">
          <Plus className="w-4 h-4" /> Nouvelle entrée
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex flex-wrap gap-1.5">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriodFilter(p.id)}
              className={`mc-btn text-xs py-1.5 ${
                periodFilter === p.id ? "mc-btn-primary" : "mc-btn-secondary"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="relative sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--mc-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher dans le journal..."
            className="mc-input w-full pl-9 py-1.5 text-xs"
          />
        </div>
      </div>

      {/* Entries */}
      <div className="flex flex-col gap-4">
        {filtered.length === 0 ? (
          <PlannerBox title="Historique" bandColor="lavender">
            <div className="p-8 text-center text-sm text-[var(--mc-muted)]">
              Aucune entrée trouvée. Écrivez votre première réflexion du jour !
            </div>
          </PlannerBox>
        ) : (
          filtered.map((entry) => (
            <PlannerBox
              key={entry.id}
              title={`${formatDateFr(entry.date)} · Bilan ${entry.periodType}`}
              bandColor={entry.periodType === "daily" ? "green" : "lavender"}
              bandRight={
                <div className="flex items-center gap-2">
                  <span className="text-[11px] px-2 py-0.5 rounded bg-black/15">
                    {entry.mood}
                  </span>
                  <button
                    type="button"
                    onClick={() => openEditEntry(entry)}
                    aria-label="Modifier cette entrée"
                    className="p-1 rounded hover:bg-black/15 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteJournalEntry(entry.id)}
                    aria-label="Supprimer cette entrée"
                    className="p-1 rounded hover:bg-black/15 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              }
            >
              <div className="p-4 flex flex-col gap-3 text-xs sm:text-sm">
                <p className="leading-relaxed font-bold">{entry.summary}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[var(--mc-divider)]">
                  {entry.wins && (
                    <div className="p-2.5 rounded-lg bg-[var(--mc-bg)] border border-[var(--mc-border)]">
                      <div className="text-[11px] font-bold uppercase text-[var(--mc-accent)] mb-1">
                        ✦ Réussites
                      </div>
                      <p className="text-xs">{entry.wins}</p>
                    </div>
                  )}
                  {entry.challenges && (
                    <div className="p-2.5 rounded-lg bg-[var(--mc-bg)] border border-[var(--mc-border)]">
                      <div className="text-[11px] font-bold uppercase text-[#B5645F] mb-1">
                        ▲ Difficultés
                      </div>
                      <p className="text-xs">{entry.challenges}</p>
                    </div>
                  )}
                  {entry.lessons && (
                    <div className="p-2.5 rounded-lg bg-[var(--mc-bg)] border border-[var(--mc-border)]">
                      <div className="text-[11px] font-bold uppercase text-[var(--mc-muted)] mb-1">
                        ◆ Leçons apprises
                      </div>
                      <p className="text-xs">{entry.lessons}</p>
                    </div>
                  )}
                  {entry.gratitude && (
                    <div className="p-2.5 rounded-lg bg-[var(--mc-bg)] border border-[var(--mc-border)]">
                      <div className="text-[11px] font-bold uppercase text-[var(--mc-muted)] mb-1">
                        ♥ Gratitude
                      </div>
                      <p className="text-xs">{entry.gratitude}</p>
                    </div>
                  )}
                </div>
                {entry.tomorrowPrep && (
                  <div className="text-xs text-[var(--mc-muted)] pt-1">
                    <strong>Préparation du lendemain :</strong> {entry.tomorrowPrep}
                  </div>
                )}
              </div>
            </PlannerBox>
          ))
        )}
      </div>

      {/* Add / Edit Entry Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEntry ? "Modifier l'entrée de journal" : "Nouvelle entrée de journal"}
        bandColor="lavender"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSave} className="flex flex-col gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
              <label className="block text-xs font-bold mb-1">Type de bilan</label>
              <select
                value={periodType}
                onChange={(e) => setPeriodType(e.target.value as JournalEntry["periodType"])}
                className="mc-input w-full"
              >
                <option value="daily">Quotidien</option>
                <option value="weekly">Hebdomadaire</option>
                <option value="monthly">Mensuel</option>
                <option value="annual">Annuel</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Humeur</label>
              <select
                value={mood}
                onChange={(e) => setMood(e.target.value as JournalEntry["mood"])}
                className="mc-input w-full"
              >
                {MOODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Résumé de la période *</label>
            <textarea
              required
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="mc-input w-full"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Réussites</label>
              <textarea
                rows={2}
                value={wins}
                onChange={(e) => setWins(e.target.value)}
                className="mc-input w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Difficultés</label>
              <textarea
                rows={2}
                value={challenges}
                onChange={(e) => setChallenges(e.target.value)}
                className="mc-input w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Leçons apprises</label>
              <textarea
                rows={2}
                value={lessons}
                onChange={(e) => setLessons(e.target.value)}
                className="mc-input w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Gratitude</label>
              <textarea
                rows={2}
                value={gratitude}
                onChange={(e) => setGratitude(e.target.value)}
                className="mc-input w-full"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Préparation du lendemain</label>
            <input
              value={tomorrowPrep}
              onChange={(e) => setTomorrowPrep(e.target.value)}
              className="mc-input w-full"
            />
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
    </div>
  );
}
