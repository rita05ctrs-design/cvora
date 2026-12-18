"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Cloud,
  Copy,
  Download,
  Edit3,
  FileUp,
  GraduationCap,
  HardDrive,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ImportCvModal } from "@/components/layout/ImportCvModal";
import { useApp } from "@/components/providers/AppProviders";
import { CvThumbnail } from "@/components/templates/A4PreviewCanvas";
import { getTemplateMeta } from "@/lib/templates/registry";
import { analyzeCvDiagnostics } from "@/lib/analysis/diagnostics";
import { duplicateCvDocument } from "@/lib/storage/cvStore";
import { createEmptyCv, type CvDocument } from "@/types/cv";

export default function DashboardPage() {
  const router = useRouter();
  const { uiLocale, t, cvs, cvsLoaded, saveCv, removeCv, user, setAuthModalOpen } = useApp();
  const [importOpen, setImportOpen] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleCreate = async () => {
    const cv = createEmptyCv({ language: uiLocale, templateId: "modern" });
    await saveCv(cv);
    router.push(`/editor/${cv.id}`);
  };

  const handleDuplicate = async (cv: CvDocument) => {
    const copy = duplicateCvDocument(cv, uiLocale === "en" ? "Copy" : uiLocale === "de" ? "Kopie" : "Copie");
    await saveCv(copy);
  };

  const handleRenameSubmit = async (cv: CvDocument) => {
    const trimmed = renameDraft.trim();
    if (trimmed && trimmed !== cv.title) {
      await saveCv({ ...cv, title: trimmed });
    }
    setRenamingId(null);
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), cvs }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cvora-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {/* Top Bar */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-[family-name:var(--font-jakarta)] text-3xl font-bold tracking-[-0.03em] text-[var(--ink-primary)]">
              {t.dashboard.title}
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">{t.dashboard.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setImportOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
            >
              <FileUp className="h-4 w-4" />
              <span>{t.dashboard.importCv}</span>
            </button>
            <Link
              href="/guide"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
            >
              <GraduationCap className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span>{t.dashboard.guidedNew}</span>
            </Link>
            {cvs.length > 0 && (
              <button
                type="button"
                onClick={handleExportBackup}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] px-3.5 py-2.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{t.dashboard.backupExport}</span>
              </button>
            )}
            <Link
              href="/create"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Sparkles className="h-4 w-4" />
              <span>Création Express</span>
            </Link>
            <button
              type="button"
              onClick={() => void handleCreate()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-950 px-4 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
            >
              <Plus className="h-4 w-4" />
              <span>{t.dashboard.newCv}</span>
            </button>
          </div>
        </div>

        {/* Storage Status Notice */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] px-4 py-3 text-xs">
          <div className="flex items-center gap-2.5 text-[var(--ink-secondary)]">
            {user ? (
              <>
                <Cloud className="h-4 w-4 text-emerald-600" />
                <span>
                  <strong className="text-[var(--ink-primary)]">{t.dashboard.cloudSyncBadge}</strong> ({user.email})
                </span>
              </>
            ) : (
              <>
                <HardDrive className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span>
                  <strong className="text-[var(--ink-primary)]">{t.dashboard.guestBannerTitle}.</strong>{" "}
                  {t.dashboard.guestBannerDesc}
                </span>
              </>
            )}
          </div>
          {!user && (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              {t.nav.signIn} →
            </button>
          )}
        </div>

        {/* CVs Grid */}
        {!cvsLoaded ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)]"
              />
            ))}
          </div>
        ) : cvs.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] px-6 py-16 text-center">
            <h2 className="text-lg font-bold text-[var(--ink-primary)]">{t.dashboard.emptyTitle}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--ink-secondary)]">
              {t.dashboard.emptyDesc}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => void handleCreate()}
                className="inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
              >
                <Plus className="h-4 w-4" />
                <span>{t.dashboard.newCv}</span>
              </button>
              <Link
                href="/templates"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
              >
                {t.templatesSection.viewAll}
              </Link>
              <Link
                href="/guide"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
              >
                <GraduationCap className="h-4 w-4 text-blue-600" />
                <span>{t.dashboard.guidedNew}</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cvs.map((cv) => {
              const tpl = getTemplateMeta(cv.templateId);
              const diag = analyzeCvDiagnostics(cv, uiLocale);
              const updatedDate = new Date(cv.updatedAt).toLocaleDateString(uiLocale === "lb" ? "fr-LU" : uiLocale, {
                day: "2-digit",
                month: "short",
                year: "numeric",
              });

              return (
                <article
                  key={cv.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] transition-all hover:border-[var(--border-strong)] hover:shadow-md"
                >
                  <Link
                    href={`/editor/${cv.id}`}
                    className="cv-studio-canvas relative block p-4 transition-opacity hover:opacity-95"
                  >
                    <div className="mx-auto max-w-[200px]">
                      <CvThumbnail cv={cv} className="shadow-sm" />
                    </div>
                    <div className="absolute right-3 top-3 flex gap-1">
                      <span className="rounded bg-white/95 px-2 py-0.5 text-[10px] font-bold uppercase text-neutral-800 shadow-2xs ring-1 ring-black/5">
                        {cv.language}
                      </span>
                      <span className="rounded bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-neutral-700 shadow-2xs ring-1 ring-black/5">
                        {tpl.name[uiLocale]}
                      </span>
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      {renamingId === cv.id ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            void handleRenameSubmit(cv);
                          }}
                          className="flex gap-1.5"
                        >
                          <input
                            autoFocus
                            value={renameDraft}
                            onChange={(e) => setRenameDraft(e.target.value)}
                            onBlur={() => void handleRenameSubmit(cv)}
                            className="w-full rounded-md border border-blue-600 bg-[var(--surface-bg)] px-2 py-1 text-sm font-semibold text-[var(--ink-primary)] outline-none"
                          />
                        </form>
                      ) : (
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="truncate text-base font-bold text-[var(--ink-primary)]">
                            {cv.title}
                          </h2>
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingId(cv.id);
                              setRenameDraft(cv.title);
                            }}
                            title={t.dashboard.rename}
                            className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}

                      <p className="mt-1 text-xs text-[var(--ink-muted)]">
                        {t.dashboard.lastEdited} {updatedDate}
                      </p>

                      {/* Completeness bar */}
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-[11px] text-[var(--ink-secondary)]">
                          <span>{t.dashboard.completeness}</span>
                          <span className="font-semibold">{diag.completeness}%</span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                          <div
                            className="h-full rounded-full bg-blue-600 transition-all"
                            style={{ width: `${diag.completeness}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
                      <Link
                        href={`/editor/${cv.id}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-neutral-950 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>{t.dashboard.edit}</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleDuplicate(cv)}
                        title={t.dashboard.duplicate}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      {deletingId === cv.id ? (
                        <button
                          type="button"
                          onClick={async () => {
                            await removeCv(cv.id);
                            setDeletingId(null);
                          }}
                          className="rounded-lg bg-red-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-red-700"
                        >
                          OK
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setDeletingId(cv.id)}
                          title={t.dashboard.delete}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
      <ImportCvModal open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  );
}
