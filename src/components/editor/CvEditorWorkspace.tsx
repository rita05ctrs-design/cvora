"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  Check,
  ChevronLeft,
  Download,
  Eye,
  EyeOff,
  FileText,
  FolderGit2,
  Globe,
  GraduationCap,
  GripVertical,
  Heart,
  Languages,
  Layers,
  Moon,
  Palette,
  PlusSquare,
  Redo2,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Target,
  Undo2,
  User,
  Wrench,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  createEmptyCv,
  createId,
  type CoreSectionId,
  type CvDocument,
  type CustomSection,
  type SupportedLocale,
} from "@/types/cv";
import { useApp } from "@/components/providers/AppProviders";
import { getLocalCvById } from "@/lib/storage/cvStore";
import { analyzeCvDiagnostics } from "@/lib/analysis/diagnostics";
import { getResolvedSectionTitle } from "@/components/templates/templateUtils";
import { A4PreviewCanvas } from "@/components/templates/A4PreviewCanvas";
import { StepForms } from "./StepForms";
import { SmartToolsPanel } from "./SmartToolsPanel";
import { PreviewDownloadModal } from "./PreviewDownloadModal";
import { TranslateCvModal } from "./TranslateCvModal";
import type { AiActionType } from "@/lib/server/ai";

const STEP_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  personal: User,
  summary: FileText,
  experience: Briefcase,
  education: GraduationCap,
  skills: Wrench,
  languages: Languages,
  projects: FolderGit2,
  certifications: Award,
  interests: Heart,
  additional: PlusSquare,
};

type RightPanelMode = "preview" | "design" | "jobMatch" | "ai" | "checks";

