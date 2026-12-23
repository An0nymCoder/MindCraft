"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  LogIn,
  RefreshCw,
  ShieldCheck,
  Target,
} from "lucide-react";
import { useMindCraft } from "@/store/MindCraftContext";
import "@/app/landing.css";

const SPLASH_LETTERS = ["M", "I", "N", "D", "C", "R", "A", "F", "T"];
const ON_DAYS = new Set([1, 2, 3, 4, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 18, 19, 20, 21, 22]);

export function SplashPage() {
  const { setAuthScreen } = useMindCraft();
  const [skipped, setSkipped] = useState(false);

  return (
    <div className="mc-landing">
      {/* Animated Splash Overlay (3.4s then lifts up in 0.6s, skippable) */}
      {!skipped && (
        <div className="mc-splash">
          <div className="mc-splash-mark" aria-hidden="true">
            MC
          </div>
          <p className="mc-splash-name" aria-label="MINDCRAFT">
            {SPLASH_LETTERS.map((ch, idx) => (
              <span
                key={idx}
                aria-hidden="true"
                style={{ animationDelay: `${(0.35 + idx * 0.11).toFixed(2)}s` }}
              >
                {ch}
              </span>
            ))}
          </p>
          <div className="mc-splash-xp" aria-hidden="true">
            {Array.from({ length: 16 }, (_, idx) => (
              <i
                key={idx}
                style={{ animationDelay: `${(1.3 + idx * 0.12).toFixed(2)}s` }}
              />
            ))}
          </div>
          <p className="mc-splash-sub">Build Your Own World</p>
          <button
            type="button"
            onClick={() => setSkipped(true)}
            className="mc-splash-skip"
          >
            Passer
          </button>
        </div>
      )}

      {/* Header */}
      <header className="mc-wrap mc-top">
        <button
          type="button"
          onClick={() => setSkipped(false)}
          className="mc-brand"
          title="Rejouer l'animation de démarrage"
        >
          <b>MC</b> MINDCRAFT
        </button>
        <nav>
          <button
            type="button"
            onClick={() => setAuthScreen("login")}
            className="mc-lbtn ghost"
          >
            <LogIn className="w-[19px] h-[19px]" aria-hidden="true" />
            Connexion
          </button>
          <button
            type="button"
            onClick={() => setAuthScreen("register")}
            className="mc-lbtn solid"
          >
            Créer un compte
          </button>
        </nav>
      </header>

      {/* Main Hero + Cockpit Preview */}
      <main className="mc-wrap mc-hero-main">
        <section className="mc-hero">
          <h1>MINDCRAFT</h1>
          <p className="mc-slogan">
            <mark>Build Your Own World · My Life OS</mark>
          </p>
          <p className="mc-lead">
            Votre système d&apos;exploitation personnel pour centraliser vos{" "}
            <strong>projets</strong>, <strong>tâches</strong>, <strong>routines</strong>,{" "}
            <strong>études</strong>, <strong>objectifs</strong> et <strong>journal</strong> dans
            une interface papier-planner ultra-fluide sur Web &amp; Mobile.
          </p>
          <div className="mc-cta">
            <button
              type="button"
              onClick={() => setAuthScreen("register")}
              className="mc-lbtn solid big"
            >
              Commencer maintenant
              <ArrowRight className="w-[19px] h-[19px]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setAuthScreen("login")}
              className="mc-lbtn ghost big"
            >
              J&apos;ai déjà un compte
            </button>
          </div>
          <ul className="mc-facts">
            <li>
              <CheckCircle2 className="w-[19px] h-[19px]" aria-hidden="true" /> 12 modules
              interconnectés
            </li>
            <li>
              <ShieldCheck className="w-[19px] h-[19px]" aria-hidden="true" /> Données privées
              &amp; isolées
            </li>
            <li>
              <BookOpen className="w-[19px] h-[19px]" aria-hidden="true" /> Web + Mobile (PWA)
            </li>
          </ul>
        </section>

        {/* Aperçu du cockpit quotidien */}
        <section className="mc-planner" aria-label="Aperçu du cockpit quotidien">
          <div className="mc-planner-head">
            <span>Aperçu · Cockpit quotidien</span>
            <span>V1.0</span>
          </div>
          <div className="mc-planner-body">
            <div className="mc-row-xp">
              <span>Système de niveaux XP</span>
              <em>Niv. 1 → ∞</em>
            </div>
            <div className="mc-lbar xp">
              <i style={{ width: "78%", background: "#c9882e" }} />
            </div>

            <div className="mc-line">
              <Briefcase className="w-[19px] h-[19px]" aria-hidden="true" />
              <div>
                <span>Projets &amp; Fiches détaillées</span>
                <div className="mc-lbar">
                  <i style={{ width: "85%", background: "#5c7a3b" }} />
                </div>
              </div>
            </div>

            <div className="mc-line">
              <RefreshCw className="w-[19px] h-[19px]" aria-hidden="true" />
              <div>
                <span>Habit Tracker 31 jours</span>
                <div className="mc-lbar">
                  <i style={{ width: "70%", background: "#b9605d" }} />
                </div>
              </div>
            </div>

            <div className="mc-line">
              <Target className="w-[19px] h-[19px]" aria-hidden="true" />
              <div>
                <span>Objectifs Annuel → Hebdo</span>
                <div className="mc-lbar">
                  <i style={{ width: "92%", background: "#4e7096" }} />
                </div>
              </div>
            </div>

            <div className="mc-days" aria-hidden="true">
              {Array.from({ length: 31 }, (_, idx) => {
                const day = idx + 1;
                const cls = day === 23 ? "today" : ON_DAYS.has(day) ? "on" : "";
                return (
                  <i key={day} className={cls}>
                    {day}
                  </i>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Binder Modules Section */}
      <section className="mc-wrap mc-binder" aria-label="Modules">
        <article>
          <h2 style={{ background: "#5c7a3b", color: "#fbf9ee" }}>
            <Target className="w-[19px] h-[19px] shrink-0" aria-hidden="true" />
            Projets &amp; Objectifs
          </h2>
          <p>Hiérarchie annuelle, mensuelle et hebdomadaire reliée à vos tâches.</p>
        </article>
        <article>
          <h2 style={{ background: "#c7bde0", color: "#2e3a23" }}>
            <RefreshCw className="w-[19px] h-[19px] shrink-0" aria-hidden="true" />
            Routines &amp; Gamification
          </h2>
          <p>Grille d&apos;habitudes 31 jours, séries actives et progression par niveaux XP.</p>
        </article>
        <article>
          <h2 style={{ background: "#b3cbe1", color: "#2e3a23" }}>
            <Calendar className="w-[19px] h-[19px] shrink-0" aria-hidden="true" />
            Agenda &amp; Priorités
          </h2>
          <p>Calendrier multi-vues avec détection de chevauchements et matrice d&apos;Eisenhower.</p>
        </article>
        <article>
          <h2 style={{ background: "#e3b0ae", color: "#2e3a23" }}>
            <BarChart3 className="w-[19px] h-[19px] shrink-0" aria-hidden="true" />
            Journal &amp; Analytics
          </h2>
          <p>Bilans structurés et statistiques calculées en direct sur vos vraies données.</p>
        </article>
      </section>

      <footer>
        <strong>MINDCRAFT</strong> — Organize your life. Control your time. Build your future.
      </footer>
    </div>
  );
}
