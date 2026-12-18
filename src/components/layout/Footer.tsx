"use client";

import React from "react";
import Link from "next/link";
import { CvoraLogo } from "./Logo";
import { useApp } from "@/components/providers/AppProviders";
import type { SupportedLocale } from "@/types/cv";

const LOCALES: { code: SupportedLocale; name: string }[] = [
  { code: "fr", name: "Français" },
  { code: "en", name: "English" },
  { code: "de", name: "Deutsch" },
  { code: "lb", name: "Lëtzebuergesch" },
];

export function Footer() {
  const { t, uiLocale, setUiLocale } = useApp();

  return (
    <footer className="no-print mt-auto border-t border-[var(--border-hairline)] bg-[var(--surface-card)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <CvoraLogo />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--ink-secondary)]">
              {t.footer.description}
            </p>
            <p className="mt-4 text-xs font-medium text-[var(--ink-muted)]">
              {t.footer.privacyNote}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              {t.footer.product}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--ink-secondary)]">
              <li>
                <Link href="/templates" className="hover:text-[var(--ink-primary)]">
                  {t.nav.templates}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[var(--ink-primary)]">
                  {t.nav.myCvs}
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-[var(--ink-primary)]">
                  {t.nav.features}
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-[var(--ink-primary)]">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              {t.footer.resources}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--ink-secondary)]">
              <li>
                <Link href="/guide" className="hover:text-[var(--ink-primary)]">
                  {t.nav.beginnerMode}
                </Link>
              </li>
              <li className="pt-2">
                <div className="flex flex-wrap gap-1.5">
                  {LOCALES.map((loc) => (
                    <button
                      key={loc.code}
                      type="button"
                      onClick={() => setUiLocale(loc.code)}
                      className={`rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
                        uiLocale === loc.code
                          ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                          : "border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      {loc.name}
                    </button>
                  ))}
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--ink-muted)] sm:flex-row">
          <p>{t.footer.copyright}</p>
          <p>FR • EN • DE • LB</p>
        </div>
      </div>
    </footer>
  );
}
