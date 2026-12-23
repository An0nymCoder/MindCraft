import type { MindCraftState } from "@/types/mindcraft";

export function createEmptyState(
  firstName = "",
  lastName = "",
  email = ""
): MindCraftState {
  return {
    xpBonus: 0,
    profile: {
      firstName,
      lastName,
      birthDate: "",
      location: "",
      email,
      tagline: "Build Your Own World",
      bio: "",
      vision: "",
      values: [],
      ambitions: [],
      strengths: [],
      weaknesses: [],
      improvements: [],
      skills: [],
      timeline: [],
    },
    projects: [],
    events: [],
    habits: [],
    goals: [],
    tasks: [],
    courses: [],
    notes: [],
    journal: [],
    settings: {
      theme: "paper",
      accentColor: "sage",
      language: "fr",
      dateFormat: "DD/MM/YYYY",
      timezone:
        typeof Intl !== "undefined"
          ? Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Paris"
          : "Europe/Paris",
      notifications: {
        tasks: true,
        schedule: true,
        deadlines: true,
        goals: true,
        routines: true,
      },
      customCategories: {
        projects: [
          "Startup",
          "Développement logiciel",
          "Intelligence artificielle",
          "Études",
          "Personnel",
          "Business",
          "Création",
          "Autre",
        ],
        tasks: [
          "Daily Tasks",
          "Weekly Tasks",
          "Monthly Tasks",
          "Study Tasks",
          "Project Tasks",
          "Personal Tasks",
          "Sport Tasks",
        ],
        goalDomains: [
          "Études",
          "Carrière",
          "Projets",
          "Finance",
          "Sport",
          "Santé et bien-être",
          "Apprentissage",
          "Développement personnel",
          "Vie sociale",
        ],
      },
      pinLockEnabled: false,
      pinCode: "0000",
    },
  };
}

export const INITIAL_STATE: MindCraftState = createEmptyState();
