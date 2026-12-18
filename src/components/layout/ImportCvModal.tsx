"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, FileUp, Loader2, X } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import type { CvDocument } from "@/types/cv";

interface ImportCvModalProps {
  open: boolean;
  onClose: () => void;
}

interface ParsedPayload {
  document: CvDocument;
  warnings: string[];
  extractedCounts: {
    experience: number;
    education: number;
    skills: number;
    languages: number;
  };
}

export function ImportCvModal({ open, onClose }: ImportCvModalProps) {
  const router = useRouter();
  const { t, saveCv } = useApp();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedPayload | null>(null);

  if (!open) return null;

  const handleFile = async (file: File) => {
    setError(null);
    setParsed(null);
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/import", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Impossible de lire ce fichier. Vérifiez le format (PDF, DOCX, TXT, JSON).");
        return;
      }
      setParsed(data.result as ParsedPayload);
    } catch {
      setError("Erreur lors de l'importation du fichier.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (!parsed) return;
    await saveCv(parsed.document);
    onClose();
    router.push(`/editor/${parsed.document.id}`);
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[var(--ink-primary)]">
              {t.importModal.title}
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">{t.importModal.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setParsed(null);
              setError(null);
              onClose();
            }}
            className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!parsed ? (
          <div className="mt-5">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const f = e.dataTransfer.files?.[0];
                if (f) void handleFile(f);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                dragging
                  ? "border-blue-600 bg-blue-50/60 dark:bg-blue-950/30"
                  : "border-[var(--border-strong)] bg-[var(--surface-subtle)]/50 hover:border-blue-500"
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                  <p className="mt-3 text-sm font-medium text-[var(--ink-primary)]">
                    {t.importModal.parsing}
                  </p>
                </>
              ) : (
                <>
                  <FileUp className="h-8 w-8 text-[var(--ink-muted)]" />
                  <p className="mt-3 text-sm font-semibold text-[var(--ink-primary)]">
                    {t.importModal.dropzone}
                  </p>
                  <p className="mt-1 text-xs text-[var(--ink-muted)]">{t.importModal.formats}</p>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt,.md,.json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleFile(f);
                }}
              />
            </div>

            {error && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>{t.importModal.reviewTitle}</span>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-xs text-[var(--ink-muted)]">Nom détecté</span>
                  <p className="font-semibold text-[var(--ink-primary)]">
                    {`${parsed.document.personal.firstName} ${parsed.document.personal.lastName}`.trim() || "—"}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[var(--ink-muted)]">E-mail</span>
                  <p className="truncate font-semibold text-[var(--ink-primary)]">
                    {parsed.document.personal.email || "—"}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[var(--ink-muted)]">Expériences / Formations</span>
                  <p className="font-semibold text-[var(--ink-primary)]">
                    {parsed.extractedCounts.experience} exp. • {parsed.extractedCounts.education} form.
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[var(--ink-muted)]">Compétences / Langues</span>
                  <p className="font-semibold text-[var(--ink-primary)]">
                    {parsed.extractedCounts.skills} comp. • {parsed.extractedCounts.languages} lang.
                  </p>
                </div>
              </div>
            </div>

            {parsed.warnings.length > 0 && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
                {parsed.warnings.map((w, i) => (
                  <p key={i}>• {w}</p>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setParsed(null)}
                className="rounded-lg border border-[var(--border-hairline)] px-4 py-2 text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)]"
              >
                {t.importModal.cancel}
              </button>
              <button
                type="button"
                onClick={() => void handleConfirm()}
                className="rounded-lg bg-neutral-950 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
              >
                {t.importModal.confirmCreate}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
