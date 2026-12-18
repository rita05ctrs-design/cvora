"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Monitor,
  Printer,
  Smartphone,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { CvDocument } from "@/types/cv";
import { useApp } from "@/components/providers/AppProviders";
import { A4PreviewCanvas } from "@/components/templates/A4PreviewCanvas";

interface PreviewDownloadModalProps {
  open: boolean;
  onClose: () => void;
  cv: CvDocument;
}

export function PreviewDownloadModal({ open, onClose, cv }: PreviewDownloadModalProps) {
  const { t } = useApp();
  const [viewMode, setViewMode] = useState<"a4" | "desktop" | "mobile">("a4");
  const [zoom, setZoom] = useState(0.85);
  const [pageCount, setPageCount] = useState(1);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneNotice, setDoneNotice] = useState(false);

  if (!open) return null;

  const openPrintWindow = () => {
    try {
      window.sessionStorage.setItem("cvora_print_payload", JSON.stringify(cv));
    } catch {}
    window.open("/print?autoprint=1", "_blank", "noopener,noreferrer");
  };

  const handleDownloadPdf = async () => {
    setError(null);
    setDoneNotice(false);
    setDownloading(true);
    try {
      const res = await fetch("/api/export-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cv }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data.error === "BROWSER_NOT_FOUND") {
          openPrintWindow();
          return;
        }
        throw new Error(data.message || "Erreur lors de la génération PDF.");
      }
      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition") || "";
      const filenameMatch = disposition.match(/filename="([^"]+)"/);
      const filename = filenameMatch?.[1] || "CV_CVORA.pdf";
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setDoneNotice(true);
      setTimeout(() => setDoneNotice(false), 3500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de générer le PDF.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-5">
      <div className="flex h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] shadow-2xl">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div>
              <h2 className="text-sm font-bold text-[var(--ink-primary)] sm:text-base">
                {t.editor.previewAndDownload}
              </h2>
              <p className="text-[11px] text-[var(--ink-muted)]">
                Format A4 (210 × 297 mm) • {pageCount} {pageCount > 1 ? "pages" : "page"} • Sans filigrane
              </p>
            </div>
          </div>

          {/* Viewport Switcher */}
          <div className="flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-0.5">
            {(
              [
                { id: "a4", icon: FileText, label: t.editor.previewModes.a4 },
                { id: "desktop", icon: Monitor, label: t.editor.previewModes.desktop },
                { id: "mobile", icon: Smartphone, label: t.editor.previewModes.mobile },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setViewMode(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    viewMode === item.id
                      ? "bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-2xs"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {viewMode === "a4" && (
              <div className="hidden items-center gap-1 rounded-lg border border-[var(--border-hairline)] px-1.5 py-1 sm:flex">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(2))))}
                  className="rounded p-1 text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)]"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[38px] text-center text-xs font-medium text-[var(--ink-secondary)]">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
                  className="rounded p-1 text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)]"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={openPrintWindow}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-bg)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.editor.print}</span>
            </button>

            <button
              type="button"
              disabled={downloading}
              onClick={() => void handleDownloadPdf()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-950 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 disabled:opacity-50 dark:bg-white dark:text-neutral-950"
            >
              {downloading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span>{downloading ? t.editor.generatingPdf : t.editor.downloadPdf}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {doneNotice && (
          <div className="flex items-center justify-center gap-2 border-b border-emerald-200 bg-emerald-50 py-2 text-xs font-semibold text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            <span>PDF A4 haute qualité téléchargé sans filigrane !</span>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-center gap-3 border-b border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            <span>{error}</span>
            <button
              type="button"
              onClick={openPrintWindow}
              className="font-bold underline"
            >
              Ouvrir l&apos;impression PDF du navigateur
            </button>
          </div>
        )}

        {/* Preview Canvas */}
        <div className="cv-studio-canvas flex-1 overflow-auto p-6 sm:p-8">
          {viewMode === "a4" && (
            <A4PreviewCanvas cv={cv} zoom={zoom} onPageCountChange={setPageCount} />
          )}

          {viewMode === "desktop" && (
            <div className="mx-auto max-w-4xl overflow-hidden rounded-xl border border-neutral-300 bg-white shadow-2xl">
              <div className="flex items-center gap-1.5 border-b border-neutral-200 bg-neutral-100 px-3 py-2">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="ml-3 rounded bg-white px-3 py-0.5 text-[10px] text-neutral-500">
                  {cv.title}.pdf — Recruiter Desktop View
                </span>
              </div>
              <div className="flex justify-center bg-neutral-200/70 p-6">
                <A4PreviewCanvas cv={cv} zoom={0.82} onPageCountChange={setPageCount} />
              </div>
            </div>
          )}

          {viewMode === "mobile" && (
            <div className="mx-auto w-[375px] overflow-hidden rounded-[36px] border-[8px] border-neutral-900 bg-white shadow-2xl">
              <div className="flex justify-center bg-neutral-900 py-1.5">
                <span className="h-1.5 w-16 rounded-full bg-neutral-700" />
              </div>
              <div className="max-h-[68vh] overflow-y-auto bg-neutral-100 p-2.5">
                <A4PreviewCanvas
                  cv={cv}
                  zoom={0.42}
                  showPageBreaks={false}
                  onPageCountChange={setPageCount}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
