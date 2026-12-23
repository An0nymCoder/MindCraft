import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ActivityCategory, Habit, PriorityLevel, ScheduleEvent } from "@/types/mindcraft";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const TODAY_ISO = "2026-12-21"; // Matches mockup date Décembre 2026 (21 highlighted)

export function formatDateFr(iso: string): string {
  if (!iso) return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function addDaysIso(iso: string, days: number): string {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function getHabitStreak(habit: Habit, upToIso: string = TODAY_ISO): number {
  let streak = 0;
  let current = upToIso;
  for (let i = 0; i < 60; i++) {
    if (habit.logs[current] === "completed") {
      streak++;
      current = addDaysIso(current, -1);
    } else if (i === 0 && habit.logs[current] !== "skipped") {
      // Allow today not yet checked if yesterday was done
      current = addDaysIso(current, -1);
    } else {
      break;
    }
  }
  return streak;
}

export function parseTimeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function getDurationMinutes(start: string, end: string): number {
  return Math.max(0, parseTimeToMinutes(end) - parseTimeToMinutes(start));
}

export function detectOverlaps(events: ScheduleEvent[]): Set<string> {
  const overlapping = new Set<string>();
  const byDate: Record<string, ScheduleEvent[]> = {};
  for (const ev of events) {
    if (ev.status === "Cancelled") continue;
    (byDate[ev.date] ||= []).push(ev);
  }
  for (const list of Object.values(byDate)) {
    const sorted = [...list].sort(
      (a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime)
    );
    for (let i = 0; i < sorted.length; i++) {
      for (let j = i + 1; j < sorted.length; j++) {
        if (parseTimeToMinutes(sorted[j].startTime) < parseTimeToMinutes(sorted[i].endTime)) {
          overlapping.add(sorted[i].id);
          overlapping.add(sorted[j].id);
        }
      }
    }
  }
  return overlapping;
}

export const ACTIVITY_CATEGORY_STYLES: Record<
  ActivityCategory,
  { bg: string; text: string; border: string; hex: string }
> = {
  Study: { bg: "bg-[#B3CBE2]", text: "text-[#2E3A24]", border: "border-[#8BAAC8]", hex: "#B3CBE2" },
  Project: { bg: "bg-[#5C7A3C]", text: "text-white", border: "border-[#46602B]", hex: "#5C7A3C" },
  Learning: { bg: "bg-[#C8BEE0]", text: "text-[#2E3A24]", border: "border-[#A699C7]", hex: "#C8BEE0" },
  Sport: { bg: "bg-[#E3B1AE]", text: "text-[#2E3A24]", border: "border-[#C98E8A]", hex: "#E3B1AE" },
  Break: { bg: "bg-[#F7D94C]", text: "text-[#2E3A24]", border: "border-[#D6B72B]", hex: "#F7D94C" },
  "Me Time": { bg: "bg-[#D9E4C5]", text: "text-[#2E3A24]", border: "border-[#B5C898]", hex: "#BBD6A0" },
  Work: { bg: "bg-[#F2C46B]", text: "text-[#2E3A24]", border: "border-[#D6A548]", hex: "#F2C46B" },
  Other: { bg: "bg-[#DCE3D0]", text: "text-[#2E3A24]", border: "border-[#BCC6AB]", hex: "#DCE3D0" },
};

export const PRIORITY_LABELS: Record<PriorityLevel, string> = {
  Critical: "Urgent",
  High: "High",
  Medium: "Medium",
  Low: "Low",
};

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
