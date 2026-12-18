"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Loader2,
  Plus,
  Sparkles,
  Target,
  Wand2,
} from "lucide-react";
import { createId, type CvDocument, type TemplateId } from "@/types/cv";
import { useApp } from "@/components/providers/AppProviders";
import { ACCENT_SWATCHES, TEMPLATES } from "@/lib/templates/registry";
import { analyzeJobMatch, type JobMatchAnalysis } from "@/lib/analysis/jobMatcher";
import { analyzeCvDiagnostics } from "@/lib/analysis/diagnostics";
import type { AiActionType, AiAssistResult } from "@/lib/server/ai";

interface SmartToolsPanelProps {
  mode: "design" | "jobMatch" | "ai" | "checks";
  cv: CvDocument;
  onChange: (updater: (prev: CvDocument) => CvDocument) => void;
  onJumpToStep: (step: string) => void;
  aiInitialText?: string;
  aiInitialAction?: AiActionType;
}

const LOCAL_PHRASING_EXAMPLES = [
  {
    before: "J'ai travaillé dans un supermarché et aidé les clients.",
    after:
      "• Accueil, orientation et conseil quotidien auprès de la clientèle en magasin.\n• Mise en rayon, contrôle des stocks et tenue rigoureuse de la caisse en période d'affluence.",
    why: "Remplace une phrase vague par des verbes d'action précis, met en valeur la relation client et la fiabilité opérationnelle sans rien inventer.",
  },
  {
    before: "J'ai fait un stage en bureau où j'ai utilisé Excel et répondu aux emails.",
    after:
      "• Suivi administratif quotidien et gestion structurée des échanges clients par e-mail.\n• Mise à jour et vérification de tableaux de suivi sous Microsoft Excel.",
    why: "Clarifie l'outil utilisé et l'impact organisationnel dans un ton immédiatement professionnel.",
  },
  {
    before: "Je suis étudiant sans expérience et je cherche un premier emploi.",
    after:
      "Étudiant diplômé en [domaine], rigoureux et habitué au travail en équipe à travers mes projets académiques. Disponible immédiatement pour contribuer avec sérieux au sein de votre équipe.",
    why: "Met l'accent sur ce que vous apportez concrètement plutôt que sur ce qui vous manque.",
  },
];

