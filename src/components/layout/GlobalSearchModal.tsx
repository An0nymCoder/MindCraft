"use client";

import React, { useMemo, useState } from "react";
import { BookOpen, Briefcase, Calendar, Check, GraduationCap, Search, StickyNote, Target } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useMindCraft } from "@/store/MindCraftContext";
import type { ModuleId } from "@/types/mindcraft";

export function GlobalSearchModal() {
  const { state, searchOpen, setSearchOpen, setActiveModule } = useMindCraft();
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const items: {
      id: string;
      title: string;
      subtitle: string;
      module: ModuleId;
      icon: React.ComponentType<{ className?: string }>;
    }[] = [];

    for (const t of state.tasks) {
      if (t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)) {
        items.push({
          id: t.id,
          title: t.title,
          subtitle: `Tâche · ${t.status} · ${t.priority}`,
          module: "tasks",
          icon: Check,
        });
      }
    }
    for (const p of state.projects) {
      if (p.name.toLowerCase().includes(q) || p.shortDescription.toLowerCase().includes(q)) {
        items.push({
          id: p.id,
          title: p.name,
          subtitle: `Projet · ${p.status} · ${p.category}`,
          module: "projects",
          icon: Briefcase,
        });
      }
    }
    for (const g of state.goals) {
      if (g.title.toLowerCase().includes(q) || g.domain.toLowerCase().includes(q)) {
        items.push({
          id: g.id,
          title: g.title,
          subtitle: `Objectif · ${g.domain}`,
          module: "goals",
          icon: Target,
        });
      }
    }
    for (const e of state.events) {
      if (e.title.toLowerCase().includes(q) || e.category.toLowerCase().includes(q)) {
        items.push({
          id: e.id,
          title: e.title,
          subtitle: `Agenda · ${e.date} ${e.startTime}`,
          module: "schedule",
          icon: Calendar,
        });
      }
    }
    for (const c of state.courses) {
      if (c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)) {
        items.push({
          id: c.id,
          title: `${c.code} · ${c.name}`,
          subtitle:
            c.currentGrade != null
              ? `Learning · ${c.currentGrade}/20`
              : `Learning · ${c.progress}%`,
          module: "learning",
          icon: GraduationCap,
        });
      }
    }
    for (const n of state.notes ?? []) {
      if (n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)) {
        items.push({
          id: n.id,
          title: n.title,
          subtitle: `Note · ${(n.content || "").slice(0, 60)}`,
          module: "notes",
          icon: StickyNote,
        });
      }
    }
    for (const j of state.journal) {
      if (j.summary.toLowerCase().includes(q) || j.wins.toLowerCase().includes(q)) {
        items.push({
          id: j.id,
          title: `Journal du ${j.date}`,
          subtitle: j.summary.slice(0, 60) + "...",
          module: "journal",
          icon: BookOpen,
        });
      }
    }
    return items.slice(0, 12);
  }, [query, state]);

  return (
    <Modal
      open={searchOpen}
      onClose={() => setSearchOpen(false)}
      title="Recherche globale (⌘K)"
      bandColor="blue"
      maxWidth="max-w-xl"
    >
      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--mc-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une tâche, projet, objectif, cours, entrée journal..."
            autoFocus
            className="mc-input w-full pl-9"
          />
        </div>

        {query.trim() === "" ? (
          <p className="text-xs text-[var(--mc-muted)] py-4 text-center">
            Tapez un mot-clé pour naviguer instantanément dans tout votre Life OS.
          </p>
        ) : results.length === 0 ? (
          <p className="text-xs text-[var(--mc-muted)] py-4 text-center">
            Aucun résultat pour « {query} ».
          </p>
        ) : (
          <div className="divide-y divide-[var(--mc-divider)] border border-[var(--mc-border)] rounded-lg overflow-hidden">
            {results.map((r) => {
              const Icon = r.icon;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setActiveModule(r.module);
                    setSearchOpen(false);
                    setQuery("");
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-[var(--mc-sidebar)] transition-colors cursor-pointer"
                >
                  <Icon className="w-4 h-4 text-[var(--mc-accent)] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold truncate">{r.title}</div>
                    <div className="text-xs text-[var(--mc-muted)] truncate">{r.subtitle}</div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
