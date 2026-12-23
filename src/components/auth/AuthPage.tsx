"use client";

import React, { useState } from "react";
import { useMindCraft } from "@/store/MindCraftContext";
import "@/app/landing.css";

export function AuthPage() {
  const { authScreen, setAuthScreen, login, register } = useMindCraft();
  const isRegister = authScreen === "register";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isRegister) {
      if (password.length < 8) {
        setError("Le mot de passe doit contenir au moins 8 caractères.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Les mots de passe ne correspondent pas.");
        return;
      }
    }

    setLoading(true);
    try {
      if (isRegister) {
        const parts = fullName.trim().split(/\s+/);
        const firstName = parts[0] || "";
        const lastName = parts.slice(1).join(" ") || "";
        const res = await register({ firstName, lastName, email, password });
        if (!res.ok) setError(res.error || "Une erreur est survenue.");
      } else {
        const res = await login(email, password);
        if (!res.ok) setError(res.error || "Identifiants invalides.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mc-landing flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[420px] flex flex-col items-center gap-5 animate-mc-scale-in">
        {/* Centered MINDCRAFT wordmark above card */}
        <button
          type="button"
          onClick={() => setAuthScreen("splash")}
          className="font-display text-lg sm:text-xl tracking-[0.2em] text-[#5c7a3b] hover:opacity-80 transition-opacity cursor-pointer"
          aria-label="Retour à la page d'accueil MINDCRAFT"
        >
          MINDCRAFT
        </button>

        {/* Minimalist Planner Auth Card matching screenshot */}
        <div className="mc-planner w-full">
          <div className="mc-planner-head">
            <span>{isRegister ? "CRÉER UN COMPTE" : "SE CONNECTER"}</span>
          </div>

          <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
            {isRegister && (
              <div>
                <label
                  htmlFor="auth-fullname"
                  className="block text-[13px] font-bold text-[#2e3a23] mb-1.5"
                >
                  Nom complet
                </label>
                <input
                  id="auth-fullname"
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg bg-white border border-[#c8cdb0] text-sm text-[#2e3a23] focus:outline-none focus:border-[#5c7a3b] focus:ring-2 focus:ring-[#5c7a3b]/20"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-[13px] font-bold text-[#2e3a23] mb-1.5"
              >
                Adresse e-mail
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg bg-white border border-[#c8cdb0] text-sm text-[#2e3a23] focus:outline-none focus:border-[#5c7a3b] focus:ring-2 focus:ring-[#5c7a3b]/20"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-[13px] font-bold text-[#2e3a23] mb-1.5"
              >
                Mot de passe
              </label>
              <input
                id="auth-password"
                type={showPasswords ? "text" : "password"}
                required
                minLength={isRegister ? 8 : 1}
                autoComplete={isRegister ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg bg-white border border-[#c8cdb0] text-sm text-[#2e3a23] focus:outline-none focus:border-[#5c7a3b] focus:ring-2 focus:ring-[#5c7a3b]/20"
              />
              {isRegister && (
                <p className="text-[11px] text-[#56614a] mt-1">8 caractères minimum.</p>
              )}
            </div>

            {isRegister && (
              <div>
                <label
                  htmlFor="auth-confirm"
                  className="block text-[13px] font-bold text-[#2e3a23] mb-1.5"
                >
                  Confirmer le mot de passe
                </label>
                <input
                  id="auth-confirm"
                  type={showPasswords ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg bg-white border border-[#c8cdb0] text-sm text-[#2e3a23] focus:outline-none focus:border-[#5c7a3b] focus:ring-2 focus:ring-[#5c7a3b]/20"
                />
              </div>
            )}

            <label className="flex items-center gap-2.5 text-xs text-[#2e3a23] cursor-pointer select-none pt-0.5">
              <input
                type="checkbox"
                checked={showPasswords}
                onChange={(e) => setShowPasswords(e.target.checked)}
                className="w-4 h-4 accent-[#5c7a3b] rounded cursor-pointer"
              />
              <span>
                {isRegister ? "Afficher les mots de passe" : "Afficher le mot de passe"}
              </span>
            </label>

            {error && (
              <div
                role="alert"
                className="p-2.5 rounded-lg bg-[#f0a59b]/40 border border-[#b5645f] text-xs font-bold text-[#2e3a23]"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mc-lbtn solid w-full mt-1"
            >
              {loading
                ? "Chargement..."
                : isRegister
                ? "Créer mon compte"
                : "Se connecter"}
            </button>

            <p className="text-center text-xs text-[#56614a] pt-1">
              {isRegister ? (
                <>
                  Déjà un compte ?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setAuthScreen("login");
                    }}
                    className="underline font-bold text-[#2e3a23] hover:text-[#5c7a3b] cursor-pointer"
                  >
                    Se connecter
                  </button>
                </>
              ) : (
                <>
                  Pas encore de compte ?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setAuthScreen("register");
                    }}
                    className="underline font-bold text-[#2e3a23] hover:text-[#5c7a3b] cursor-pointer"
                  >
                    Créer un compte
                  </button>
                </>
              )}
            </p>
          </form>
        </div>

        <button
          type="button"
          onClick={() => setAuthScreen("splash")}
          className="text-xs text-[#56614a] underline hover:text-[#2e3a23] cursor-pointer"
        >
          ← Retour à l&apos;accueil
        </button>
      </div>
    </div>
  );
}
