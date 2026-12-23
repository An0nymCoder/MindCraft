"use client";

import React from "react";
import { MindCraftProvider, useMindCraft } from "@/store/MindCraftContext";
import { AppShell } from "@/components/layout/AppShell";
import { SplashPage } from "@/components/auth/SplashPage";
import { AuthPage } from "@/components/auth/AuthPage";
import { DashboardModule } from "@/components/modules/DashboardModule";
import { ProfileModule } from "@/components/modules/ProfileModule";
import { ProjectsModule } from "@/components/modules/ProjectsModule";
import { ScheduleModule } from "@/components/modules/ScheduleModule";
import { RoutineModule } from "@/components/modules/RoutineModule";
import { GoalsModule } from "@/components/modules/GoalsModule";
import { TasksModule } from "@/components/modules/TasksModule";
import { PrioritiesModule } from "@/components/modules/PrioritiesModule";
import { LearningModule } from "@/components/modules/LearningModule";
import { NotesModule } from "@/components/modules/NotesModule";
import { JournalModule } from "@/components/modules/JournalModule";
import { AnalyticsModule } from "@/components/modules/AnalyticsModule";
import { SettingsModule } from "@/components/modules/SettingsModule";

function ActiveModuleRouter() {
  const { activeModule } = useMindCraft();

  switch (activeModule) {
    case "dashboard":
      return <DashboardModule />;
    case "profile":
      return <ProfileModule />;
    case "projects":
      return <ProjectsModule />;
    case "schedule":
      return <ScheduleModule />;
    case "routine":
      return <RoutineModule />;
    case "goals":
      return <GoalsModule />;
    case "tasks":
      return <TasksModule />;
    case "priorities":
      return <PrioritiesModule />;
    case "learning":
      return <LearningModule />;
    case "notes":
      return <NotesModule />;
    case "journal":
      return <JournalModule />;
    case "analytics":
      return <AnalyticsModule />;
    case "settings":
      return <SettingsModule />;
    default:
      return <DashboardModule />;
  }
}

function RootFlow() {
  const { user, authScreen, hydrated } = useMindCraft();

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--mc-bg)] text-[var(--mc-accent)]">
        <div className="font-display text-lg tracking-widest animate-pulse">MINDCRAFT</div>
      </div>
    );
  }

  if (!user) {
    if (authScreen === "splash") return <SplashPage />;
    return <AuthPage />;
  }

  return (
    <AppShell>
      <ActiveModuleRouter />
    </AppShell>
  );
}

export default function HomePage() {
  return (
    <MindCraftProvider>
      <RootFlow />
    </MindCraftProvider>
  );
}
