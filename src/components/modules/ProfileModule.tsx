"use client";

import React, { useState } from "react";
import { Award, Briefcase, Edit3, GraduationCap, Plus, Save, Trash2, X } from "lucide-react";
import { useMindCraft } from "@/store/MindCraftContext";
import { PlannerBox } from "@/components/ui/PlannerBox";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Modal } from "@/components/ui/Modal";
import { TODAY_ISO } from "@/lib/utils";
import type { Skill, TimelineItem } from "@/types/mindcraft";

const SKILL_CATEGORIES = [
  "Informatique",
  "Développement logiciel",
  "Intelligence artificielle",
  "Data",
  "Cybersécurité",
  "Communication",
  "Gestion de projets",
  "Compétences personnelles",
];

export function ProfileModule() {
  const {
    state,
    updateProfile,
    addSkill,
    updateSkill,
    deleteSkill,
    addTimelineItem,
    updateTimelineItem,
    deleteTimelineItem,
  } = useMindCraft();
  const { profile } = state;

  const [editingBio, setEditingBio] = useState(false);
  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [location, setLocation] = useState(profile.location);
  const [tagline, setTagline] = useState(profile.tagline);
  const [bio, setBio] = useState(profile.bio);
  const [vision, setVision] = useState(profile.vision);

  const [skillModal, setSkillModal] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [skName, setSkName] = useState("");
  const [skCat, setSkCat] = useState(SKILL_CATEGORIES[1]);
  const [skLevel, setSkLevel] = useState(70);
  const [skTarget, setSkTarget] = useState(90);
  const [skDesc, setSkDesc] = useState("");

  const [tlModal, setTlModal] = useState(false);
  const [editingTl, setEditingTl] = useState<TimelineItem | null>(null);
  const [tlType, setTlType] = useState<TimelineItem["type"]>("academic");
  const [tlTitle, setTlTitle] = useState("");
  const [tlOrg, setTlOrg] = useState("");
  const [tlPeriod, setTlPeriod] = useState("2026");
  const [tlDesc, setTlDesc] = useState("");

  const openCreateSkill = () => {
    setEditingSkill(null);
    setSkName("");
    setSkCat(SKILL_CATEGORIES[1]);
    setSkLevel(70);
    setSkTarget(90);
    setSkDesc("");
    setSkillModal(true);
  };

  const openEditSkill = (sk: Skill) => {
    setEditingSkill(sk);
    setSkName(sk.name);
    setSkCat(sk.category);
    setSkLevel(sk.level);
    setSkTarget(sk.target);
    setSkDesc(sk.description);
    setSkillModal(true);
  };

  const openCreateTl = () => {
    setEditingTl(null);
    setTlType("academic");
    setTlTitle("");
    setTlOrg("");
    setTlPeriod("2026");
    setTlDesc("");
    setTlModal(true);
  };

  const openEditTl = (item: TimelineItem) => {
    setEditingTl(item);
    setTlType(item.type);
    setTlTitle(item.title);
    setTlOrg(item.organization);
    setTlPeriod(item.period);
    setTlDesc(item.description);
    setTlModal(true);
  };

  const [newValue, setNewValue] = useState("");
  const [newStrength, setNewStrength] = useState("");
  const [newWeakness, setNewWeakness] = useState("");
  const [newImprovement, setNewImprovement] = useState("");
  const [newAmbition, setNewAmbition] = useState("");

  const addProfileListItem = (
    field: "values" | "strengths" | "weaknesses" | "improvements" | "ambitions",
    raw: string,
    clear: () => void
  ) => {
    const val = raw.trim();
    if (!val) return;
    const current = profile[field] ?? [];
    if (!current.includes(val)) {
      updateProfile({ [field]: [...current, val] });
    }
    clear();
  };

  const removeProfileListItem = (
    field: "values" | "strengths" | "weaknesses" | "improvements" | "ambitions",
    item: string
  ) => {
    const current = profile[field] ?? [];
    updateProfile({ [field]: current.filter((x) => x !== item) });
  };

  const editProfileListItem = (
    field: "values" | "strengths" | "weaknesses" | "improvements" | "ambitions",
    oldItem: string
  ) => {
    const next = window.prompt("Modifier l'élément :", oldItem);
    if (next == null) return;
    const trimmed = next.trim();
    if (!trimmed || trimmed === oldItem) return;
    const current = profile[field] ?? [];
    updateProfile({
      [field]: current.map((x) => (x === oldItem ? trimmed : x)),
    });
  };

  const saveProfile = () => {
    updateProfile({ firstName, lastName, location, tagline, bio, vision });
    setEditingBio(false);
  };

  const handleSaveSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!skName.trim()) return;
    const payload = {
      name: skName.trim(),
      category: skCat,
      level: skLevel,
      target: skTarget,
      description: skDesc.trim(),
    };
    if (editingSkill) {
      updateSkill(editingSkill.id, payload);
    } else {
      addSkill({ ...payload, acquiredDate: TODAY_ISO });
    }
    setEditingSkill(null);
    setSkName("");
    setSkDesc("");
    setSkillModal(false);
  };

  const handleSaveTimeline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tlTitle.trim()) return;
    const payload = {
      type: tlType,
      title: tlTitle.trim(),
      organization: tlOrg.trim(),
      period: tlPeriod.trim(),
      description: tlDesc.trim(),
    };
    if (editingTl) {
      updateTimelineItem(editingTl.id, payload);
    } else {
      addTimelineItem(payload);
    }
    setEditingTl(null);
    setTlTitle("");
    setTlOrg("");
    setTlDesc("");
    setTlModal(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="mc-tag">Identité, Compétences & Vision Board</span>
          <h1 className="font-display text-xl sm:text-2xl mt-2">MY PROFILE</h1>
        </div>
        <button
          type="button"
          onClick={() => (editingBio ? saveProfile() : setEditingBio(true))}
          className="mc-btn mc-btn-primary"
        >
          {editingBio ? (
            <>
              <Save className="w-4 h-4" /> Enregistrer le profil
            </>
          ) : (
            <>
              <Edit3 className="w-4 h-4" /> Modifier mon profil
            </>
          )}
        </button>
      </div>

      {/* IDENTITY + VISION */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-4">
        <PlannerBox title="Identité personnelle" bandColor="green">
          <div className="p-4 flex flex-col gap-3">
            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-xl bg-[var(--mc-accent)] text-[var(--mc-accent-fg)] font-display text-xl flex items-center justify-center border-2 border-[var(--mc-border)] shrink-0">
                {((profile.firstName?.[0] || "") + (profile.lastName?.[0] || "")).toUpperCase() ||
                  "MC"}
              </div>
              <div className="min-w-0 flex-1">
                {editingBio ? (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="mc-input py-1 text-xs"
                      placeholder="Prénom"
                    />
                    <input
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="mc-input py-1 text-xs"
                      placeholder="Nom"
                    />
                  </div>
                ) : (
                  <h2 className="font-display text-lg truncate">
                    {profile.firstName} {profile.lastName}
                  </h2>
                )}
                <div className="text-xs text-[var(--mc-muted)] mt-0.5">
                  {editingBio ? (
                    <input
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="mc-input py-1 text-xs w-full mt-1"
                      placeholder="Localisation"
                    />
                  ) : (
                    `${profile.location} · ${profile.email}`
                  )}
                </div>
              </div>
            </div>

            <div>
              <div className="text-xs font-bold mb-1">Devise personnelle</div>
              {editingBio ? (
                <input
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="mc-input w-full text-xs"
                />
              ) : (
                <span className="mc-tag">{profile.tagline}</span>
              )}
            </div>

            <div>
              <div className="text-xs font-bold mb-1">Présentation</div>
              {editingBio ? (
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="mc-input w-full text-xs"
                />
              ) : (
                <p className="text-xs leading-relaxed text-[var(--mc-muted)]">{profile.bio}</p>
              )}
            </div>
          </div>
        </PlannerBox>

        {/* VISION BOARD */}
        <PlannerBox title="Vision Board Personnel" bandColor="lavender">
          <div className="p-4 flex flex-col gap-4">
            {/* Ma vision de vie */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider mb-1">
                Ma vision de vie
              </div>
              {editingBio ? (
                <textarea
                  rows={3}
                  value={vision}
                  onChange={(e) => setVision(e.target.value)}
                  placeholder="Décrivez votre vision de vie à 3-5 ans..."
                  className="mc-input w-full text-xs"
                />
              ) : (
                <p className="text-xs leading-relaxed p-2.5 rounded-lg bg-[var(--mc-bg)] border border-[var(--mc-border)]">
                  {profile.vision || (
                    <span className="italic text-[var(--mc-muted)]">
                      Cliquez sur « Modifier mon profil » pour définir votre vision de vie.
                    </span>
                  )}
                </p>
              )}
            </div>

            {/* Valeurs & Forces */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <div className="text-xs font-bold mb-1.5">Mes valeurs</div>
                <div className="flex flex-wrap gap-1.5">
                  {(profile.values ?? []).length === 0 ? (
                    <span className="text-[11px] italic text-[var(--mc-muted)]">
                      Aucune valeur ajoutée
                    </span>
                  ) : (
                    profile.values.map((v) => (
                      <span
                        key={v}
                        className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-[var(--mc-band-green)] text-[var(--mc-band-green-fg)] font-bold"
                      >
                        {v}
                        {editingBio && (
                          <>
                            <button
                              type="button"
                              onClick={() => editProfileListItem("values", v)}
                              aria-label={`Modifier ${v}`}
                              className="hover:opacity-75 cursor-pointer"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeProfileListItem("values", v)}
                              aria-label={`Supprimer ${v}`}
                              className="hover:opacity-75 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </>
                        )}
                      </span>
                    ))
                  )}
                </div>
                {editingBio && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addProfileListItem("values", newValue, () => setNewValue(""));
                    }}
                    className="flex gap-1.5 mt-2"
                  >
                    <input
                      value={newValue}
                      onChange={(e) => setNewValue(e.target.value)}
                      placeholder="Ajouter une valeur..."
                      className="mc-input flex-1 py-1 text-xs"
                    />
                    <button
                      type="submit"
                      className="mc-btn mc-btn-secondary py-1 px-2 text-xs min-h-[30px]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </form>
                )}
              </div>

              <div>
                <div className="text-xs font-bold mb-1.5">Mes forces</div>
                <div className="flex flex-wrap gap-1.5">
                  {(profile.strengths ?? []).length === 0 ? (
                    <span className="text-[11px] italic text-[var(--mc-muted)]">
                      Aucune force ajoutée
                    </span>
                  ) : (
                    profile.strengths.map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-[var(--mc-band-blue)] text-[var(--mc-band-blue-fg)] font-bold"
                      >
                        {s}
                        {editingBio && (
                          <>
                            <button
                              type="button"
                              onClick={() => editProfileListItem("strengths", s)}
                              aria-label={`Modifier ${s}`}
                              className="hover:opacity-75 cursor-pointer"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeProfileListItem("strengths", s)}
                              aria-label={`Supprimer ${s}`}
                              className="hover:opacity-75 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </>
                        )}
                      </span>
                    ))
                  )}
                </div>
                {editingBio && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addProfileListItem("strengths", newStrength, () => setNewStrength(""));
                    }}
                    className="flex gap-1.5 mt-2"
                  >
                    <input
                      value={newStrength}
                      onChange={(e) => setNewStrength(e.target.value)}
                      placeholder="Ajouter une force..."
                      className="mc-input flex-1 py-1 text-xs"
                    />
                    <button
                      type="submit"
                      className="mc-btn mc-btn-secondary py-1 px-2 text-xs min-h-[30px]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </form>
                )}
              </div>

              {/* Faiblesses */}
              <div>
                <div className="text-xs font-bold mb-1.5">Mes faiblesses</div>
                <div className="flex flex-wrap gap-1.5">
                  {(profile.weaknesses ?? []).length === 0 ? (
                    <span className="text-[11px] italic text-[var(--mc-muted)]">
                      Aucune faiblesse ajoutée
                    </span>
                  ) : (
                    profile.weaknesses.map((w) => (
                      <span
                        key={w}
                        className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-[var(--mc-band-pink)] text-[var(--mc-band-pink-fg)] font-bold"
                      >
                        {w}
                        {editingBio && (
                          <>
                            <button
                              type="button"
                              onClick={() => editProfileListItem("weaknesses", w)}
                              aria-label={`Modifier ${w}`}
                              className="hover:opacity-75 cursor-pointer"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeProfileListItem("weaknesses", w)}
                              aria-label={`Supprimer ${w}`}
                              className="hover:opacity-75 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </>
                        )}
                      </span>
                    ))
                  )}
                </div>
                {editingBio && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addProfileListItem("weaknesses", newWeakness, () => setNewWeakness(""));
                    }}
                    className="flex gap-1.5 mt-2"
                  >
                    <input
                      value={newWeakness}
                      onChange={(e) => setNewWeakness(e.target.value)}
                      placeholder="Ajouter une faiblesse..."
                      className="mc-input flex-1 py-1 text-xs"
                    />
                    <button
                      type="submit"
                      className="mc-btn mc-btn-secondary py-1 px-2 text-xs min-h-[30px]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </form>
                )}
              </div>

              {/* Domaines d'amélioration */}
              <div>
                <div className="text-xs font-bold mb-1.5">Domaines d&apos;amélioration</div>
                <div className="flex flex-wrap gap-1.5">
                  {(profile.improvements ?? []).length === 0 ? (
                    <span className="text-[11px] italic text-[var(--mc-muted)]">
                      Aucun axe ajouté
                    </span>
                  ) : (
                    profile.improvements.map((imp) => (
                      <span
                        key={imp}
                        className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-[var(--mc-band-lavender)] text-[var(--mc-band-lavender-fg)] font-bold"
                      >
                        {imp}
                        {editingBio && (
                          <>
                            <button
                              type="button"
                              onClick={() => editProfileListItem("improvements", imp)}
                              aria-label={`Modifier ${imp}`}
                              className="hover:opacity-75 cursor-pointer"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeProfileListItem("improvements", imp)}
                              aria-label={`Supprimer ${imp}`}
                              className="hover:opacity-75 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </>
                        )}
                      </span>
                    ))
                  )}
                </div>
                {editingBio && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addProfileListItem("improvements", newImprovement, () =>
                        setNewImprovement("")
                      );
                    }}
                    className="flex gap-1.5 mt-2"
                  >
                    <input
                      value={newImprovement}
                      onChange={(e) => setNewImprovement(e.target.value)}
                      placeholder="Ajouter un axe..."
                      className="mc-input flex-1 py-1 text-xs"
                    />
                    <button
                      type="submit"
                      className="mc-btn mc-btn-secondary py-1 px-2 text-xs min-h-[30px]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Ambitions clés */}
            <div>
              <div className="text-xs font-bold mb-1.5">Mes ambitions clés</div>
              {(profile.ambitions ?? []).length === 0 ? (
                <p className="text-[11px] italic text-[var(--mc-muted)]">
                  Aucune ambition ajoutée
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {profile.ambitions.map((a) => (
                    <li
                      key={a}
                      className="flex items-center justify-between gap-2 text-xs px-2.5 py-1.5 rounded-lg bg-[var(--mc-bg)] border border-[var(--mc-divider)]"
                    >
                      <span>✦ {a}</span>
                      {editingBio && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => editProfileListItem("ambitions", a)}
                            aria-label={`Modifier ${a}`}
                            className="p-0.5 rounded hover:bg-[var(--mc-sidebar)] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-[var(--mc-muted)]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeProfileListItem("ambitions", a)}
                            aria-label={`Supprimer ${a}`}
                            className="p-0.5 rounded hover:bg-[#F0A59B]/40 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5 text-[#B5645F]" />
                          </button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {editingBio && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addProfileListItem("ambitions", newAmbition, () => setNewAmbition(""));
                  }}
                  className="flex gap-1.5 mt-2"
                >
                  <input
                    value={newAmbition}
                    onChange={(e) => setNewAmbition(e.target.value)}
                    placeholder="Ajouter une ambition clé..."
                    className="mc-input flex-1 py-1 text-xs"
                  />
                  <button
                    type="submit"
                    className="mc-btn mc-btn-primary py-1 px-3 text-xs min-h-[32px]"
                  >
                    <Plus className="w-3.5 h-3.5" /> Ajouter
                  </button>
                </form>
              )}
            </div>
          </div>
        </PlannerBox>
      </div>

      {/* SKILLS MATRIX */}
      <PlannerBox
        title={`Compétences (${profile.skills.length})`}
        bandColor="blue"
        bandRight={
          editingBio ? (
            <button
              type="button"
              onClick={openCreateSkill}
              className="text-[11px] font-bold underline cursor-pointer flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Ajouter
            </button>
          ) : undefined
        }
      >
        {profile.skills.length === 0 ? (
          <div className="p-5 text-xs text-[var(--mc-muted)] text-center">
            Aucune compétence enregistrée.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-0">
            {profile.skills.map((sk) => (
              <div
                key={sk.id}
                className="p-3.5 border-b border-[var(--mc-divider)] md:odd:border-r flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm">{sk.name}</div>
                    <div className="text-[11px] text-[var(--mc-muted)]">{sk.category}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold">
                      {sk.level}% <span className="text-[var(--mc-muted)]">/ {sk.target}%</span>
                    </span>
                    {editingBio && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditSkill(sk)}
                          aria-label={`Modifier ${sk.name}`}
                          className="p-1 rounded hover:bg-[var(--mc-sidebar)] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-[var(--mc-muted)]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSkill(sk.id)}
                          aria-label={`Supprimer ${sk.name}`}
                          className="p-1 rounded hover:bg-[#F0A59B]/40 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-[#B5645F]" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <ProgressBar value={sk.level} />
                  {editingBio && (
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={sk.level}
                      onChange={(e) => updateSkill(sk.id, { level: Number(e.target.value) })}
                      aria-label={`Niveau ${sk.name}`}
                      className="w-20 accent-[var(--mc-accent)]"
                    />
                  )}
                </div>
                {sk.description && (
                  <p className="text-[11px] text-[var(--mc-muted)]">{sk.description}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </PlannerBox>

      {/* TIMELINE */}
      <PlannerBox
        title="Parcours académique, professionnel & certifications"
        bandColor="pink"
        bandRight={
          editingBio ? (
            <button
              type="button"
              onClick={openCreateTl}
              className="text-[11px] font-bold underline cursor-pointer flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Ajouter
            </button>
          ) : undefined
        }
      >
        {profile.timeline.length === 0 ? (
          <div className="p-5 text-xs text-[var(--mc-muted)] text-center">
            Aucune étape de parcours enregistrée.
          </div>
        ) : (
          <div className="divide-y divide-[var(--mc-divider)]">
            {profile.timeline.map((item) => {
              const Icon =
                item.type === "academic"
                  ? GraduationCap
                  : item.type === "professional"
                  ? Briefcase
                  : Award;
              return (
                <div key={item.id} className="p-3.5 flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-[var(--mc-sidebar)] border border-[var(--mc-border)] shrink-0">
                    <Icon className="w-4 h-4 text-[var(--mc-accent)]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-sm">{item.title}</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-[var(--mc-sidebar)]">
                        {item.period}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-[var(--mc-muted)] mt-0.5">
                      {item.organization}
                    </div>
                    {item.description && (
                      <p className="text-xs text-[var(--mc-muted)] mt-1">{item.description}</p>
                    )}
                  </div>
                  {editingBio && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditTl(item)}
                        aria-label="Modifier cette étape"
                        className="p-1.5 rounded hover:bg-[var(--mc-sidebar)] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-[var(--mc-muted)]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTimelineItem(item.id)}
                        aria-label="Supprimer cette étape"
                        className="p-1.5 rounded hover:bg-[#F0A59B]/40 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-[#B5645F]" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </PlannerBox>

      {/* Add / Edit Skill Modal */}
      <Modal
        open={skillModal}
        onClose={() => setSkillModal(false)}
        title={editingSkill ? "Modifier la compétence" : "Ajouter une compétence"}
        bandColor="blue"
      >
        <form onSubmit={handleSaveSkill} className="flex flex-col gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Nom *</label>
            <input
              required
              value={skName}
              onChange={(e) => setSkName(e.target.value)}
              className="mc-input w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Catégorie</label>
            <select
              value={skCat}
              onChange={(e) => setSkCat(e.target.value)}
              className="mc-input w-full"
            >
              {SKILL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Niveau actuel (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={skLevel}
                onChange={(e) => setSkLevel(Number(e.target.value))}
                className="mc-input w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Objectif (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={skTarget}
                onChange={(e) => setSkTarget(Number(e.target.value))}
                className="mc-input w-full"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Description</label>
            <input
              value={skDesc}
              onChange={(e) => setSkDesc(e.target.value)}
              className="mc-input w-full"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSkillModal(false)}
              className="mc-btn mc-btn-secondary"
            >
              Annuler
            </button>
            <button type="submit" className="mc-btn mc-btn-primary">
              Ajouter
            </button>
          </div>
        </form>
      </Modal>

      {/* Add / Edit Timeline Modal */}
      <Modal
        open={tlModal}
        onClose={() => setTlModal(false)}
        title={editingTl ? "Modifier l'étape du parcours" : "Ajouter une étape au parcours"}
        bandColor="pink"
      >
        <form onSubmit={handleSaveTimeline} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Type</label>
              <select
                value={tlType}
                onChange={(e) => setTlType(e.target.value as TimelineItem["type"])}
                className="mc-input w-full"
              >
                <option value="academic">Académique</option>
                <option value="professional">Professionnel</option>
                <option value="certification">Certification</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Période</label>
              <input
                value={tlPeriod}
                onChange={(e) => setTlPeriod(e.target.value)}
                className="mc-input w-full"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Intitulé *</label>
            <input
              required
              value={tlTitle}
              onChange={(e) => setTlTitle(e.target.value)}
              className="mc-input w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Établissement / Entreprise</label>
            <input
              value={tlOrg}
              onChange={(e) => setTlOrg(e.target.value)}
              className="mc-input w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Description</label>
            <textarea
              rows={2}
              value={tlDesc}
              onChange={(e) => setTlDesc(e.target.value)}
              className="mc-input w-full"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTlModal(false)}
              className="mc-btn mc-btn-secondary"
            >
              Annuler
            </button>
            <button type="submit" className="mc-btn mc-btn-primary">
              Ajouter
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
