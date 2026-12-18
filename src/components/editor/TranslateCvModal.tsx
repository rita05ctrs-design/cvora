"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Globe, Info, Loader2, Sparkles, X } from "lucide-react";
import type { CvDocument, SupportedLocale } from "@/types/cv";
import { useApp } from "@/components/providers/AppProviders";
import { createLocalizedCvCopy } from "@/lib/analysis/cvTranslator";
import { LOCALE_NAMES } from "@/lib/i18n/cvLabels";

interface TranslateCvModalProps {
  open: boolean;
  onClose: () => void;
  cv: CvDocument;
}

export function TranslateCvModal({ open, onClose, cv }: TranslateCvModalProps) {
  const router = useRouter();
  const { aiStatus, saveCv } = useApp();
  const [targetLang, setTargetLang] = useState<SupportedLocale>(
    cv.language === "fr" ? "en" : "fr"
  );
  const [useAiContent, setUseAiContent] = useState(aiStatus.configured);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleGenerate = async () => {
    setError(null);
    setLoading(true);
    try {
      const localized = createLocalizedCvCopy(cv, targetLang);

      if (useAiContent && aiStatus.configured) {
        const res = await fetch("/api/ai/assist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "translate_cv",
            locale: cv.language,
            targetLocale: targetLang,
            inputText: "",
            cv,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          const tf = data.result?.translatedFields;
          if (tf) {
            if (tf.jobTitle) localized.personal.jobTitle = tf.jobTitle;
            if (tf.summary) localized.summary = tf.summary;
            if (Array.isArray(tf.experiences)) {
              for (const item of tf.experiences) {
                const match = localized.experience.find((e) => e.id === item.id);
                if (match) {
                  if (item.role) match.role = item.role;
                  if (item.description) match.description = item.description;
                }
              }
            }
            if (Array.isArray(tf.education)) {
              for (const item of tf.education) {
                const match = localized.education.find((e) => e.id === item.id);
                if (match) {
                  if (item.degree) match.degree = item.degree;
                  if (item.details) match.details = item.details;
                }
              }
            }
            if (Array.isArray(tf.projects)) {
              for (const item of tf.projects) {
                const match = localized.projects.find((p) => p.id === item.id);
                if (match) {
                  if (item.name) match.name = item.name;
                  if (item.role) match.role = item.role;
                  if (item.description) match.description = item.description;
                }
              }
            }
          }
        }
      }

      await saveCv(localized);
      onClose();
      router.push(`/editor/${localized.id}`);
    } catch {
      setError("Erreur lors de la création de la version traduite.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-bold text-[var(--ink-primary)]">
              Générer une version dans une autre langue
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
          Crée une copie indépendante de votre CV en conservant exactement le modèle, les couleurs
          et la mise en page. Les rubriques, dates, niveaux CECRL et termes standards sont adaptés
          automatiquement.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {(["fr", "en", "de", "lb"] as SupportedLocale[]).map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => setTargetLang(loc)}
              className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                targetLang === loc
                  ? "border-blue-600 bg-blue-50 text-blue-800 dark:bg-blue-950/40 dark:text-blue-200"
                  : "border-[var(--border-hairline)] bg-[var(--surface-bg)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
              }`}
            >
              <div>{LOCALE_NAMES[loc].native}</div>
              <div className="text-[10px] font-normal text-[var(--ink-muted)]">
                {loc === cv.language ? "Langue actuelle" : LOCALE_NAMES[loc].short}
              </div>
            </button>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-3 text-xs">
          {aiStatus.configured ? (
            <label className="flex cursor-pointer items-start gap-2">
              <input
                type="checkbox"
                checked={useAiContent}
                onChange={(e) => setUseAiContent(e.target.checked)}
                className="mt-0.5"
              />
              <div>
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--ink-primary)]">
                  <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                  Traduire aussi les textes libres via l&apos;IA connectée ({aiStatus.model})
                </span>
                <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                  Traduit fidèlement votre profil et vos descriptions d&apos;expériences sans inventer
                  aucune information.
                </p>
              </div>
            </label>
          ) : (
            <div className="flex items-start gap-2 text-[11px] text-[var(--ink-secondary)]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                <strong>Mode structurel local (sans IA connectée) :</strong> tous les titres de
                sections, dates, niveaux CECRL, langues et termes standards seront traduits
                automatiquement. Vos textes libres (résumé, missions) resteront prêts à être
                traduits manuellement dans la copie.
              </span>
            </div>
          )}
        </div>

        {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border-hairline)] px-4 py-2 text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)]"
          >
            Annuler
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleGenerate()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-950 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 disabled:opacity-50 dark:bg-white dark:text-neutral-950"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>Créer la version {targetLang.toUpperCase()}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
