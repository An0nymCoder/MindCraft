"use client";

import React from "react";
import { ArrowRightLeft } from "lucide-react";
import { useMindCraft } from "@/store/MindCraftContext";
import { PlannerBox, type BandColor } from "@/components/ui/PlannerBox";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import type { EisenhowerQuadrant } from "@/types/mindcraft";

const QUADRANTS: {
  id: EisenhowerQuadrant;
  title: string;
  subtitle: string;
  band: BandColor;
}[] = [
  {
    id: "do",
    title: "Q1 · Urgent & Important",
    subtitle: "Faire immédiatement",
    band: "pink",
  },
  {
    id: "schedule",
    title: "Q2 · Non urgent & Important",
    subtitle: "Planifier",
    band: "green",
  },
  {
    id: "delegate",
    title: "Q3 · Urgent & Non important",
    subtitle: "Déléguer ou limiter",
    band: "blue",
  },
  {
    id: "eliminate",
    title: "Q4 · Non urgent & Non important",
    subtitle: "Réduire ou supprimer",
    band: "lavender",
  },
];

export function PrioritiesModule() {
  const { state, toggleTaskComplete, updateTask } = useMindCraft();

  const openTasks = state.tasks.filter((t) => t.status !== "Cancelled");

  return (
    <div className="flex flex-col gap-4">
      <div>
        <span className="mc-tag">Matrice d&apos;Eisenhower Interactive</span>
        <h1 className="font-display text-xl sm:text-2xl mt-2">PRIORITIES</h1>
        <p className="text-xs text-[var(--mc-muted)] mt-1">
          Classez vos tâches par urgence et importance pour concentrer votre énergie sur ce qui compte.
        </p>
      </div>

      {/* 2x2 Eisenhower Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {QUADRANTS.map((q) => {
          const list = openTasks.filter((t) => t.quadrant === q.id);
          return (
            <PlannerBox
              key={q.id}
              title={q.title}
              bandColor={q.band}
              bandRight={<span className="text-[10px]">{q.subtitle}</span>}
            >
              <div className="min-h-[180px] divide-y divide-[var(--mc-divider)]">
                {list.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[var(--mc-muted)]">
                    Aucune tâche dans ce quadrant.
                  </div>
                ) : (
                  list.map((task) => {
                    const done = task.status === "Completed";
                    return (
                      <div
                        key={task.id}
                        className="px-3 py-2.5 flex items-center gap-2.5 hover:bg-[var(--mc-card-hover)]"
                      >
                        <input
                          type="checkbox"
                          checked={done}
                          onChange={() => toggleTaskComplete(task.id)}
                          className="w-4 h-4 accent-[var(--mc-accent)] shrink-0 cursor-pointer"
                          aria-label={task.title}
                        />
                        <span
                          className={`text-xs sm:text-sm flex-1 truncate ${
                            done ? "line-through text-[var(--mc-strike)]" : "font-bold"
                          }`}
                        >
                          {task.title}
                        </span>
                        <PriorityBadge priority={task.priority} />
                        <div className="flex items-center gap-1">
                          <ArrowRightLeft className="w-3 h-3 text-[var(--mc-muted)] hidden sm:block" />
                          <select
                            value={task.quadrant}
                            onChange={(e) =>
                              updateTask(task.id, {
                                quadrant: e.target.value as EisenhowerQuadrant,
                              })
                            }
                            aria-label={`Changer le quadrant de ${task.title}`}
                            className="mc-input py-0.5 px-1.5 text-[11px]"
                          >
                            <option value="do">Q1</option>
                            <option value="schedule">Q2</option>
                            <option value="delegate">Q3</option>
                            <option value="eliminate">Q4</option>
                          </select>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </PlannerBox>
          );
        })}
      </div>
    </div>
  );
}
