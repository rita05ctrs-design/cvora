"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Eye, X } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useApp } from "@/components/providers/AppProviders";
import { TEMPLATES, type TemplateCategory, type TemplateMetadata } from "@/lib/templates/registry";
import { getSampleCv } from "@/lib/analysis/sampleCvs";
import { A4PreviewCanvas, CvThumbnail } from "@/components/templates/A4PreviewCanvas";
import { createEmptyCv } from "@/types/cv";

export default function TemplatesGalleryPage() {
  const router = useRouter();
  const { uiLocale, t, saveCv } = useApp();
  const [category, setCategory] = useState<TemplateCategory>("all");
  const [previewTpl, setPreviewTpl] = useState<TemplateMetadata | null>(null);

  const list = useMemo(() => {
    if (category === "all") return TEMPLATES;
    return TEMPLATES.filter((item) => item.category === category);
  }, [category]);

  const handleUse = async (tpl: TemplateMetadata) => {
    const cv = createEmptyCv({
      language: uiLocale,
      templateId: tpl.id,
      accentColor: tpl.defaultAccent,
    });
    await saveCv(cv);
    router.push(`/editor/${cv.id}`);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
            {t.templatesSection.eyebrow}
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-jakarta)] text-3xl font-bold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-4xl">
            {t.templatesSection.title}
          </h1>
          <p className="mt-3 text-base text-[var(--ink-secondary)]">
            {t.templatesSection.subtitle}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {(["all", "modern", "classic", "creative", "entry", "specialized"] as TemplateCategory[]).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                  category === cat
                    ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                    : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
                }`}
              >
                {t.templatesSection.categories[cat]}
              </button>
            )
          )}
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((tpl) => {
            const sample = {
              ...getSampleCv(uiLocale, tpl.id),
              templateId: tpl.id,
              design: {
                ...getSampleCv(uiLocale, tpl.id).design,
                accentColor: tpl.defaultAccent,
              },
            };
            return (
              <article
                key={tpl.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] transition-all hover:border-[var(--border-strong)] hover:shadow-lg"
              >
                <div className="cv-studio-canvas relative p-5">
                  <div className="mx-auto max-w-[260px]">
                    <CvThumbnail cv={sample} className="shadow-md" />
                  </div>
                  <div className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-neutral-800 shadow-xs ring-1 ring-black/5">
                    {tpl.tag[uiLocale]}
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewTpl(tpl)}
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-lg bg-neutral-950/85 px-2.5 py-1.5 text-xs font-semibold text-white opacity-90 backdrop-blur-xs transition-opacity hover:opacity-100"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Agrandir</span>
                  </button>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-[var(--ink-primary)]">
                        {tpl.name[uiLocale]}
                      </h2>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        ATS {tpl.atsScore === "excellent" ? "+++" : tpl.atsScore === "very-good" ? "++" : "+"}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {tpl.description[uiLocale]}
                    </p>
                    <p className="mt-2.5 text-xs text-[var(--ink-muted)]">
                      {tpl.recommendedFor[uiLocale]}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleUse(tpl)}
                    className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-neutral-950 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                  >
                    <span>{t.templatesSection.useTemplate}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      {/* Large Preview Modal */}
      {previewTpl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-3.5">
              <div>
                <h3 className="text-base font-bold text-[var(--ink-primary)]">
                  {previewTpl.name[uiLocale]} — {previewTpl.tag[uiLocale]}
                </h3>
                <p className="text-xs text-[var(--ink-secondary)]">
                  {previewTpl.recommendedFor[uiLocale]}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleUse(previewTpl)}
                  className="rounded-lg bg-neutral-950 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
                >
                  {t.templatesSection.useTemplate}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTpl(null)}
                  className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="cv-studio-canvas flex-1 overflow-auto p-6">
              <A4PreviewCanvas
                cv={{
                  ...getSampleCv(uiLocale, previewTpl.id),
                  templateId: previewTpl.id,
                  design: {
                    ...getSampleCv(uiLocale, previewTpl.id).design,
                    accentColor: previewTpl.defaultAccent,
                  },
                }}
                zoom={0.82}
                showPageBreaks={false}
              />
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