export function SmartToolsPanel({
  mode,
  cv,
  onChange,
  onJumpToStep,
  aiInitialText = "",
  aiInitialAction = "improve",
}: SmartToolsPanelProps) {
  const { t, uiLocale, aiStatus } = useApp();

  // Job match state
  const [jobTitle, setJobTitle] = useState("");
  const [jobText, setJobText] = useState("");
  const [jobResult, setJobResult] = useState<JobMatchAnalysis | null>(null);

  // AI state
  const [aiAction, setAiAction] = useState<AiActionType>(aiInitialAction);
  const [aiInput, setAiInput] = useState(aiInitialText);
  const [aiTargetJob, setAiTargetJob] = useState(cv.personal.jobTitle || "");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResponse, setAiResponse] = useState<AiAssistResult | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const diagnostics = useMemo(() => analyzeCvDiagnostics(cv, uiLocale), [cv, uiLocale]);

  // ==================== DESIGN & TEMPLATES ====================
  if (mode === "design") {
    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-bold text-[var(--ink-primary)]">{t.editor.design.template}</h3>
          <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
            Changez de modèle instantanément sans perdre vos informations.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {TEMPLATES.map((tpl) => {
              const active = cv.templateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      templateId: tpl.id as TemplateId,
                      design: { ...prev.design, accentColor: tpl.defaultAccent },
                    }))
                  }
                  className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                    active
                      ? "border-blue-600 bg-blue-50/70 ring-1 ring-blue-600 dark:bg-blue-950/35"
                      : "border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="text-xs font-bold text-[var(--ink-primary)]">
                      {tpl.name[uiLocale]}
                    </span>
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: tpl.defaultAccent }}
                    />
                  </div>
                  <span className="mt-1 text-[10px] font-medium text-[var(--ink-muted)]">
                    {tpl.tag[uiLocale]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Accent Color */}
        <div className="border-t border-[var(--border-hairline)] pt-5">
          <h3 className="text-sm font-bold text-[var(--ink-primary)]">{t.editor.design.accentColor}</h3>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {ACCENT_SWATCHES.map((sw) => (
              <button
                key={sw.hex}
                type="button"
                title={sw.name}
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    design: { ...prev.design, accentColor: sw.hex },
                  }))
                }
                className={`flex h-7 w-7 items-center justify-center rounded-full transition-transform ${
                  cv.design.accentColor.toLowerCase() === sw.hex.toLowerCase()
                    ? "scale-110 ring-2 ring-offset-2 ring-neutral-900 dark:ring-white dark:ring-offset-neutral-900"
                    : "hover:scale-105"
                }`}
                style={{ backgroundColor: sw.hex }}
              >
                {cv.design.accentColor.toLowerCase() === sw.hex.toLowerCase() && (
                  <Check className="h-3.5 w-3.5 text-white" />
                )}
              </button>
            ))}
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-card)] px-2.5 py-1 text-xs text-[var(--ink-secondary)]">
              <input
                type="color"
                value={cv.design.accentColor}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    design: { ...prev.design, accentColor: e.target.value },
                  }))
                }
                className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
              />
              <span>Libre</span>
            </label>
          </div>
        </div>

        {/* Density & Font Size */}
        <div className="grid grid-cols-2 gap-4 border-t border-[var(--border-hairline)] pt-5">
          <div>
            <h3 className="text-xs font-bold text-[var(--ink-primary)]">{t.editor.design.density}</h3>
            <div className="mt-2 grid grid-cols-1 gap-1">
              {(["compact", "standard", "spacious"] as const).map((den) => (
                <button
                  key={den}
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, design: { ...prev.design, density: den } }))
                  }
                  className={`rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium ${
                    cv.design.density === den
                      ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                      : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)]"
                  }`}
                >
                  {t.editor.design[den]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-[var(--ink-primary)]">{t.editor.design.fontSize}</h3>
            <div className="mt-2 grid grid-cols-1 gap-1">
              {(
                [
                  { id: "sm", label: "Compact (S)" },
                  { id: "md", label: "Standard (M)" },
                  { id: "lg", label: "Lisible (L)" },
                ] as const
              ).map((fs) => (
                <button
                  key={fs.id}
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, design: { ...prev.design, fontScale: fs.id } }))
                  }
                  className={`rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium ${
                    cv.design.fontScale === fs.id
                      ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                      : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)]"
                  }`}
                >
                  {fs.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Display Toggles */}
        <div className="space-y-2.5 border-t border-[var(--border-hairline)] pt-5">
          <label className="flex cursor-pointer items-center justify-between text-xs font-medium text-[var(--ink-primary)]">
            <span>{t.editor.design.showPhoto}</span>
            <input
              type="checkbox"
              checked={cv.design.showPhoto}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  design: { ...prev.design, showPhoto: e.target.checked },
                }))
              }
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between text-xs font-medium text-[var(--ink-primary)]">
            <span>{t.editor.design.showSkillLevels}</span>
            <input
              type="checkbox"
              checked={cv.design.showSkillLevels}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  design: { ...prev.design, showSkillLevels: e.target.checked },
                }))
              }
            />
          </label>
        </div>
      </div>
    );
  }

  // ==================== JOB OFFER OPTIMIZER ====================
  if (mode === "jobMatch") {
    const runAnalysis = () => {
      if (!jobText.trim() && !jobTitle.trim()) return;
      setJobResult(analyzeJobMatch(cv, jobTitle, jobText, uiLocale));
    };

    const addMissingSkillToCv = (skillName: string) => {
      if (cv.skills.some((s) => s.name.toLowerCase() === skillName.toLowerCase())) return;
      onChange((prev) => ({
        ...prev,
        skills: [...prev.skills, { id: createId("sk"), name: skillName, category: "", level: 3 }],
      }));
      // Re-run score seamlessly
      setTimeout(() => {
        setJobResult((prevRes) =>
          prevRes
            ? analyzeJobMatch(
                {
                  ...cv,
                  skills: [...cv.skills, { id: "tmp", name: skillName, category: "", level: 3 }],
                },
                jobTitle,
                jobText,
                uiLocale
              )
            : null
        );
      }, 20);
    };

    return (
      <div className="space-y-5">
        <div>
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-bold text-[var(--ink-primary)]">{t.editor.jobMatch.title}</h3>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
            {t.editor.jobMatch.subtitle}
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
              {t.editor.jobMatch.jobTitleLabel}
            </label>
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="Ex : Chef de projet digital"
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
              {t.editor.jobMatch.jobDescLabel}
            </label>
            <textarea
              rows={6}
              value={jobText}
              onChange={(e) => setJobText(e.target.value)}
              placeholder={t.editor.jobMatch.jobDescPlaceholder}
              className="w-full resize-y rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none focus:border-blue-600"
            />
          </div>
          <button
            type="button"
            onClick={runAnalysis}
            disabled={!jobText.trim() && !jobTitle.trim()}
            className="w-full rounded-xl bg-neutral-950 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800 disabled:opacity-40 dark:bg-white dark:text-neutral-950"
          >
            {t.editor.jobMatch.analyzeBtn}
          </button>
        </div>

        {jobResult && (
          <div className="space-y-4 border-t border-[var(--border-hairline)] pt-4">
            {/* Score Card */}
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                  {t.editor.jobMatch.scoreLabel}
                </span>
                <span
                  className={`text-2xl font-extrabold ${
                    jobResult.score >= 70
                      ? "text-emerald-600"
                      : jobResult.score >= 45
                        ? "text-amber-600"
                        : "text-red-600"
                  }`}
                >
                  {jobResult.score}%
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                <div
                  className={`h-full rounded-full transition-all ${
                    jobResult.score >= 70
                      ? "bg-emerald-500"
                      : jobResult.score >= 45
                        ? "bg-amber-500"
                        : "bg-red-500"
                  }`}
                  style={{ width: `${jobResult.score}%` }}
                />
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-[var(--ink-muted)]">
                <span>Mots-clés : {jobResult.keywordScore}%</span>
                <span>Structure ATS : {jobResult.atsScore}%</span>
              </div>
            </div>

            {/* Matched */}
            {jobResult.matchedKeywords.length > 0 && (
              <div>
                <h4 className="mb-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  {t.editor.jobMatch.presentKeywords} ({jobResult.matchedKeywords.length})
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {jobResult.matchedKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300"
                    >
                      ✓ {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Missing */}
            {jobResult.missingKeywords.length > 0 && (
              <div>
                <h4 className="mb-1 text-xs font-bold text-amber-700 dark:text-amber-400">
                  {t.editor.jobMatch.missingKeywords} ({jobResult.missingKeywords.length})
                </h4>
                <p className="mb-2 text-[11px] text-[var(--ink-muted)]">
                  {t.editor.jobMatch.missingNote}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {jobResult.missingKeywords.map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => addMissingSkillToCv(kw)}
                      title="Ajouter à mes compétences (si vous la maîtrisez)"
                      className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200"
                    >
                      <Plus className="h-2.5 w-2.5" />
                      <span>{kw}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations */}
            {jobResult.recommendations.length > 0 && (
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-[var(--ink-primary)]">
                  {t.editor.jobMatch.recommendations}
                </h4>
                {jobResult.recommendations.map((rec, i) => (
                  <p key={i} className="rounded-lg bg-[var(--surface-subtle)] p-2.5 text-xs text-[var(--ink-secondary)]">
                    • {rec}
                  </p>
                ))}
              </div>
            )}

            {/* ATS checks */}
            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-[var(--ink-primary)]">{t.editor.jobMatch.atsTips}</h4>
              {jobResult.atsChecks.map((chk, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs">
                  {chk.ok ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                  )}
                  <span className="text-[var(--ink-secondary)]">{chk.text}</span>
                </div>
              ))}
              {cv.templateId !== "ats" && (
                <button
                  type="button"
                  onClick={() => onChange((prev) => ({ ...prev, templateId: "ats" }))}
                  className="mt-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  Essayer le modèle « Compatible ATS » →
                </button>
              )}
            </div>

            <p className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-2.5 text-[11px] leading-relaxed text-[var(--ink-muted)]">
              {t.editor.jobMatch.atsDisclaimer}
            </p>
          </div>
        )}
      </div>
    );
  }

  // ==================== HONEST AI ASSISTANT ====================
  if (mode === "ai") {
    const runAi = async () => {
      setAiError(null);
      setAiResponse(null);
      setAiLoading(true);
      try {
        const res = await fetch("/api/ai/assist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: aiAction,
            locale: cv.language,
            inputText: aiInput,
            targetJob: aiTargetJob,
            cv,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setAiError(data.message || "Erreur de l'assistant IA.");
          return;
        }
        setAiResponse(data.result as AiAssistResult);
      } catch {
        setAiError("Erreur de communication avec le serveur.");
      } finally {
        setAiLoading(false);
      }
    };

    const copyText = (text: string, id: string) => {
      void navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    };

    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-bold text-[var(--ink-primary)]">{t.editor.ai.title}</h3>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
              aiStatus.configured
                ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
                : "bg-amber-500/12 text-amber-800 dark:text-amber-300"
            }`}
          >
            {aiStatus.configured
              ? `${t.editor.ai.connectedBadge} (${aiStatus.model})`
              : t.editor.ai.offlineBadge}
          </span>
        </div>

        <p className="rounded-lg border border-blue-200/70 bg-blue-50/70 p-2.5 text-[11px] leading-relaxed text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          {t.editor.ai.honestRule}
        </p>

        {!aiStatus.configured ? (
          <div className="space-y-4">
            {/* Transparent Offline Explanation */}
            <div className="rounded-xl border border-amber-300/70 bg-amber-50/80 p-4 dark:border-amber-800/60 dark:bg-amber-950/25">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
                <div>
                  <h4 className="text-xs font-bold text-amber-950 dark:text-amber-200">
                    {t.editor.ai.offlineTitle}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-amber-900/90 dark:text-amber-200/80">
                    {t.editor.ai.offlineDesc}
                  </p>
                  <code className="mt-2 block rounded bg-black/5 px-2 py-1.5 font-mono text-[10px] text-amber-950 dark:bg-black/30 dark:text-amber-200">
                    AI_PROVIDER=openai | anthropic | gemini | openai-compatible
                    <br />
                    AI_API_KEY=... &amp; AI_MODEL=...
                  </code>
                </div>
              </div>
            </div>

            {/* Honest Local Writing Guide (explicitly NOT AI) */}
            <div className="space-y-3 border-t border-[var(--border-hairline)] pt-4">
              <div>
                <h4 className="text-xs font-bold text-[var(--ink-primary)]">
                  {t.editor.ai.localHelperTitle}
                </h4>
                <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                  {t.editor.ai.localHelperDesc}
                </p>
              </div>

              {LOCAL_PHRASING_EXAMPLES.map((ex, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3 text-xs"
                >
                  <div className="text-[11px] font-medium text-[var(--ink-muted)] line-through">
                    « {ex.before} »
                  </div>
                  <div className="mt-2 whitespace-pre-line font-medium text-[var(--ink-primary)]">
                    {ex.after}
                  </div>
                  <p className="mt-2 border-t border-[var(--border-hairline)] pt-1.5 text-[11px] text-[var(--ink-secondary)]">
                    <strong>Pourquoi :</strong> {ex.why}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                Action
              </label>
              <select
                value={aiAction}
                onChange={(e) => setAiAction(e.target.value as AiActionType)}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none focus:border-blue-600"
              >
                {(Object.keys(t.editor.ai.actions) as (keyof typeof t.editor.ai.actions)[]).map(
                  (key) => (
                    <option key={key} value={key}>
                      {t.editor.ai.actions[key]}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                {t.editor.ai.targetJobLabel}
              </label>
              <input
                type="text"
                value={aiTargetJob}
                onChange={(e) => setAiTargetJob(e.target.value)}
                placeholder="Ex : Conseiller de vente, Chef de projet…"
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                {t.editor.ai.inputLabel}
              </label>
              <textarea
                rows={4}
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="Ex : J'ai travaillé dans un supermarché et aidé les clients."
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none focus:border-blue-600"
              />
            </div>

            <button
              type="button"
              disabled={aiLoading}
              onClick={() => void runAi()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
              <span>{aiLoading ? t.editor.ai.running : t.editor.ai.runBtn}</span>
            </button>

            {aiError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                {aiError}
              </div>
            )}

            {aiResponse && (
              <div className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4 text-xs">
                <div className="whitespace-pre-line font-medium leading-relaxed text-[var(--ink-primary)]">
                  {aiResponse.suggestion}
                </div>
                {aiResponse.explanation && (
                  <div className="rounded-lg bg-[var(--surface-subtle)] p-2.5 text-[11px] text-[var(--ink-secondary)]">
                    <strong className="block text-[var(--ink-primary)]">{t.editor.ai.whyBetter} :</strong>
                    {aiResponse.explanation}
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => copyText(aiResponse.suggestion, "ai-res")}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>{copiedId === "ai-res" ? "Copié" : "Copier"}</span>
                  </button>
                  {aiAction === "generate_summary" && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({ ...prev, summary: aiResponse.suggestion }))
                      }
                      className="rounded-lg bg-neutral-950 px-3 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-neutral-950"
                    >
                      {t.editor.ai.applyToCv} (Profil)
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // ==================== CHECKS & LAYOUT TIPS ====================
  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-sm font-bold text-[var(--ink-primary)]">{t.editor.checks.title}</h3>
        <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">{t.editor.checks.subtitle}</p>
      </div>

      {/* Completeness */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3.5">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-[var(--ink-secondary)]">{t.dashboard.completeness}</span>
          <span className="text-[var(--ink-primary)]">{diagnostics.completeness}%</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
          <div
            className="h-full rounded-full bg-blue-600 transition-all"
            style={{ width: `${diagnostics.completeness}%` }}
          />
        </div>
      </div>

      {/* Findings */}
      {diagnostics.items.length === 0 ? (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{t.editor.checks.allGood}</span>
        </div>
      ) : (
        <div className="space-y-2">
          {diagnostics.items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => item.step && onJumpToStep(item.step)}
              className="flex w-full items-start gap-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3 text-left transition-colors hover:border-[var(--border-strong)]"
            >
              {item.severity === "error" ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              ) : item.severity === "warning" ? (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              ) : (
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              )}
              <div>
                <div className="text-xs font-bold text-[var(--ink-primary)]">{item.title}</div>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                  {item.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Layout Suggestions */}
      {diagnostics.layoutSuggestions.length > 0 && (
        <div className="space-y-2 border-t border-[var(--border-hairline)] pt-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
            {t.editor.checks.layoutTips}
          </h4>
          {diagnostics.layoutSuggestions.map((sug) => (
            <div
              key={sug.id}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3"
            >
              <div className="text-xs font-bold text-[var(--ink-primary)]">{sug.title}</div>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                {sug.description}
              </p>
              {sug.suggestedTemplate && (
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, templateId: sug.suggestedTemplate! }))
                  }
                  className="mt-2 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  Appliquer ce modèle →
                </button>
              )}
              {sug.suggestedDensity && (
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      design: { ...prev.design, density: sug.suggestedDensity! },
                    }))
                  }
                  className="mt-2 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  Passer en mode compact →
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
