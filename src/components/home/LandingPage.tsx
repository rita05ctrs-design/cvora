"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  ChevronDown,
  FileText,
  FileUp,
  Globe,
  GraduationCap,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
  Wand2,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ImportCvModal } from "@/components/layout/ImportCvModal";
import { useApp } from "@/components/providers/AppProviders";
import { ACCENT_SWATCHES, TEMPLATES, type TemplateCategory } from "@/lib/templates/registry";
import { getSampleCv } from "@/lib/analysis/sampleCvs";
import { CvThumbnail } from "@/components/templates/A4PreviewCanvas";
import { createEmptyCv, type TemplateId } from "@/types/cv";

const HERO_TEMPLATES: TemplateId[] = ["modern", "minimalist", "elegant", "europass"];

export function LandingPage() {
  const router = useRouter();
  const { uiLocale, t, saveCv } = useApp();
  const [heroTemplate, setHeroTemplate] = useState<TemplateId>("modern");
  const [heroAccent, setHeroAccent] = useState("#1d4ed8");
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory>("all");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [importOpen, setImportOpen] = useState(false);

  const heroSample = useMemo(() => {
    const base = getSampleCv(uiLocale, heroTemplate);
    return {
      ...base,
      templateId: heroTemplate,
      design: { ...base.design, accentColor: heroAccent },
    };
  }, [uiLocale, heroTemplate, heroAccent]);

  const filteredTemplates = useMemo(() => {
    if (selectedCategory === "all") return TEMPLATES.slice(0, 6);
    return TEMPLATES.filter((tpl) => tpl.category === selectedCategory);
  }, [selectedCategory]);

  const startWithTemplate = async (templateId: TemplateId, accentColor?: string) => {
    const meta = TEMPLATES.find((item) => item.id === templateId);
    const cv = createEmptyCv({
      language: uiLocale,
      templateId,
      accentColor: accentColor ?? meta?.defaultAccent ?? "#1d4ed8",
    });
    await saveCv(cv);
    router.push(`/editor/${cv.id}`);
  };

  const featureIcons = [Target, GraduationCap, Sparkles, Globe, FileUp, ShieldCheck];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--surface-bg)]">
          <div className="mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:px-8 lg:pb-24">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
              {/* Left Copy */}
              <div className="min-w-0 lg:col-span-6">
                <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-card)] px-3.5 py-1.5 text-[11px] font-medium text-[var(--ink-secondary)] shadow-2xs sm:text-xs">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <span className="truncate">{t.brand.freeBadge}</span>
                </div>

                <h1 className="mt-6 font-[family-name:var(--font-jakarta)] text-4xl font-bold leading-[1.08] tracking-[-0.035em] text-[var(--ink-primary)] sm:text-5xl lg:text-[54px]">
                  {t.hero.title}
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
                  {t.hero.subtitle}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    href="/create"
                    className="inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-neutral-800 active:scale-[0.99] dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                  >
                    <Sparkles className="h-4 w-4 text-blue-400 dark:text-blue-600" />
                    <span>{t.hero.primaryCta}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <Link
                    href="/guide"
                    className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-5 py-3.5 text-sm font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--surface-subtle)]"
                  >
                    <GraduationCap className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <span>{t.hero.secondaryCta}</span>
                  </Link>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => void startWithTemplate(heroTemplate, heroAccent)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Éditeur manuel libre</span>
                  </button>
                  <span className="text-[var(--border-strong)]">•</span>
                  <button
                    type="button"
                    onClick={() => setImportOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
                  >
                    <FileUp className="h-3.5 w-3.5" />
                    <span>{t.hero.importCta} (PDF, DOCX, TXT, JSON)</span>
                  </button>
                </div>

                <ul className="mt-8 grid gap-2.5 border-t border-[var(--border-hairline)] pt-6 text-sm text-[var(--ink-secondary)] sm:grid-cols-1">
                  {[t.hero.trust1, t.hero.trust2, t.hero.trust3].map((item, idx) => (
                    <li key={idx} className="flex items-center gap-2.5">
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-400">
                        <Check className="h-3 w-3" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Right Interactive Live CV Studio Preview */}
              <div className="min-w-0 lg:col-span-6">
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.12)] sm:p-5">
                  <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                    <div className="flex flex-wrap items-center gap-1">
                      {HERO_TEMPLATES.map((tid) => {
                        const meta = TEMPLATES.find((x) => x.id === tid)!;
                        return (
                          <button
                            key={tid}
                            type="button"
                            onClick={() => {
                              setHeroTemplate(tid);
                              setHeroAccent(meta.defaultAccent);
                            }}
                            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                              heroTemplate === tid
                                ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
                                : "text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)]"
                            }`}
                          >
                            {meta.name[uiLocale]}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {ACCENT_SWATCHES.slice(0, 4).map((sw) => (
                        <button
                          key={sw.hex}
                          type="button"
                          onClick={() => setHeroAccent(sw.hex)}
                          aria-label={sw.name}
                          className={`h-4 w-4 rounded-full transition-transform ${
                            heroAccent === sw.hex
                              ? "scale-125 ring-2 ring-offset-2 ring-neutral-900 dark:ring-white dark:ring-offset-neutral-900"
                              : "hover:scale-110"
                          }`}
                          style={{ backgroundColor: sw.hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="cv-studio-canvas rounded-xl p-4 sm:p-6">
                    <div className="mx-auto max-w-[380px]">
                      <CvThumbnail cv={heroSample} className="shadow-xl" />
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs text-[var(--ink-muted)]">
                    <span>{t.hero.livePreviewHint}</span>
                    <button
                      type="button"
                      onClick={() => void startWithTemplate(heroTemplate, heroAccent)}
                      className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      {t.templatesSection.useTemplate} →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3-STEP SIMPLICITY */}
        <section id="how-it-works" className="border-b border-[var(--border-hairline)] bg-[var(--surface-card)] py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                {t.howItWorks.eyebrow}
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-jakarta)] text-3xl font-bold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-4xl">
                {t.howItWorks.title}
              </h2>
              <p className="mt-3 text-base text-[var(--ink-secondary)]">
                {t.howItWorks.subtitle}
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {t.howItWorks.steps.map((step, idx) => {
                const Icon = idx === 0 ? Layers : idx === 1 ? Wand2 : FileText;
                return (
                  <div
                    key={idx}
                    className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-bg)] p-6 transition-colors hover:border-[var(--border-strong)]"
                  >
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-2xs">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-5 text-base font-bold tracking-tight text-[var(--ink-primary)]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {step.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* TEMPLATE SHOWCASE */}
        <section id="templates" className="border-b border-[var(--border-hairline)] bg-[var(--surface-bg)] py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                  {t.templatesSection.eyebrow}
                </p>
                <h2 className="mt-2 font-[family-name:var(--font-jakarta)] text-3xl font-bold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-4xl">
                  {t.templatesSection.title}
                </h2>
                <p className="mt-3 text-base text-[var(--ink-secondary)]">
                  {t.templatesSection.subtitle}
                </p>
              </div>
              <Link
                href="/templates"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ink-primary)] hover:text-blue-600 dark:hover:text-blue-400"
              >
                <span>{t.templatesSection.viewAll}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Category Filter Pills */}
            <div className="mt-8 flex flex-wrap gap-2">
              {(["all", "modern", "classic", "creative", "entry", "specialized"] as TemplateCategory[]).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                      selectedCategory === cat
                        ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                        : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    {t.templatesSection.categories[cat]}
                  </button>
                )
              )}
            </div>

            {/* Template Grid */}
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTemplates.map((tpl) => {
                const sample = {
                  ...getSampleCv(uiLocale, tpl.id),
                  templateId: tpl.id,
                  design: {
                    ...getSampleCv(uiLocale, tpl.id).design,
                    accentColor: tpl.defaultAccent,
                  },
                };
                return (
                  <div
                    key={tpl.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] transition-all hover:border-[var(--border-strong)] hover:shadow-lg"
                  >
                    <div className="cv-studio-canvas relative p-5">
                      <div className="mx-auto max-w-[260px] transition-transform duration-300 group-hover:-translate-y-1">
                        <CvThumbnail cv={sample} className="shadow-md" />
                      </div>
                      <div className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-neutral-800 shadow-xs ring-1 ring-black/5">
                        {tpl.tag[uiLocale]}
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-base font-bold text-[var(--ink-primary)]">
                            {tpl.name[uiLocale]}
                          </h3>
                          <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                            Gratuit
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                          {tpl.description[uiLocale]}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => void startWithTemplate(tpl.id, tpl.defaultAccent)}
                        className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-bg)] py-2.5 text-sm font-semibold text-[var(--ink-primary)] transition-colors hover:border-neutral-950 hover:bg-neutral-950 hover:text-white dark:hover:border-white dark:hover:bg-white dark:hover:text-neutral-950"
                      >
                        <span>{t.templatesSection.useTemplate}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* INTELLIGENT FEATURES */}
        <section id="features" className="border-b border-[var(--border-hairline)] bg-[var(--surface-card)] py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                {t.featuresSection.eyebrow}
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-jakarta)] text-3xl font-bold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-4xl">
                {t.featuresSection.title}
              </h2>
              <p className="mt-3 text-base text-[var(--ink-secondary)]">
                {t.featuresSection.subtitle}
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {t.featuresSection.items.map((feat, idx) => {
                const Icon = featureIcons[idx % featureIcons.length];
                return (
                  <div
                    key={idx}
                    className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-bg)] p-6"
                  >
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/10 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-[var(--ink-primary)]">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {feat.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ADVANTAGES */}
        <section className="border-b border-[var(--border-hairline)] bg-[var(--surface-bg)] py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                {t.advantagesSection.eyebrow}
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-jakarta)] text-3xl font-bold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-4xl">
                {t.advantagesSection.title}
              </h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {t.advantagesSection.cards.map((card, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6"
                >
                  <div className="text-xs font-bold text-[var(--ink-muted)]">0{idx + 1}</div>
                  <h3 className="mt-2 text-base font-bold text-[var(--ink-primary)]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {card.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-b border-[var(--border-hairline)] bg-[var(--surface-card)] py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                {t.faqSection.eyebrow}
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-jakarta)] text-3xl font-bold tracking-[-0.025em] text-[var(--ink-primary)]">
                {t.faqSection.title}
              </h2>
            </div>

            <div className="mt-10 divide-y divide-[var(--border-hairline)] rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-bg)]">
              {t.faqSection.items.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={idx}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-sm font-semibold text-[var(--ink-primary)] sm:text-base"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="bg-[var(--surface-bg)] py-20">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <h2 className="font-[family-name:var(--font-jakarta)] text-3xl font-bold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-4xl">
              {t.hero.title}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-base text-[var(--ink-secondary)]">
              {t.brand.freeBadge}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/create"
                className="inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-6 py-3.5 text-sm font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
              >
                <Sparkles className="h-4 w-4 text-blue-400 dark:text-blue-600" />
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/templates"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-6 py-3.5 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
              >
                {t.templatesSection.viewAll}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <ImportCvModal open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  );
}