export function CvEditorWorkspace({ cvId }: { cvId: string }) {
  const { uiLocale, setUiLocale, t, theme, toggleTheme, saveCv, cvs } = useApp();

  const [cv, setCv] = useState<CvDocument | null>(null);
  const [past, setPast] = useState<CvDocument[]>([]);
  const [future, setFuture] = useState<CvDocument[]>([]);
  const [activeStep, setActiveStep] = useState<string>("personal");
  const [rightMode, setRightMode] = useState<RightPanelMode>("preview");
  const [mobilePane, setMobilePane] = useState<"edit" | "preview" | "tools">("edit");
  const [previewViewport, setPreviewViewport] = useState<"a4" | "mobile">("a4");
  const [zoom, setZoom] = useState<number | undefined>(undefined);
  const [pageCount, setPageCount] = useState(1);
  const [saveState, setSaveState] = useState<"saved" | "saving">("saved");
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [translateOpen, setTranslateOpen] = useState(false);
  const [draggedSection, setDraggedSection] = useState<string | null>(null);
  const [aiPrefill, setAiPrefill] = useState<{ text: string; action: AiActionType }>({
    text: "",
    action: "improve",
  });

  const lastHistoryPushRef = useRef<number>(0);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load CV document cleanly on mount / id change
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      const found = cvs.find((c) => c.id === cvId) ?? getLocalCvById(cvId);
      if (found) {
        setCv(found);
      } else {
        const fresh = { ...createEmptyCv({ language: uiLocale }), id: cvId };
        setCv(fresh);
        void saveCv(fresh);
      }
      setPast([]);
      setFuture([]);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cvId]);

  const scheduleAutoSave = useCallback(
    (nextDoc: CvDocument) => {
      setSaveState("saving");
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        void saveCv(nextDoc).then(() => setSaveState("saved"));
      }, 350);
    },
    [saveCv]
  );

  const updateCv = useCallback(
    (updater: (prev: CvDocument) => CvDocument, forceHistory = false) => {
      setCv((prev) => {
        if (!prev) return prev;
        const now = Date.now();
        if (forceHistory || now - lastHistoryPushRef.current > 850) {
          setPast((h) => [...h.slice(-39), structuredClone(prev)]);
          lastHistoryPushRef.current = now;
        }
        setFuture([]);
        const updated = { ...updater(prev), updatedAt: new Date().toISOString() };
        scheduleAutoSave(updated);
        return updated;
      });
    },
    [scheduleAutoSave]
  );

  const handleUndo = useCallback(() => {
    if (!cv || past.length === 0) return;
    const previous = past[past.length - 1];
    setPast((p) => p.slice(0, -1));
    setFuture((f) => [structuredClone(cv), ...f.slice(0, 39)]);
    setCv(previous);
    scheduleAutoSave(previous);
  }, [cv, past, scheduleAutoSave]);

  const handleRedo = useCallback(() => {
    if (!cv || future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setPast((p) => [...p.slice(-39), structuredClone(cv)]);
    setCv(next);
    scheduleAutoSave(next);
  }, [cv, future, scheduleAutoSave]);

  // Global keyboard shortcuts Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      if (e.key.toLowerCase() === "z" && !e.shiftKey) {
        if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA") {
          return;
        }
        e.preventDefault();
        handleUndo();
      } else if (e.key.toLowerCase() === "y" || (e.key.toLowerCase() === "z" && e.shiftKey)) {
        if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA") {
          return;
        }
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo]);

  const orderedSteps = useMemo(() => {
    if (!cv) return ["personal"];
    return ["personal", ...cv.sectionOrder];
  }, [cv]);

  const diagnostics = useMemo(
    () => (cv ? analyzeCvDiagnostics(cv, uiLocale) : null),
    [cv, uiLocale]
  );

  if (!cv) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--surface-bg)] text-sm text-[var(--ink-muted)]">
        Chargement de l&apos;éditeur…
      </div>
    );
  }

  const handleDuplicateSection = (sectionId: string) => {
    const newId = createId("custom");
    const baseTitle = getResolvedSectionTitle(cv, sectionId);
    const items: CustomSection["items"] = [];

    if (sectionId === "experience") {
      for (const e of cv.experience) {
        items.push({
          id: createId("csi"),
          title: e.role,
          subtitle: e.company,
          location: e.location,
          startDate: e.startDate,
          endDate: e.endDate,
          current: e.current,
          description: e.description,
        });
      }
    } else if (sectionId === "education") {
      for (const e of cv.education) {
        items.push({
          id: createId("csi"),
          title: e.degree,
          subtitle: e.school,
          location: e.location,
          startDate: e.startDate,
          endDate: e.endDate,
          current: e.current,
          description: e.details,
        });
      }
    } else if (sectionId === "projects") {
      for (const p of cv.projects) {
        items.push({
          id: createId("csi"),
          title: p.name,
          subtitle: p.role,
          location: p.technologies,
          startDate: p.startDate,
          endDate: p.endDate,
          current: false,
          description: p.description,
        });
      }
    } else if (sectionId === "certifications") {
      for (const c of cv.certifications) {
        items.push({
          id: createId("csi"),
          title: c.name,
          subtitle: c.issuer,
          location: "",
          startDate: c.date,
          endDate: "",
          current: false,
          description: "",
        });
      }
    } else if (sectionId === "additional") {
      for (const a of cv.additional) {
        items.push({
          id: createId("csi"),
          title: a.label,
          subtitle: "",
          location: "",
          startDate: "",
          endDate: "",
          current: false,
          description: a.value,
        });
      }
    } else if (sectionId === "summary") {
      items.push({
        id: createId("csi"),
        title: baseTitle,
        subtitle: "",
        location: "",
        startDate: "",
        endDate: "",
        current: false,
        description: cv.summary,
      });
    } else {
      const existingCustom = cv.customSections.find((cs) => cs.id === sectionId);
      if (existingCustom) {
        for (const it of existingCustom.items) {
          items.push({ ...it, id: createId("csi") });
        }
      }
    }

    if (items.length === 0) {
      items.push({
        id: createId("csi"),
        title: "",
        subtitle: "",
        location: "",
        startDate: "",
        endDate: "",
        current: false,
        description: "",
      });
    }

    const duplicated: CustomSection = {
      id: newId,
      title: `${baseTitle} (2)`,
      sourceSection: sectionId as CoreSectionId,
      items,
    };

    updateCv((prev) => {
      const idx = prev.sectionOrder.indexOf(sectionId);
      const nextOrder = [...prev.sectionOrder];
      if (idx >= 0) nextOrder.splice(idx + 1, 0, newId);
      else nextOrder.push(newId);
      return {
        ...prev,
        customSections: [...prev.customSections, duplicated],
        sectionOrder: nextOrder,
      };
    }, true);
    setActiveStep(newId);
  };

  const handleToggleHidden = (sectionId: string) => {
    updateCv((prev) => {
      const exists = prev.hiddenSections.includes(sectionId);
      return {
        ...prev,
        hiddenSections: exists
          ? prev.hiddenSections.filter((id) => id !== sectionId)
          : [...prev.hiddenSections, sectionId],
      };
    }, true);
  };

  const handleDeleteCustomSection = (sectionId: string) => {
    updateCv(
      (prev) => ({
        ...prev,
        customSections: prev.customSections.filter((cs) => cs.id !== sectionId),
        sectionOrder: prev.sectionOrder.filter((id) => id !== sectionId),
        hiddenSections: prev.hiddenSections.filter((id) => id !== sectionId),
      }),
      true
    );
    setActiveStep("personal");
  };

  const handleDropSection = (targetId: string) => {
    if (!draggedSection || draggedSection === targetId) return;
    updateCv((prev) => {
      const next = [...prev.sectionOrder];
      const from = next.indexOf(draggedSection);
      const to = next.indexOf(targetId);
      if (from < 0 || to < 0) return prev;
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return { ...prev, sectionOrder: next };
    }, true);
    setDraggedSection(null);
  };

  const handleReset = () => {
    if (!window.confirm(t.editor.confirmReset)) return;
    updateCv(
      (prev) => ({
        ...createEmptyCv({
          title: prev.title,
          language: prev.language,
          templateId: prev.templateId,
          accentColor: prev.design.accentColor,
        }),
        id: prev.id,
        createdAt: prev.createdAt,
      }),
      true
    );
    setActiveStep("personal");
  };

  const currentIdx = orderedSteps.indexOf(activeStep);
  const stepShortLabel = (stepId: string): string => {
    if (stepId in t.editor.steps) {
      return t.editor.steps[stepId as keyof typeof t.editor.steps].short;
    }
    return cv.customSections.find((cs) => cs.id === stepId)?.title || stepId;
  };

  const isStepPopulated = (stepId: string): boolean => {
    switch (stepId) {
      case "personal":
        return Boolean(cv.personal.firstName.trim() || cv.personal.email.trim());
      case "summary":
        return cv.summary.trim().length > 0;
      case "experience":
        return cv.experience.length > 0;
      case "education":
        return cv.education.length > 0;
      case "skills":
        return cv.skills.length > 0;
      case "languages":
        return cv.languages.length > 0;
      case "projects":
        return cv.projects.length > 0;
      case "certifications":
        return cv.certifications.length > 0;
      case "interests":
        return cv.interests.length > 0;
      case "additional":
        return cv.additional.length > 0;
      default:
        return Boolean(cv.customSections.find((cs) => cs.id === stepId)?.items.length);
    }
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[var(--surface-bg)]">
      {/* TOP TOOLBAR */}
      <header className="no-print flex h-14 shrink-0 items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--surface-card)] px-3 sm:px-4">
        {/* Left: Back & Inline Editable Title */}
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">{t.editor.backToDashboard}</span>
          </Link>
          <span className="h-4 w-px bg-[var(--border-hairline)]" />
          <input
            type="text"
            value={cv.title}
            onChange={(e) => updateCv((prev) => ({ ...prev, title: e.target.value }))}
            aria-label="Titre du CV"
            className="w-28 truncate rounded-md bg-transparent px-2 py-1 text-sm font-bold text-[var(--ink-primary)] outline-none hover:bg-[var(--surface-subtle)] focus:bg-[var(--surface-subtle)] sm:w-48"
          />
          <span className="hidden items-center gap-1 text-[11px] font-medium text-[var(--ink-muted)] lg:inline-flex">
            {saveState === "saved" ? (
              <>
                <Check className="h-3 w-3 text-emerald-600" />
                <span>{t.editor.saved}</span>
              </>
            ) : (
              <span>{t.editor.saving}</span>
            )}
          </span>
        </div>

        {/* Center/Right Controls */}
        <div className="flex items-center gap-1.5">
          {/* Undo / Redo */}
          <div className="hidden items-center rounded-lg border border-[var(--border-hairline)] p-0.5 sm:flex">
            <button
              type="button"
              onClick={handleUndo}
              disabled={past.length === 0}
              title={`${t.editor.undo} (Ctrl+Z)`}
              className="rounded-md p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] disabled:opacity-30"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={future.length === 0}
              title={`${t.editor.redo} (Ctrl+Y)`}
              className="rounded-md p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] disabled:opacity-30"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* CV Language Selector + Translate */}
          <div className="hidden items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-2 py-1 md:flex">
            <Globe className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
            <select
              value={cv.language}
              onChange={(e) =>
                updateCv((prev) => ({ ...prev, language: e.target.value as SupportedLocale }), true)
              }
              title={t.editor.cvLanguage}
              className="bg-transparent text-xs font-semibold text-[var(--ink-primary)] outline-none"
            >
              <option value="fr">CV: FR</option>
              <option value="en">CV: EN</option>
              <option value="de">CV: DE</option>
              <option value="lb">CV: LB</option>
            </select>
            <button
              type="button"
              onClick={() => setTranslateOpen(true)}
              title={t.editor.translateCv}
              className="ml-1 rounded bg-blue-600/10 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 hover:bg-blue-600/20 dark:text-blue-400"
            >
              Traduire
            </button>
          </div>

          {/* Reset */}
          <button
            type="button"
            onClick={handleReset}
            title={t.editor.resetCv}
            className="hidden h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)] lg:inline-flex"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          {/* UI Locale & Theme */}
          <select
            value={uiLocale}
            onChange={(e) => setUiLocale(e.target.value as SupportedLocale)}
            aria-label="Interface language"
            className="hidden h-8 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-2 text-xs font-semibold text-[var(--ink-secondary)] outline-none xl:block"
          >
            <option value="fr">UI: FR</option>
            <option value="en">UI: EN</option>
            <option value="de">UI: DE</option>
            <option value="lb">UI: LB</option>
          </select>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Theme"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)]"
          >
            {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          {/* Primary Preview & PDF Download */}
          <button
            type="button"
            onClick={() => setPreviewModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-950 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t.editor.previewAndDownload}</span>
          </button>
        </div>
      </header>

      {/* MOBILE VIEW SWITCHER */}
      <div className="no-print flex border-b border-[var(--border-hairline)] bg-[var(--surface-card)] p-1.5 lg:hidden">
        {(
          [
            { id: "edit", label: t.editor.tabs.edit },
            { id: "preview", label: t.editor.tabs.preview },
            { id: "tools", label: t.editor.tabs.design },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setMobilePane(tab.id);
              if (tab.id === "tools" && rightMode === "preview") setRightMode("design");
            }}
            className={`flex-1 rounded-lg py-1.5 text-xs font-semibold ${
              mobilePane === tab.id
                ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
                : "text-[var(--ink-secondary)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* MAIN 3-PANE WORKSPACE */}
      <div className="flex flex-1 overflow-hidden">
        {/* LEFT RAIL: 10 STEPS + DRAG-AND-DROP SECTION ORDER */}
        <aside
          className={`no-print w-56 shrink-0 flex-col border-r border-[var(--border-hairline)] bg-[var(--surface-card)] ${
            mobilePane === "edit" ? "hidden md:flex" : "hidden lg:flex"
          }`}
        >
          <div className="flex-1 overflow-y-auto p-3">
            <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              {t.editor.actions.reorderHint}
            </p>
            <nav className="space-y-1">
              {orderedSteps.map((stepId, idx) => {
                const Icon = STEP_ICONS[stepId] ?? Layers;
                const active = activeStep === stepId;
                const hidden = cv.hiddenSections.includes(stepId);
                const populated = isStepPopulated(stepId);
                const draggable = stepId !== "personal";

                return (
                  <div
                    key={stepId}
                    draggable={draggable}
                    onDragStart={() => draggable && setDraggedSection(stepId)}
                    onDragOver={(e) => draggable && e.preventDefault()}
                    onDrop={() => draggable && handleDropSection(stepId)}
                    className={`group flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium transition-colors ${
                      active
                        ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
                        : "text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]"
                    } ${hidden ? "opacity-50" : ""}`}
                  >
                    {draggable ? (
                      <GripVertical className="h-3.5 w-3.5 shrink-0 cursor-grab opacity-40 group-hover:opacity-80" />
                    ) : (
                      <span className="w-3.5 shrink-0 text-center text-[10px] opacity-60">1</span>
                    )}

                    <button
                      type="button"
                      onClick={() => setActiveStep(stepId)}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">
                        {idx > 0 ? `${idx + 1}. ` : ""}
                        {stepShortLabel(stepId)}
                      </span>
                    </button>

                    {populated && !hidden && (
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          active ? "bg-emerald-400" : "bg-emerald-500"
                        }`}
                      />
                    )}

                    {draggable && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleHidden(stepId);
                        }}
                        title={hidden ? t.editor.actions.showSection : t.editor.actions.hideSection}
                        className="opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        {hidden ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                      </button>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Bottom Completeness & Diagnostics Trigger */}
          {diagnostics && (
            <div className="border-t border-[var(--border-hairline)] p-3">
              <button
                type="button"
                onClick={() => setRightMode("checks")}
                className="flex w-full items-center justify-between rounded-lg bg-[var(--surface-subtle)] px-3 py-2 text-left text-xs transition-colors hover:bg-[var(--surface-muted)]"
              >
                <div>
                  <div className="font-semibold text-[var(--ink-primary)]">
                    {diagnostics.completeness}% complété
                  </div>
                  <div className="text-[10px] text-[var(--ink-muted)]">
                    {diagnostics.errorCount > 0
                      ? `${diagnostics.errorCount} point(s) à corriger`
                      : "Vérifications OK"}
                  </div>
                </div>
                {diagnostics.errorCount > 0 ? (
                  <AlertCircle className="h-4 w-4 text-red-500" />
                ) : (
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                )}
              </button>
            </div>
          )}
        </aside>

        {/* CENTER PANE: FOCUSED STEP FORM */}
        <section
          className={`no-print flex flex-1 flex-col overflow-hidden bg-[var(--surface-bg)] lg:max-w-[540px] lg:border-r lg:border-[var(--border-hairline)] ${
            mobilePane === "edit" ? "flex" : "hidden lg:flex"
          }`}
        >
          {/* Mobile horizontal step pills */}
          <div className="flex gap-1.5 overflow-x-auto border-b border-[var(--border-hairline)] bg-[var(--surface-card)] px-3 py-2 md:hidden">
            {orderedSteps.map((stepId, idx) => (
              <button
                key={stepId}
                type="button"
                onClick={() => setActiveStep(stepId)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                  activeStep === stepId
                    ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
                    : "bg-[var(--surface-subtle)] text-[var(--ink-secondary)]"
                }`}
              >
                {idx + 1}. {stepShortLabel(stepId)}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
            <StepForms
              cv={cv}
              activeStep={activeStep}
              onChange={(updater) => updateCv(updater)}
              onDuplicateSection={handleDuplicateSection}
              onToggleSectionHidden={handleToggleHidden}
              onDeleteCustomSection={handleDeleteCustomSection}
              onOpenAiWithText={(text, action) => {
                setAiPrefill({ text, action });
                setRightMode("ai");
                setMobilePane("tools");
              }}
            />
          </div>

          {/* Step Footer Navigation */}
          <div className="flex items-center justify-between border-t border-[var(--border-hairline)] bg-[var(--surface-card)] px-4 py-3 sm:px-6">
            <button
              type="button"
              disabled={currentIdx <= 0}
              onClick={() => currentIdx > 0 && setActiveStep(orderedSteps[currentIdx - 1])}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] disabled:opacity-35"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t.editor.actions.previousStep}</span>
            </button>

            <span className="text-xs font-medium text-[var(--ink-muted)]">
              {currentIdx + 1} / {orderedSteps.length}
            </span>

            {currentIdx < orderedSteps.length - 1 ? (
              <button
                type="button"
                onClick={() => setActiveStep(orderedSteps[currentIdx + 1])}
                className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
              >
                <span>{t.editor.actions.nextStep}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setPreviewModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{t.editor.downloadPdf}</span>
              </button>
            )}
          </div>
        </section>

        {/* RIGHT PANE: LIVE STUDIO PREVIEW & SMART TOOLS */}
        <section
          className={`flex flex-1 flex-col overflow-hidden ${
            mobilePane === "preview" || mobilePane === "tools" ? "flex" : "hidden lg:flex"
          }`}
        >
          {/* Mode Tabs */}
          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--surface-card)] px-3 py-2">
            <div className="flex items-center gap-1 overflow-x-auto">
              {(
                [
                  { id: "preview", icon: Eye, label: t.editor.tabs.preview },
                  { id: "design", icon: Palette, label: t.editor.tabs.design },
                  { id: "jobMatch", icon: Target, label: t.editor.tabs.jobMatch },
                  { id: "ai", icon: Sparkles, label: t.editor.tabs.ai },
                  { id: "checks", icon: ShieldCheck, label: t.editor.tabs.checks },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = rightMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRightMode(tab.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
                        : "text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                    {tab.id === "checks" && diagnostics && diagnostics.errorCount > 0 && (
                      <span className="rounded-full bg-red-500 px-1.5 text-[10px] text-white">
                        {diagnostics.errorCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Preview zoom & viewport controls */}
            {rightMode === "preview" && (
              <div className="hidden items-center gap-1.5 xl:flex">
                <span className="rounded bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                  A4 · {pageCount}p
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPreviewViewport((v) => (v === "a4" ? "mobile" : "a4"))
                  }
                  title="Basculer aperçu A4 / Smartphone"
                  className={`rounded-md border px-2 py-1 text-xs ${
                    previewViewport === "mobile"
                      ? "border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                      : "border-[var(--border-hairline)] text-[var(--ink-secondary)]"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                </button>
                {previewViewport === "a4" && (
                  <div className="flex items-center gap-0.5 rounded-md border border-[var(--border-hairline)] px-1 py-0.5">
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(0.45, Number(((z ?? 0.65) - 0.1).toFixed(2))))}
                      className="p-0.5 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    >
                      <ZoomOut className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoom(undefined)}
                      className="px-1 text-[10px] font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                    >
                      {zoom ? `${Math.round(zoom * 100)}%` : "Auto"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(1.15, Number(((z ?? 0.65) + 0.1).toFixed(2))))}
                      className="p-0.5 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    >
                      <ZoomIn className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Body of Right Pane */}
          {rightMode === "preview" ? (
            <div className="cv-studio-canvas flex-1 overflow-auto p-4 sm:p-6">
              {previewViewport === "a4" ? (
                <A4PreviewCanvas cv={cv} zoom={zoom} onPageCountChange={setPageCount} />
              ) : (
                <div className="mx-auto w-[340px] overflow-hidden rounded-[32px] border-[7px] border-neutral-900 bg-white shadow-2xl">
                  <div className="flex justify-center bg-neutral-900 py-1.5">
                    <span className="h-1 w-14 rounded-full bg-neutral-700" />
                  </div>
                  <div className="max-h-[72vh] overflow-y-auto bg-neutral-100 p-2">
                    <A4PreviewCanvas
                      cv={cv}
                      zoom={0.38}
                      showPageBreaks={false}
                      onPageCountChange={setPageCount}
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto bg-[var(--surface-bg)] p-5">
              <div className="mx-auto max-w-xl">
                <SmartToolsPanel
                  key={rightMode === "ai" ? `ai-${aiPrefill.action}-${aiPrefill.text.slice(0, 24)}` : rightMode}
                  mode={rightMode}
                  cv={cv}
                  onChange={(updater) => updateCv(updater, true)}
                  onJumpToStep={(step) => {
                    setActiveStep(step);
                    setMobilePane("edit");
                  }}
                  aiInitialText={aiPrefill.text}
                  aiInitialAction={aiPrefill.action}
                />
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Modals */}
      <PreviewDownloadModal
        open={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        cv={cv}
      />
      <TranslateCvModal
        open={translateOpen}
        onClose={() => setTranslateOpen(false)}
        cv={cv}
      />
    </div>
  );
}
