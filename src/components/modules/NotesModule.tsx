"use client";

import React, { useMemo, useState } from "react";
import { Edit3, Pin, Plus, Search, Trash2 } from "lucide-react";
import { useMindCraft } from "@/store/MindCraftContext";
import { PlannerBox, type BandColor } from "@/components/ui/PlannerBox";
import { Modal } from "@/components/ui/Modal";
import type { NoteItem } from "@/types/mindcraft";

const COLORS: { id: BandColor; label: string; swatch: string }[] = [
  { id: "green", label: "Sage", swatch: "#5C7A3C" },
  { id: "blue", label: "Bleu", swatch: "#B3CBE2" },
  { id: "pink", label: "Rose", swatch: "#E3B1AE" },
  { id: "lavender", label: "Lavande", swatch: "#C8BEE0" },
];

export function NotesModule() {
  const { state, addNote, updateNote, deleteNote, togglePinNote } = useMindCraft();
  const notes = useMemo(() => state.notes ?? [], [state.notes]);

  const [quickTitle, setQuickTitle] = useState("");
  const [quickContent, setQuickContent] = useState("");
  const [quickColor, setQuickColor] = useState<BandColor>("lavender");
  const [search, setSearch] = useState("");

  const [editing, setEditing] = useState<NoteItem | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editColor, setEditColor] = useState<BandColor>("lavender");

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? notes.filter(
          (n) =>
            n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
        )
      : notes;
    return [...list].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [notes, search]);

  const handleQuickAdd = (e?: React.FormEvent) => {
    e?.preventDefault();
    const content = quickContent.trim();
    const title = quickTitle.trim();
    if (!content && !title) return;
    addNote({
      title: title || "Note rapide",
      content,
      color: quickColor,
      pinned: false,
    });
    setQuickTitle("");
    setQuickContent("");
  };

  const openEdit = (note: NoteItem) => {
    setEditing(note);
    setEditTitle(note.title);
    setEditContent(note.content);
    setEditColor(note.color);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateNote(editing.id, {
      title: editTitle.trim() || "Note rapide",
      content: editContent.trim(),
      color: editColor,
    });
    setEditing(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="mc-tag">Notes rapides · Idées en vrac</span>
          <h1 className="font-display text-xl sm:text-2xl mt-2">NOTES</h1>
        </div>
        <div className="relative sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--mc-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher une note..."
            className="mc-input w-full pl-9 py-1.5 text-xs"
          />
        </div>
      </div>

      {/* Instant Brain Dump Composer */}
      <PlannerBox
        title="Nouvelle note — Écrivez ce qui vous passe par la tête"
        bandColor={quickColor}
        bandRight={<span className="text-[10px] font-normal">Ctrl+Entrée pour sauvegarder</span>}
      >
        <form onSubmit={handleQuickAdd} className="p-4 flex flex-col gap-3">
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="Titre (facultatif)..."
            className="mc-input w-full font-bold"
          />
          <textarea
            rows={3}
            value={quickContent}
            onChange={(e) => setQuickContent(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault();
                handleQuickAdd();
              }
            }}
            placeholder="Une idée, une pensée, un rappel, une citation, un truc à ne pas oublier..."
            className="mc-input w-full resize-y leading-relaxed"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setQuickColor(c.id)}
                  title={c.label}
                  aria-label={`Couleur ${c.label}`}
                  className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                    quickColor === c.id
                      ? "border-[var(--mc-text)] scale-110"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: c.swatch }}
                />
              ))}
            </div>
            <button type="submit" className="mc-btn mc-btn-primary text-xs">
              <Plus className="w-4 h-4" /> Enregistrer la note
            </button>
          </div>
        </form>
      </PlannerBox>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <PlannerBox title="Mes notes (0)" bandColor="blue">
          <div className="p-8 text-center text-sm text-[var(--mc-muted)]">
            {search
              ? `Aucune note ne correspond à « ${search} ».`
              : "Aucune note pour le moment. Écrivez librement ce qui vous passe par la tête ci-dessus !"}
          </div>
        </PlannerBox>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
          {filteredNotes.map((note) => (
            <PlannerBox
              key={note.id}
              title={note.title}
              bandColor={note.color}
              interactive
              bandRight={
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => togglePinNote(note.id)}
                    title={note.pinned ? "Désépingler" : "Épingler en haut"}
                    aria-label={note.pinned ? "Désépingler" : "Épingler"}
                    className={`p-1 rounded hover:bg-black/15 cursor-pointer ${
                      note.pinned ? "opacity-100" : "opacity-60"
                    }`}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(note)}
                    aria-label="Modifier la note"
                    className="p-1 rounded hover:bg-black/15 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteNote(note.id)}
                    aria-label="Supprimer la note"
                    className="p-1 rounded hover:bg-black/15 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              }
            >
              <div
                onClick={() => openEdit(note)}
                className="p-4 flex flex-col gap-3 cursor-pointer"
              >
                <p className="text-xs sm:text-sm whitespace-pre-wrap leading-relaxed break-words">
                  {note.content || (
                    <span className="italic text-[var(--mc-muted)]">(Note vide)</span>
                  )}
                </p>
                <div className="text-[10px] text-[var(--mc-muted)] pt-2 border-t border-[var(--mc-divider)] flex items-center justify-between">
                  <span>
                    {new Date(note.updatedAt).toLocaleString("fr-FR", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  {note.pinned && <span className="font-bold">📌 Épinglée</span>}
                </div>
              </div>
            </PlannerBox>
          ))}
        </div>
      )}

      {/* Edit Note Modal */}
      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title="Modifier la note"
        bandColor={editColor}
      >
        <form onSubmit={handleSaveEdit} className="flex flex-col gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Titre</label>
            <input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="mc-input w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Contenu</label>
            <textarea
              rows={6}
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="mc-input w-full resize-y leading-relaxed"
            />
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              {COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setEditColor(c.id)}
                  className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                    editColor === c.id ? "border-[var(--mc-text)] scale-110" : "border-transparent"
                  }`}
                  style={{ backgroundColor: c.swatch }}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="mc-btn mc-btn-secondary"
              >
                Annuler
              </button>
              <button type="submit" className="mc-btn mc-btn-primary">
                Enregistrer
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
