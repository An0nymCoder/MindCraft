"use client";

import React, { useState } from "react";
import { Download, Lock, LogOut, RotateCcw, Upload } from "lucide-react";
import { useMindCraft } from "@/store/MindCraftContext";
import { PlannerBox } from "@/components/ui/PlannerBox";
import type { UserSettings } from "@/types/mindcraft";

const ACCENTS: { id: UserSettings["accentColor"]; label: string; swatch: string }[] = [
  { id: "sage", label: "Sage (Défaut)", swatch: "#5C7A3C" },
  { id: "terracotta", label: "Terracotta", swatch: "#B5645F" },
  { id: "slate", label: "Bleu Ardoise", swatch: "#4E7294" },
  { id: "lavender", label: "Lavande", swatch: "#6E5D96" },
];

export function SettingsModule() {
  const { state, updateSettings, exportDataJson, importDataJson, clearAllData, logout } =
    useMindCraft();
  const { settings } = state;

  const [importMsg, setImportMsg] = useState<string | null>(null);
  const [pinDraft, setPinDraft] = useState(settings.pinCode);

  const handleDownloadBackup = () => {
    const json = exportDataJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mindcraft-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importDataJson(String(reader.result || ""));
      setImportMsg(
        res.ok
          ? "Sauvegarde restaurée avec succès !"
          : `Erreur lors de l'import : ${res.error}`
      );
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <span className="mc-tag">Personnalisation, Sécurité & Données</span>
        <h1 className="font-display text-xl sm:text-2xl mt-2">SETTINGS</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Appearance */}
        <PlannerBox title="Apparence & Thème" bandColor="green">
          <div className="p-4 flex flex-col gap-4 text-sm">
            <div>
              <div className="text-xs font-bold mb-2">Mode visuel</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => updateSettings({ theme: "paper" })}
                  className={`mc-btn text-xs ${
                    settings.theme === "paper" ? "mc-btn-primary" : "mc-btn-secondary"
                  }`}
                >
                  Papier Planner (Clair)
                </button>
                <button
                  type="button"
                  onClick={() => updateSettings({ theme: "dark" })}
                  className={`mc-btn text-xs ${
                    settings.theme === "dark" ? "mc-btn-primary" : "mc-btn-secondary"
                  }`}
                >
                  Olive Night (Sombre)
                </button>
              </div>
            </div>

            <div>
              <div className="text-xs font-bold mb-2">Couleur d&apos;accent</div>
              <div className="grid grid-cols-2 gap-2">
                {ACCENTS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => updateSettings({ accentColor: a.id })}
                    className={`mc-btn text-xs justify-start ${
                      settings.accentColor === a.id ? "mc-btn-primary" : "mc-btn-secondary"
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                      style={{ backgroundColor: a.swatch }}
                    />
                    {a.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Format de date</label>
                <select
                  value={settings.dateFormat}
                  onChange={(e) =>
                    updateSettings({
                      dateFormat: e.target.value as UserSettings["dateFormat"],
                    })
                  }
                  className="mc-input w-full text-xs"
                >
                  <option value="DD/MM/YYYY">JJ/MM/AAAA</option>
                  <option value="YYYY-MM-DD">AAAA-MM-JJ</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Fuseau horaire</label>
                <input
                  value={settings.timezone}
                  onChange={(e) => updateSettings({ timezone: e.target.value })}
                  className="mc-input w-full text-xs"
                />
              </div>
            </div>
          </div>
        </PlannerBox>

        {/* Notifications */}
        <PlannerBox title="Préférences de notifications" bandColor="blue">
          <div className="divide-y divide-[var(--mc-divider)]">
            {(
              [
                ["tasks", "Rappels de tâches quotidiennes"],
                ["schedule", "Rappels d'activités de l'emploi du temps"],
                ["deadlines", "Alertes d'échéances projets & cours"],
                ["goals", "Suivi hebdomadaire des objectifs"],
                ["routines", "Rappels des habitudes & routines"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="mc-row justify-between cursor-pointer">
                <span className="text-xs sm:text-sm">{label}</span>
                <input
                  type="checkbox"
                  checked={settings.notifications[key]}
                  onChange={(e) =>
                    updateSettings({
                      notifications: {
                        ...settings.notifications,
                        [key]: e.target.checked,
                      },
                    })
                  }
                  className="w-4 h-4 accent-[var(--mc-accent)] cursor-pointer"
                />
              </label>
            ))}
          </div>
        </PlannerBox>

        {/* Security / PIN Lock */}
        <PlannerBox title="Confidentialité & Verrouillage PIN" bandColor="lavender">
          <div className="p-4 flex flex-col gap-3 text-xs">
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span className="font-bold flex items-center gap-2">
                <Lock className="w-4 h-4 text-[var(--mc-accent)]" />
                Activer le verrouillage par code PIN à l&apos;ouverture
              </span>
              <input
                type="checkbox"
                checked={settings.pinLockEnabled}
                onChange={(e) => updateSettings({ pinLockEnabled: e.target.checked })}
                className="w-4 h-4 accent-[var(--mc-accent)] cursor-pointer"
              />
            </label>
            <div className="flex items-center gap-2">
              <input
                type="password"
                inputMode="numeric"
                maxLength={8}
                value={pinDraft}
                onChange={(e) => setPinDraft(e.target.value)}
                className="mc-input flex-1"
                placeholder="Code PIN (ex: 2026)"
              />
              <button
                type="button"
                onClick={() => updateSettings({ pinCode: pinDraft || "2026" })}
                className="mc-btn mc-btn-secondary text-xs"
              >
                Mettre à jour
              </button>
            </div>
            <p className="text-[var(--mc-muted)]">
              Toutes vos données restent stockées localement sur votre appareil et ne sont jamais
              exposées publiquement.
            </p>
          </div>
        </PlannerBox>

        {/* Data Export / Import / Reset */}
        <PlannerBox title="Données, Sauvegarde & Export" bandColor="pink">
          <div className="p-4 flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="mc-btn mc-btn-primary text-xs"
              >
                <Download className="w-4 h-4" /> Exporter JSON
              </button>

              <label className="mc-btn mc-btn-secondary text-xs cursor-pointer">
                <Upload className="w-4 h-4" /> Restaurer JSON
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleFileImport}
                  className="sr-only"
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      "Effacer toutes vos données enregistrées dans ce compte ? Cette action est irréversible."
                    )
                  ) {
                    clearAllData();
                    setImportMsg("Toutes vos données ont été effacées.");
                  }
                }}
                className="mc-btn mc-btn-danger text-xs"
              >
                <RotateCcw className="w-4 h-4" /> Effacer mes données
              </button>

              <button
                type="button"
                onClick={logout}
                className="mc-btn mc-btn-secondary text-xs"
              >
                <LogOut className="w-4 h-4" /> Se déconnecter
              </button>
            </div>
            {importMsg && (
              <p className="text-xs font-bold text-[var(--mc-accent)]" role="status">
                {importMsg}
              </p>
            )}
          </div>
        </PlannerBox>
      </div>
    </div>
  );
}
