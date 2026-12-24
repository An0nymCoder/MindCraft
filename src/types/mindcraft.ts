export type ModuleId =
  | "dashboard"
  | "profile"
  | "projects"
  | "schedule"
  | "routine"
  | "goals"
  | "tasks"
  | "priorities"
  | "learning"
  | "notes"
  | "journal"
  | "analytics"
  | "settings";

export type PriorityLevel = "Critical" | "High" | "Medium" | "Low";
export type TaskStatus = "To Do" | "In Progress" | "Completed" | "Cancelled";
export type ProjectStatus =
  | "Idea"
  | "Planned"
  | "In Progress"
  | "On Hold"
  | "Completed"
  | "Cancelled";

export type RoutineType =
  | "Morning Routine"
  | "Evening Routine"
  | "Study Routine"
  | "Sport Routine"
  | "Productivity Routine"
  | "Personal Development Routine";

export type HabitDayStatus = "completed" | "skipped" | "none";

export type GoalLevel = "annual" | "monthly" | "weekly";

export type ActivityCategory =
  | "Study"
  | "Project"
  | "Learning"
  | "Sport"
  | "Break"
  | "Me Time"
  | "Work"
  | "Other";

export type EisenhowerQuadrant = "do" | "schedule" | "delegate" | "eliminate";

export interface Skill {
  id: string;
  name: string;
  category: string;
  level: number; // 0-100
  target: number; // 0-100
  description: string;
  acquiredDate: string;
}

export interface TimelineItem {
  id: string;
  type: "academic" | "professional" | "certification";
  title: string;
  organization: string;
  period: string;
  description: string;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  birthDate: string;
  location: string;
  email: string;
  tagline: string;
  bio: string;
  vision: string;
  values: string[];
  ambitions: string[];
  strengths: string[];
  weaknesses: string[];
  improvements: string[];
  skills: Skill[];
  timeline: TimelineItem[];
}

export interface Project {
  id: string;
  name: string;
  shortDescription: string;
  vision: string;
  category: string;
  status: ProjectStatus;
  priority: PriorityLevel;
  progress: number; // 0-100
  autoProgress: boolean;
  startDate: string;
  dueDate: string;
  benefits: string[];
  expectedResults: string;
  realContributions: string;
  resources: string[];
  notes: string;
}

export interface ScheduleEvent {
  id: string;
  title: string;
  description: string;
  category: ActivityCategory;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  recurrence: "none" | "daily" | "weekly" | "monthly";
  priority: PriorityLevel;
  status: "Scheduled" | "In Progress" | "Completed" | "Cancelled";
  projectId?: string;
  goalId?: string;
}

export interface Habit {
  id: string;
  name: string;
  description: string;
  routineType: RoutineType;
  category: string;
  preferredTime: string;
  frequency: "Quotidienne" | "5x / semaine" | "3x / semaine" | "Week-end";
  durationMinutes: number;
  goalId?: string;
  // key: "YYYY-MM-DD" -> HabitDayStatus
  logs: Record<string, HabitDayStatus>;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  domain: string;
  level: GoalLevel;
  parentId?: string;
  startDate: string;
  dueDate: string;
  priority: PriorityLevel;
  progress: number;
  autoProgress: boolean;
  expectedOutcome: string;
  successIndicator: string;
  status: "Not Started" | "In Progress" | "Completed" | "On Hold";
}

export interface Task {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  time?: string;
  dueDate: string; // YYYY-MM-DD
  priority: PriorityLevel;
  status: TaskStatus;
  category: string;
  projectId?: string;
  goalId?: string;
  quadrant: EisenhowerQuadrant;
  recurring?: "none" | "daily" | "weekly" | "monthly";
}

export interface Course {
  id: string;
  name: string;
  code: string;
  instructor: string;
  workloadHoursPerWeek: number;
  progress: number; // 0-100
  currentGrade?: number | null;
  targetGrade?: number | null;
  nextDeadline?: string;
  nextAssignment?: string;
  color: string;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  color: "green" | "pink" | "blue" | "lavender";
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  periodType: "daily" | "weekly" | "monthly" | "annual";
  mood: "Énergique" | "Serein" | "Concentré" | "Fatigué" | "Stressé";
  summary: string;
  highlights: string;
  wins: string;
  challenges: string;
  lessons: string;
  improvements: string;
  gratitude: string;
  tomorrowPrep: string;
}

export interface UserSettings {
  theme: "paper" | "dark";
  accentColor: "sage" | "terracotta" | "slate" | "lavender";
  language: "fr" | "en";
  dateFormat: "DD/MM/YYYY" | "YYYY-MM-DD";
  timezone: string;
  notifications: {
    tasks: boolean;
    schedule: boolean;
    deadlines: boolean;
    goals: boolean;
    routines: boolean;
  };
  customCategories: {
    projects: string[];
    tasks: string[];
    goalDomains: string[];
  };
  pinLockEnabled: boolean;
  pinCode: string;
}

export interface MindCraftState {
  profile: UserProfile;
  projects: Project[];
  events: ScheduleEvent[];
  habits: Habit[];
  goals: Goal[];
  tasks: Task[];
  courses: Course[];
  notes: NoteItem[];
  journal: JournalEntry[];
  settings: UserSettings;
  xpBonus: number;
}
