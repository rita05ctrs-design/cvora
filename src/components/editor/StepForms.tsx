"use client";

import React, { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  EyeOff,
  Lightbulb,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from "lucide-react";
import {
  CAREER_SECTORS,
  COMMON_INTEREST_CHIPS,
  composeSmartSummary,
  findMatchingSectorForRole,
  type SummaryTone,
} from "@/lib/express/careerCatalog";
import {
  createId,
  type CefrLevel,
  type CoreSectionId,
  type CvDocument,
  type CustomSection,
  type SkillLevel,
} from "@/types/cv";
import { useApp } from "@/components/providers/AppProviders";
import { CV_LABELS } from "@/lib/i18n/cvLabels";

interface StepFormsProps {
  cv: CvDocument;
  activeStep: string;
  onChange: (updater: (prev: CvDocument) => CvDocument) => void;
  onDuplicateSection: (sectionId: string) => void;
  onToggleSectionHidden: (sectionId: string) => void;
  onDeleteCustomSection: (sectionId: string) => void;
  onOpenAiWithText: (text: string, mode: "improve" | "rewrite_experience" | "generate_summary") => void;
}

const INPUT_CLASS =
  "w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] outline-none transition-colors focus:border-blue-600 focus:bg-[var(--surface-card)]";

const LABEL_CLASS = "mb-1 block text-xs font-semibold text-[var(--ink-secondary)]";

const QUICK_SKILLS_BY_LOCALE = {
  fr: [
    "Gestion de projet",
    "Service client",
    "Microsoft Excel",
    "Communication",
    "Travail en équipe",
    "Organisation",
    "Figma",
    "SQL",
    "Python",
    "Analyse de données",
    "Vente & conseil",
    "Résolution de problèmes",
  ],
  en: [
    "Project Management",
    "Customer Service",
    "Microsoft Excel",
    "Communication",
    "Teamwork",
    "Organization",
    "Figma",
    "SQL",
    "Python",
    "Data Analysis",
    "Sales",
    "Problem Solving",
  ],
  de: [
    "Projektmanagement",
    "Kundenservice",
    "Microsoft Excel",
    "Kommunikation",
    "Teamfähigkeit",
    "Organisation",
    "Figma",
    "SQL",
    "Python",
    "Datenanalyse",
    "Vertrieb",
    "Problemlösung",
  ],
  lb: [
    "Projetmanagement",
    "Clientsservice",
    "Microsoft Excel",
    "Kommunikatioun",
    "Teamgeescht",
    "Organisatioun",
    "Figma",
    "SQL",
    "Python",
    "Datenanalyse",
    "Verkaf",
    "Problemléisung",
  ],
};

const QUICK_LANGUAGES = {
  fr: ["Français", "Anglais", "Allemand", "Luxembourgeois", "Espagnol", "Italien", "Portugais"],
  en: ["English", "French", "German", "Luxembourgish", "Spanish", "Italian", "Portuguese"],
  de: ["Deutsch", "Englisch", "Französisch", "Luxemburgisch", "Spanisch", "Italienisch", "Portugiesisch"],
  lb: ["Lëtzebuergesch", "Franséisch", "Däitsch", "Englesch", "Portugisesch", "Italienesch", "Spuenesch"],
};

function moveArrayItem<T>(arr: T[], index: number, delta: number): T[] {
  const target = index + delta;
  if (target < 0 || target >= arr.length) return arr;
  const next = [...arr];
  const [item] = next.splice(index, 1);
  next.splice(target, 0, item);
  return next;
}

export function StepForms({
  cv,
  activeStep,
  onChange,
  onDuplicateSection,
  onToggleSectionHidden,
  onDeleteCustomSection,
  onOpenAiWithText,
}: StepFormsProps) {
  const { t, uiLocale } = useApp();
  const [showExample, setShowExample] = useState(false);
  const [showOptionalPersonal, setShowOptionalPersonal] = useState(
    Boolean(
      cv.personal.linkedin ||
        cv.personal.website ||
        cv.personal.github ||
        cv.personal.drivingLicense ||
        cv.personal.nationality ||
        cv.personal.availability
    )
  );
  const [skillInput, setSkillInput] = useState("");
  const [skillCategoryInput, setSkillCategoryInput] = useState("");
  const [bulletSectorOverride, setBulletSectorOverride] = useState<string>("");
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const isCore = activeStep in t.editor.steps;
  const stepInfo = isCore
    ? t.editor.steps[activeStep as keyof typeof t.editor.steps]
    : null;
  const customSec: CustomSection | undefined = cv.customSections.find(
    (s) => s.id === activeStep
  );
  const isHidden = cv.hiddenSections.includes(activeStep);
  const cvLabels = CV_LABELS[cv.language];

  const handlePhotoUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 280;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        onChange((prev) => ({
          ...prev,
          personal: { ...prev.personal, photoDataUrl: dataUrl },
          design: { ...prev.design, showPhoto: true },
        }));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  };

  const renderSectionHeader = (title: string, guide?: string, example?: string) => (
    <div className="mb-5 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-[family-name:var(--font-jakarta)] text-xl font-bold tracking-tight text-[var(--ink-primary)]">
            {title}
          </h2>
          {guide && (
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">{guide}</p>
          )}
        </div>

        {activeStep !== "personal" && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleSectionHidden(activeStep)}
              title={isHidden ? t.editor.actions.showSection : t.editor.actions.hideSection}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                isHidden
                  ? "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-300"
                  : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)]"
              }`}
            >
              {isHidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">
                {isHidden ? t.editor.actions.showSection : t.editor.actions.hideSection}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onDuplicateSection(activeStep)}
              title={t.editor.actions.duplicateSection}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]"
            >
              <Copy className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.editor.actions.duplicate}</span>
            </button>
          </div>
        )}
      </div>

      {example && (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)]/75 px-3.5 py-2.5">
          <button
            type="button"
            onClick={() => setShowExample((v) => !v)}
            className="flex w-full items-center justify-between gap-2 text-left text-xs font-semibold text-[var(--ink-secondary)]"
          >
            <span className="inline-flex items-center gap-1.5">
              <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
              {t.editor.actions.insertExample}
            </span>
            {showExample ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
          {showExample && (
            <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[var(--ink-secondary)]">
              {example}
            </p>
          )}
        </div>
      )}
    </div>
  );

  // ==================== STEP 1: PERSONAL INFO ====================
  if (activeStep === "personal") {
    return (
      <div>
        {renderSectionHeader(stepInfo!.label, stepInfo!.guide, stepInfo!.example)}

        {/* Photo row */}
        <div className="mb-5 flex items-center gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3.5">
          {cv.personal.photoDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cv.personal.photoDataUrl}
              alt="Portrait"
              className="h-14 w-14 rounded-full object-cover ring-1 ring-black/10"
            />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface-subtle)] text-xs font-bold text-[var(--ink-muted)]">
              {(cv.personal.firstName[0] || "C").toUpperCase()}
              {(cv.personal.lastName[0] || "V").toUpperCase()}
            </div>
          )}
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{t.editor.actions.uploadPhoto}</span>
              </button>
              {cv.personal.photoDataUrl && (
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      personal: { ...prev.personal, photoDataUrl: "" },
                    }))
                  }
                  className="text-xs font-medium text-red-600 hover:underline"
                >
                  {t.editor.actions.removePhoto}
                </button>
              )}
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handlePhotoUpload(f);
                }}
              />
            </div>
            <p className="mt-1 text-[11px] text-[var(--ink-muted)]">
              Optionnel — recadrage carré automatique.
            </p>
          </div>
        </div>

        {/* Core fields */}
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>{t.editor.fields.firstName}</label>
            <input
              type="text"
              value={cv.personal.firstName}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  personal: { ...prev.personal, firstName: e.target.value },
                }))
              }
              placeholder="Camille"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>{t.editor.fields.lastName}</label>
            <input
              type="text"
              value={cv.personal.lastName}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  personal: { ...prev.personal, lastName: e.target.value },
                }))
              }
              placeholder="Laurent"
              className={INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>{t.editor.fields.jobTitle}</label>
            <input
              type="text"
              value={cv.personal.jobTitle}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  personal: { ...prev.personal, jobTitle: e.target.value },
                }))
              }
              placeholder="Ex : Assistant administratif, Développeur Web, Conseiller client…"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>{t.editor.fields.email}</label>
            <input
              type="email"
              value={cv.personal.email}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  personal: { ...prev.personal, email: e.target.value },
                }))
              }
              placeholder="prenom.nom@email.com"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>{t.editor.fields.phone}</label>
            <input
              type="tel"
              value={cv.personal.phone}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  personal: { ...prev.personal, phone: e.target.value },
                }))
              }
              placeholder="+352 621 000 000"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>{t.editor.fields.city}</label>
            <input
              type="text"
              value={cv.personal.city}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  personal: { ...prev.personal, city: e.target.value },
                }))
              }
              placeholder="Luxembourg"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>{t.editor.fields.country}</label>
            <input
              type="text"
              value={cv.personal.country}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  personal: { ...prev.personal, country: e.target.value },
                }))
              }
              placeholder="Luxembourg"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        {/* Progressive disclosure for optional fields */}
        <button
          type="button"
          onClick={() => setShowOptionalPersonal((v) => !v)}
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
        >
          {showOptionalPersonal ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          <span>Liens & informations optionnelles (LinkedIn, site web, permis, disponibilité)</span>
        </button>

        {showOptionalPersonal && (
          <div className="mt-3 grid gap-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLASS}>{t.editor.fields.linkedin}</label>
              <input
                type="text"
                value={cv.personal.linkedin}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    personal: { ...prev.personal, linkedin: e.target.value },
                  }))
                }
                placeholder="linkedin.com/in/votre-profil"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{t.editor.fields.website}</label>
              <input
                type="text"
                value={cv.personal.website}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    personal: { ...prev.personal, website: e.target.value },
                  }))
                }
                placeholder="monportfolio.com"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{t.editor.fields.github}</label>
              <input
                type="text"
                value={cv.personal.github}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    personal: { ...prev.personal, github: e.target.value },
                  }))
                }
                placeholder="github.com/utilisateur"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{t.editor.fields.drivingLicense}</label>
              <input
                type="text"
                value={cv.personal.drivingLicense}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    personal: { ...prev.personal, drivingLicense: e.target.value },
                  }))
                }
                placeholder="Permis B"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{t.editor.fields.nationality}</label>
              <input
                type="text"
                value={cv.personal.nationality}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    personal: { ...prev.personal, nationality: e.target.value },
                  }))
                }
                placeholder="Luxembourgeoise / Française"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{t.editor.fields.availability}</label>
              <input
                type="text"
                value={cv.personal.availability}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    personal: { ...prev.personal, availability: e.target.value },
                  }))
                }
                placeholder="Disponible immédiatement"
                className={INPUT_CLASS}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== STEP 2: SUMMARY ====================
  if (activeStep === "summary") {
    const generateLocalSummary = (tone: SummaryTone) => {
      const level =
        cv.experience.length === 0
          ? "beginner"
          : cv.experience.length === 1
            ? "junior"
            : cv.experience.length === 2
              ? "mid"
              : "senior";
      const composed = composeSmartSummary({
        locale: cv.language,
        role: cv.personal.jobTitle || cv.experience[0]?.role || "",
        level,
        degree: cv.education[0]?.degree,
        skills: cv.skills.map((s) => s.name),
        languages: cv.languages.map((l) => l.language),
        tone,
      });
      onChange((prev) => ({ ...prev, summary: composed }));
    };

    return (
      <div>
        {renderSectionHeader(stepInfo!.label, stepInfo!.guide, stepInfo!.example)}

        {/* 1-Click Auto-Compose Summary Bar */}
        <div className="mb-3 rounded-xl border border-blue-200/70 bg-blue-50/60 p-3 dark:border-blue-900/50 dark:bg-blue-950/25">
          <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900 dark:text-blue-200">
            <Wand2 className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            <span>Rédiger automatiquement en 1 clic (à partir de vos infos)</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(
              [
                { id: "balanced", label: "Style équilibré" },
                { id: "dynamic", label: "Style dynamique" },
                { id: "executive", label: "Style structuré / senior" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => generateLocalSummary(opt.id)}
                className="rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-xs font-semibold text-blue-800 shadow-2xs transition-colors hover:bg-blue-600 hover:text-white dark:border-blue-800 dark:bg-neutral-900 dark:text-blue-200"
              >
                ✨ {opt.label}
              </button>
            ))}
          </div>
        </div>

        <textarea
          rows={6}
          value={cv.summary}
          onChange={(e) => onChange((prev) => ({ ...prev, summary: e.target.value }))}
          placeholder="Cliquez sur un style ci-dessus pour générer automatiquement, ou écrivez librement…"
          className={`${INPUT_CLASS} resize-y leading-relaxed`}
        />
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-[var(--ink-muted)]">{cv.summary.length} / 550 caractères conseillés</span>
          <button
            type="button"
            onClick={() => onOpenAiWithText(cv.summary, cv.summary.trim() ? "improve" : "generate_summary")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t.editor.tabs.ai}</span>
          </button>
        </div>
      </div>
    );
  }

  // ==================== STEP 3: EXPERIENCE ====================
  if (activeStep === "experience") {
    const addExp = () =>
      onChange((prev) => ({
        ...prev,
        experience: [
          ...prev.experience,
          {
            id: createId("exp"),
            role: "",
            company: "",
            location: "",
            startDate: "",
            endDate: "",
            current: false,
            description: "",
          },
        ],
      }));

    return (
      <div>
        {renderSectionHeader(stepInfo!.label, stepInfo!.guide, stepInfo!.example)}

        <div className="space-y-4">
          {cv.experience.map((exp, idx) => (
            <div
              key={exp.id}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4 shadow-2xs"
            >
              <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2.5">
                <span className="truncate text-sm font-bold text-[var(--ink-primary)]">
                  {exp.role || exp.company || `Expérience ${idx + 1}`}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, experience: moveArrayItem(prev.experience, idx, -1) }))
                    }
                    disabled={idx === 0}
                    className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] disabled:opacity-30"
                    title={t.editor.actions.moveUp}
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, experience: moveArrayItem(prev.experience, idx, 1) }))
                    }
                    disabled={idx === cv.experience.length - 1}
                    className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] disabled:opacity-30"
                    title={t.editor.actions.moveDown}
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => {
                        const copy = { ...exp, id: createId("exp") };
                        const next = [...prev.experience];
                        next.splice(idx + 1, 0, copy);
                        return { ...prev, experience: next };
                      })
                    }
                    className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)]"
                    title={t.editor.actions.duplicate}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        experience: prev.experience.filter((item) => item.id !== exp.id),
                      }))
                    }
                    className="rounded p-1 text-[var(--ink-muted)] hover:text-red-600"
                    title={t.editor.actions.delete}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>{t.editor.fields.role}</label>
                  <input
                    type="text"
                    value={exp.role}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        experience: prev.experience.map((it) =>
                          it.id === exp.id ? { ...it, role: e.target.value } : it
                        ),
                      }))
                    }
                    placeholder="Ex : Conseiller de vente"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>{t.editor.fields.company}</label>
                  <input
                    type="text"
                    value={exp.company}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        experience: prev.experience.map((it) =>
                          it.id === exp.id ? { ...it, company: e.target.value } : it
                        ),
                      }))
                    }
                    placeholder="Ex : Cactus / Carrefour"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>{t.editor.fields.location}</label>
                  <input
                    type="text"
                    value={exp.location}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        experience: prev.experience.map((it) =>
                          it.id === exp.id ? { ...it, location: e.target.value } : it
                        ),
                      }))
                    }
                    placeholder="Luxembourg"
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={LABEL_CLASS}>{t.editor.fields.startDate}</label>
                    <input
                      type="month"
                      value={exp.startDate.match(/^\d{4}-\d{2}$/) ? exp.startDate : ""}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          experience: prev.experience.map((it) =>
                            it.id === exp.id ? { ...it, startDate: e.target.value } : it
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>{t.editor.fields.endDate}</label>
                    <input
                      type="month"
                      disabled={exp.current}
                      value={!exp.current && exp.endDate.match(/^\d{4}-\d{2}$/) ? exp.endDate : ""}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          experience: prev.experience.map((it) =>
                            it.id === exp.id ? { ...it, endDate: e.target.value } : it
                          ),
                        }))
                      }
                      className={`${INPUT_CLASS} disabled:opacity-40`}
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--ink-secondary)]">
                    <input
                      type="checkbox"
                      checked={exp.current}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          experience: prev.experience.map((it) =>
                            it.id === exp.id ? { ...it, current: e.target.checked } : it
                          ),
                        }))
                      }
                      className="rounded border-[var(--border-strong)]"
                    />
                    <span>{t.editor.fields.currentRole}</span>
                  </label>
                </div>
                <div className="sm:col-span-2">
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-semibold text-[var(--ink-secondary)]">
                      {t.editor.fields.description}
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenAiWithText(
                          exp.description || `${exp.role} chez ${exp.company}`,
                          "rewrite_experience"
                        )
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>Améliorer</span>
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={exp.description}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        experience: prev.experience.map((it) =>
                          it.id === exp.id ? { ...it, description: e.target.value } : it
                        ),
                      }))
                    }
                    placeholder="Cliquez sur les missions prêtes ci-dessous ou saisissez vos réalisations…"
                    className={`${INPUT_CLASS} resize-y`}
                  />

                  {/* 1-Click Professional Mission Bullets */}
                  {(() => {
                    const matched =
                      CAREER_SECTORS.find((s) => s.id === bulletSectorOverride) ??
                      findMatchingSectorForRole(exp.role || cv.personal.jobTitle) ??
                      CAREER_SECTORS[0];
                    return (
                      <div className="mt-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]/70 p-2.5">
                        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--ink-secondary)]">
                            <Wand2 className="h-3 w-3 text-blue-600" />
                            Ajouter une phrase pro en 1 clic :
                          </span>
                          <select
                            value={matched.id}
                            onChange={(e) => setBulletSectorOverride(e.target.value)}
                            className="rounded border border-[var(--border-hairline)] bg-[var(--surface-card)] px-2 py-0.5 text-[10px] font-medium text-[var(--ink-secondary)] outline-none"
                          >
                            {CAREER_SECTORS.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name[uiLocale]}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {matched.bullets[cv.language].slice(0, 5).map((b, bIdx) => {
                            const already = exp.description.includes(b);
                            return (
                              <button
                                key={bIdx}
                                type="button"
                                disabled={already}
                                onClick={() =>
                                  onChange((prev) => ({
                                    ...prev,
                                    experience: prev.experience.map((it) =>
                                      it.id === exp.id
                                        ? {
                                            ...it,
                                            description: it.description.trim()
                                              ? `${it.description.trim()}\n${b}`
                                              : b,
                                          }
                                        : it
                                    ),
                                  }))
                                }
                                className={`rounded-md border px-2 py-1 text-left text-[11px] leading-snug transition-colors ${
                                  already
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-700 opacity-60 dark:border-emerald-900 dark:bg-emerald-950/30"
                                    : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:border-blue-500 hover:text-[var(--ink-primary)]"
                                }`}
                              >
                                + {b.length > 68 ? `${b.slice(0, 68)}…` : b}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addExp}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] py-3 text-sm font-semibold text-[var(--ink-primary)] transition-colors hover:border-blue-600 hover:text-blue-600"
          >
            <Plus className="h-4 w-4" />
            <span>{t.editor.actions.add} ({t.editor.steps.experience.short})</span>
          </button>
        </div>
      </div>
    );
  }

  // ==================== STEP 4: EDUCATION ====================
  if (activeStep === "education") {
    const addEdu = () =>
      onChange((prev) => ({
        ...prev,
        education: [
          ...prev.education,
          {
            id: createId("edu"),
            degree: "",
            school: "",
            location: "",
            startDate: "",
            endDate: "",
            current: false,
            details: "",
          },
        ],
      }));

    return (
      <div>
        {renderSectionHeader(stepInfo!.label, stepInfo!.guide, stepInfo!.example)}
        <div className="space-y-4">
          {cv.education.map((edu, idx) => (
            <div
              key={edu.id}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4 shadow-2xs"
            >
              <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2.5">
                <span className="truncate text-sm font-bold text-[var(--ink-primary)]">
                  {edu.degree || edu.school || `Formation ${idx + 1}`}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, education: moveArrayItem(prev.education, idx, -1) }))
                    }
                    disabled={idx === 0}
                    className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, education: moveArrayItem(prev.education, idx, 1) }))
                    }
                    disabled={idx === cv.education.length - 1}
                    className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        education: prev.education.filter((item) => item.id !== edu.id),
                      }))
                    }
                    className="rounded p-1 text-[var(--ink-muted)] hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>{t.editor.fields.degree}</label>
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        education: prev.education.map((it) =>
                          it.id === edu.id ? { ...it, degree: e.target.value } : it
                        ),
                      }))
                    }
                    placeholder="Ex : Bachelor en Gestion, BTS Commerce, Baccalauréat…"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>{t.editor.fields.school}</label>
                  <input
                    type="text"
                    value={edu.school}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        education: prev.education.map((it) =>
                          it.id === edu.id ? { ...it, school: e.target.value } : it
                        ),
                      }))
                    }
                    placeholder="Université du Luxembourg"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>{t.editor.fields.location}</label>
                  <input
                    type="text"
                    value={edu.location}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        education: prev.education.map((it) =>
                          it.id === edu.id ? { ...it, location: e.target.value } : it
                        ),
                      }))
                    }
                    placeholder="Esch-sur-Alzette"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>{t.editor.fields.startDate}</label>
                  <input
                    type="month"
                    value={edu.startDate.match(/^\d{4}-\d{2}$/) ? edu.startDate : ""}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        education: prev.education.map((it) =>
                          it.id === edu.id ? { ...it, startDate: e.target.value } : it
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>{t.editor.fields.endDate}</label>
                  <input
                    type="month"
                    disabled={edu.current}
                    value={!edu.current && edu.endDate.match(/^\d{4}-\d{2}$/) ? edu.endDate : ""}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        education: prev.education.map((it) =>
                          it.id === edu.id ? { ...it, endDate: e.target.value } : it
                        ),
                      }))
                    }
                    className={`${INPUT_CLASS} disabled:opacity-40`}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--ink-secondary)]">
                    <input
                      type="checkbox"
                      checked={edu.current}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          education: prev.education.map((it) =>
                            it.id === edu.id ? { ...it, current: e.target.checked } : it
                          ),
                        }))
                      }
                    />
                    <span>{t.editor.fields.currentStudy}</span>
                  </label>
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>{t.editor.fields.details}</label>
                  <textarea
                    rows={2}
                    value={edu.details}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        education: prev.education.map((it) =>
                          it.id === edu.id ? { ...it, details: e.target.value } : it
                        ),
                      }))
                    }
                    placeholder="Mention, spécialisation, mémoire ou projets académiques…"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addEdu}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] py-3 text-sm font-semibold text-[var(--ink-primary)] hover:border-blue-600 hover:text-blue-600"
          >
            <Plus className="h-4 w-4" />
            <span>{t.editor.actions.add} ({t.editor.steps.education.short})</span>
          </button>
        </div>
      </div>
    );
  }

  // ==================== STEP 5: SKILLS ====================
  if (activeStep === "skills") {
    const addSkill = (name: string, category = "") => {
      const clean = name.trim();
      if (!clean) return;
      if (cv.skills.some((s) => s.name.toLowerCase() === clean.toLowerCase())) return;
      onChange((prev) => ({
        ...prev,
        skills: [...prev.skills, { id: createId("sk"), name: clean, category: category.trim(), level: 4 }],
      }));
    };

    const suggestions = QUICK_SKILLS_BY_LOCALE[uiLocale];

    return (
      <div>
        {renderSectionHeader(stepInfo!.label, stepInfo!.guide, stepInfo!.example)}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            addSkill(skillInput, skillCategoryInput);
            setSkillInput("");
          }}
          className="mb-4 flex flex-col gap-2 sm:flex-row"
        >
          <input
            type="text"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            placeholder={t.editor.fields.skillName}
            className={`${INPUT_CLASS} flex-1`}
          />
          <input
            type="text"
            value={skillCategoryInput}
            onChange={(e) => setSkillCategoryInput(e.target.value)}
            placeholder={t.editor.fields.skillCategory}
            className={`${INPUT_CLASS} sm:w-40`}
          />
          <button
            type="submit"
            className="inline-flex shrink-0 items-center justify-center gap-1 rounded-lg bg-neutral-950 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.editor.actions.add}</span>
          </button>
        </form>

        {/* Quick-add pills */}
        <div className="mb-5">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Suggestions rapides (cliquez pour ajouter)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {suggestions.map((item) => {
              const added = cv.skills.some((s) => s.name.toLowerCase() === item.toLowerCase());
              return (
                <button
                  key={item}
                  type="button"
                  disabled={added}
                  onClick={() => addSkill(item)}
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                    added
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700 opacity-60 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-400"
                      : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:border-blue-500 hover:text-blue-600"
                  }`}
                >
                  + {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Skills list */}
        <div className="space-y-2">
          {cv.skills.map((sk, idx) => (
            <div
              key={sk.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] px-3.5 py-2.5"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <input
                  type="text"
                  value={sk.name}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      skills: prev.skills.map((it) =>
                        it.id === sk.id ? { ...it, name: e.target.value } : it
                      ),
                    }))
                  }
                  className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-[var(--ink-primary)] outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={sk.level}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      skills: prev.skills.map((it) =>
                        it.id === sk.id ? { ...it, level: Number(e.target.value) as SkillLevel } : it
                      ),
                    }))
                  }
                  className="rounded-md border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-2 py-1 text-xs text-[var(--ink-secondary)] outline-none"
                >
                  {([1, 2, 3, 4, 5] as SkillLevel[]).map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {cvLabels.skillLevels[lvl]}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, skills: moveArrayItem(prev.skills, idx, -1) }))
                  }
                  disabled={idx === 0}
                  className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      skills: prev.skills.filter((it) => it.id !== sk.id),
                    }))
                  }
                  className="rounded p-1 text-[var(--ink-muted)] hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ==================== STEP 6: LANGUAGES ====================
  if (activeStep === "languages") {
    const addLang = (langName = "") =>
      onChange((prev) => ({
        ...prev,
        languages: [
          ...prev.languages,
          { id: createId("lang"), language: langName, level: "B2", details: "" },
        ],
      }));

    return (
      <div>
        {renderSectionHeader(stepInfo!.label, stepInfo!.guide, stepInfo!.example)}

        <div className="mb-4 flex flex-wrap gap-1.5">
          {QUICK_LANGUAGES[uiLocale].map((lang) => {
            const exists = cv.languages.some((l) => l.language.toLowerCase() === lang.toLowerCase());
            return (
              <button
                key={lang}
                type="button"
                disabled={exists}
                onClick={() => addLang(lang)}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                  exists
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700 opacity-60 dark:border-emerald-900 dark:bg-emerald-950/30"
                    : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:border-blue-500 hover:text-blue-600"
                }`}
              >
                + {lang}
              </button>
            );
          })}
        </div>

        <div className="space-y-3">
          {cv.languages.map((lang) => (
            <div
              key={lang.id}
              className="grid items-end gap-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3.5 sm:grid-cols-12"
            >
              <div className="sm:col-span-4">
                <label className={LABEL_CLASS}>{t.editor.fields.languageName}</label>
                <input
                  type="text"
                  value={lang.language}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      languages: prev.languages.map((it) =>
                        it.id === lang.id ? { ...it, language: e.target.value } : it
                      ),
                    }))
                  }
                  placeholder="Français"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="sm:col-span-4">
                <label className={LABEL_CLASS}>{t.editor.fields.languageLevel}</label>
                <select
                  value={lang.level}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      languages: prev.languages.map((it) =>
                        it.id === lang.id ? { ...it, level: e.target.value as CefrLevel } : it
                      ),
                    }))
                  }
                  className={INPUT_CLASS}
                >
                  {(["native", "C2", "C1", "B2", "B1", "A2", "A1"] as CefrLevel[]).map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {cvLabels.cefr[lvl].label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-3">
                <label className={LABEL_CLASS}>{t.editor.fields.languageDetails}</label>
                <input
                  type="text"
                  value={lang.details}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      languages: prev.languages.map((it) =>
                        it.id === lang.id ? { ...it, details: e.target.value } : it
                      ),
                    }))
                  }
                  placeholder="TOEIC / DALF"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="flex justify-end sm:col-span-1">
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      languages: prev.languages.filter((it) => it.id !== lang.id),
                    }))
                  }
                  className="rounded-lg p-2 text-[var(--ink-muted)] hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() => addLang("")}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] py-3 text-sm font-semibold text-[var(--ink-primary)] hover:border-blue-600 hover:text-blue-600"
          >
            <Plus className="h-4 w-4" />
            <span>{t.editor.actions.add} ({t.editor.steps.languages.short})</span>
          </button>
        </div>
      </div>
    );
  }

  // ==================== STEP 7: PROJECTS ====================
  if (activeStep === "projects") {
    const addProject = () =>
      onChange((prev) => ({
        ...prev,
        projects: [
          ...prev.projects,
          {
            id: createId("proj"),
            name: "",
            role: "",
            url: "",
            startDate: "",
            endDate: "",
            description: "",
            technologies: "",
          },
        ],
      }));

    return (
      <div>
        {renderSectionHeader(stepInfo!.label, stepInfo!.guide, stepInfo!.example)}
        <div className="space-y-4">
          {cv.projects.map((p, idx) => (
            <div
              key={p.id}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4"
            >
              <div className="mb-3 flex items-center justify-between border-b border-[var(--border-hairline)] pb-2">
                <span className="text-sm font-bold text-[var(--ink-primary)]">
                  {p.name || `Projet ${idx + 1}`}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      projects: prev.projects.filter((it) => it.id !== p.id),
                    }))
                  }
                  className="rounded p-1 text-[var(--ink-muted)] hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>{t.editor.fields.projectName}</label>
                  <input
                    type="text"
                    value={p.name}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        projects: prev.projects.map((it) =>
                          it.id === p.id ? { ...it, name: e.target.value } : it
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>{t.editor.fields.projectRole}</label>
                  <input
                    type="text"
                    value={p.role}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        projects: prev.projects.map((it) =>
                          it.id === p.id ? { ...it, role: e.target.value } : it
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>{t.editor.fields.technologies}</label>
                  <input
                    type="text"
                    value={p.technologies}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        projects: prev.projects.map((it) =>
                          it.id === p.id ? { ...it, technologies: e.target.value } : it
                        ),
                      }))
                    }
                    placeholder="React, Figma, Excel…"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>{t.editor.fields.projectUrl}</label>
                  <input
                    type="text"
                    value={p.url}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        projects: prev.projects.map((it) =>
                          it.id === p.id ? { ...it, url: e.target.value } : it
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>{t.editor.fields.description}</label>
                  <textarea
                    rows={3}
                    value={p.description}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        projects: prev.projects.map((it) =>
                          it.id === p.id ? { ...it, description: e.target.value } : it
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addProject}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] py-3 text-sm font-semibold text-[var(--ink-primary)] hover:border-blue-600 hover:text-blue-600"
          >
            <Plus className="h-4 w-4" />
            <span>{t.editor.actions.add} ({t.editor.steps.projects.short})</span>
          </button>
        </div>
      </div>
    );
  }

  // ==================== STEP 8: CERTIFICATIONS ====================
  if (activeStep === "certifications") {
    const addCert = () =>
      onChange((prev) => ({
        ...prev,
        certifications: [
          ...prev.certifications,
          { id: createId("cert"), name: "", issuer: "", date: "", credentialUrl: "" },
        ],
      }));

    return (
      <div>
        {renderSectionHeader(stepInfo!.label, stepInfo!.guide, stepInfo!.example)}
        <div className="space-y-3">
          {cv.certifications.map((c) => (
            <div
              key={c.id}
              className="grid gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4 sm:grid-cols-2"
            >
              <div className="sm:col-span-2 flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={c.name}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      certifications: prev.certifications.map((it) =>
                        it.id === c.id ? { ...it, name: e.target.value } : it
                      ),
                    }))
                  }
                  placeholder={t.editor.fields.certName}
                  className={INPUT_CLASS}
                />
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      certifications: prev.certifications.filter((it) => it.id !== c.id),
                    }))
                  }
                  className="rounded-lg p-2 text-[var(--ink-muted)] hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div>
                <label className={LABEL_CLASS}>{t.editor.fields.certIssuer}</label>
                <input
                  type="text"
                  value={c.issuer}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      certifications: prev.certifications.map((it) =>
                        it.id === c.id ? { ...it, issuer: e.target.value } : it
                      ),
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>{t.editor.fields.certDate}</label>
                <input
                  type="text"
                  value={c.date}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      certifications: prev.certifications.map((it) =>
                        it.id === c.id ? { ...it, date: e.target.value } : it
                      ),
                    }))
                  }
                  placeholder="2025"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addCert}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] py-3 text-sm font-semibold text-[var(--ink-primary)] hover:border-blue-600 hover:text-blue-600"
          >
            <Plus className="h-4 w-4" />
            <span>{t.editor.actions.add} ({t.editor.steps.certifications.short})</span>
          </button>
        </div>
      </div>
    );
  }

  // ==================== STEP 9: INTERESTS ====================
  if (activeStep === "interests") {
    const addInterest = (name = "") =>
      onChange((prev) => ({
        ...prev,
        interests: [...prev.interests, { id: createId("int"), name, details: "" }],
      }));

    return (
      <div>
        {renderSectionHeader(stepInfo!.label, stepInfo!.guide, stepInfo!.example)}

        <div className="mb-4 flex flex-wrap gap-1.5">
          {COMMON_INTEREST_CHIPS[cv.language].map((chip) => {
            const added = cv.interests.some((i) => i.name.toLowerCase() === chip.toLowerCase());
            return (
              <button
                key={chip}
                type="button"
                disabled={added}
                onClick={() => addInterest(chip)}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                  added
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700 opacity-60 dark:border-emerald-900 dark:bg-emerald-950/30"
                    : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:border-blue-500 hover:text-blue-600"
                }`}
              >
                + {chip}
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          {cv.interests.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3"
            >
              <input
                type="text"
                value={item.name}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    interests: prev.interests.map((it) =>
                      it.id === item.id ? { ...it, name: e.target.value } : it
                    ),
                  }))
                }
                placeholder={t.editor.fields.interestName}
                className={INPUT_CLASS}
              />
              <input
                type="text"
                value={item.details}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    interests: prev.interests.map((it) =>
                      it.id === item.id ? { ...it, details: e.target.value } : it
                    ),
                  }))
                }
                placeholder={t.editor.fields.interestDetails}
                className={INPUT_CLASS}
              />
              <button
                type="button"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    interests: prev.interests.filter((it) => it.id !== item.id),
                  }))
                }
                className="rounded-lg p-2 text-[var(--ink-muted)] hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={() => addInterest("")}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] py-3 text-sm font-semibold text-[var(--ink-primary)] hover:border-blue-600 hover:text-blue-600"
          >
            <Plus className="h-4 w-4" />
            <span>{t.editor.actions.add} ({t.editor.steps.interests.short})</span>
          </button>
        </div>
      </div>
    );
  }

  // ==================== STEP 10: ADDITIONAL ====================
  if (activeStep === "additional") {
    const addAdditional = (label = "", value = "") =>
      onChange((prev) => ({
        ...prev,
        additional: [...prev.additional, { id: createId("add"), label, value }],
      }));

    const quickExtras = [
      { label: "Permis", value: "Permis B — Véhicule personnel" },
      { label: "Disponibilité", value: "Disponible immédiatement" },
      { label: "Bénévolat", value: "Engagement associatif et entraide locale" },
      { label: "Références", value: "Disponibles sur demande" },
    ];

    return (
      <div>
        {renderSectionHeader(stepInfo!.label, stepInfo!.guide, stepInfo!.example)}

        <div className="mb-4 flex flex-wrap gap-1.5">
          {quickExtras.map((q) => (
            <button
              key={q.label}
              type="button"
              onClick={() => addAdditional(q.label, q.value)}
              className="rounded-full border border-[var(--border-hairline)] bg-[var(--surface-card)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-blue-500 hover:text-blue-600"
            >
              + {q.label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {cv.additional.map((item) => (
            <div
              key={item.id}
              className="grid gap-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3.5 sm:grid-cols-12"
            >
              <div className="sm:col-span-4">
                <label className={LABEL_CLASS}>{t.editor.fields.additionalLabel}</label>
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      additional: prev.additional.map((it) =>
                        it.id === item.id ? { ...it, label: e.target.value } : it
                      ),
                    }))
                  }
                  placeholder="Bénévolat"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="sm:col-span-7">
                <label className={LABEL_CLASS}>{t.editor.fields.additionalValue}</label>
                <input
                  type="text"
                  value={item.value}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      additional: prev.additional.map((it) =>
                        it.id === item.id ? { ...it, value: e.target.value } : it
                      ),
                    }))
                  }
                  placeholder="Organisation d'événements solidaires"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="flex items-end justify-end sm:col-span-1">
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      additional: prev.additional.filter((it) => it.id !== item.id),
                    }))
                  }
                  className="rounded-lg p-2 text-[var(--ink-muted)] hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() => addAdditional("", "")}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] py-3 text-sm font-semibold text-[var(--ink-primary)] hover:border-blue-600 hover:text-blue-600"
          >
            <Plus className="h-4 w-4" />
            <span>{t.editor.actions.add}</span>
          </button>
        </div>
      </div>
    );
  }

  // ==================== CUSTOM / DUPLICATED SECTION ====================
  if (customSec) {
    return (
      <div>
        {renderSectionHeader(customSec.title)}
        <div className="mb-4 flex items-end gap-2">
          <div className="flex-1">
            <label className={LABEL_CLASS}>{t.editor.fields.sectionTitle}</label>
            <input
              type="text"
              value={customSec.title}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  customSections: prev.customSections.map((cs) =>
                    cs.id === customSec.id ? { ...cs, title: e.target.value } : cs
                  ),
                }))
              }
              className={INPUT_CLASS}
            />
          </div>
          <button
            type="button"
            onClick={() => onDeleteCustomSection(customSec.id)}
            className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:hover:bg-red-950/30"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{t.editor.actions.delete}</span>
          </button>
        </div>

        <div className="space-y-3">
          {customSec.items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Titre</label>
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        customSections: prev.customSections.map((cs) =>
                          cs.id === customSec.id
                            ? {
                                ...cs,
                                items: cs.items.map((it) =>
                                  it.id === item.id ? { ...it, title: e.target.value } : it
                                ),
                              }
                            : cs
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Sous-titre / Organisation</label>
                  <input
                    type="text"
                    value={item.subtitle}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        customSections: prev.customSections.map((cs) =>
                          cs.id === customSec.id
                            ? {
                                ...cs,
                                items: cs.items.map((it) =>
                                  it.id === item.id ? { ...it, subtitle: e.target.value } : it
                                ),
                              }
                            : cs
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>{t.editor.fields.description}</label>
                  <textarea
                    rows={3}
                    value={item.description}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        customSections: prev.customSections.map((cs) =>
                          cs.id === customSec.id
                            ? {
                                ...cs,
                                items: cs.items.map((it) =>
                                  it.id === item.id ? { ...it, description: e.target.value } : it
                                ),
                              }
                            : cs
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      customSections: prev.customSections.map((cs) =>
                        cs.id === customSec.id
                          ? { ...cs, items: cs.items.filter((it) => it.id !== item.id) }
                          : cs
                      ),
                    }))
                  }
                  className="text-xs font-medium text-red-600 hover:underline"
                >
                  {t.editor.actions.delete}
                </button>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                customSections: prev.customSections.map((cs) =>
                  cs.id === customSec.id
                    ? {
                        ...cs,
                        items: [
                          ...cs.items,
                          {
                            id: createId("csi"),
                            title: "",
                            subtitle: "",
                            location: "",
                            startDate: "",
                            endDate: "",
                            current: false,
                            description: "",
                          },
                        ],
                      }
                    : cs
                ),
              }))
            }
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] py-3 text-sm font-semibold text-[var(--ink-primary)] hover:border-blue-600 hover:text-blue-600"
          >
            <Plus className="h-4 w-4" />
            <span>{t.editor.actions.add}</span>
          </button>
        </div>
      </div>
    );
  }

  return null;
}

export type { CoreSectionId };
