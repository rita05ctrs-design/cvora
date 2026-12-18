"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Globe, LogOut, Menu, Moon, Sun, User, X } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { CvoraLogo } from "./Logo";
import { AuthModal } from "./AuthModal";
import type { SupportedLocale } from "@/types/cv";

const LOCALES: { code: SupportedLocale; label: string }[] = [
  { code: "fr", label: "FR" },
  { code: "en", label: "EN" },
  { code: "de", label: "DE" },
  { code: "lb", label: "LB" },
];

export function Navbar() {
  const router = useRouter();
  const {
    uiLocale,
    setUiLocale,
    t,
    theme,
    toggleTheme,
    user,
    signOut,
    cvs,
    setAuthModalOpen,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleQuickCreate = () => {
    setMobileOpen(false);
    router.push("/create");
  };

  return (
    <>
      <header className="no-print sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--surface-bg)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <Link href="/" className="transition-opacity hover:opacity-80">
              <CvoraLogo />
            </Link>

            <nav className="hidden items-center gap-6 text-[14px] font-medium text-[var(--ink-secondary)] md:flex">
              <Link
                href="/create"
                className="font-semibold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400"
              >
                Express
              </Link>
              <Link
                href="/templates"
                className="transition-colors hover:text-[var(--ink-primary)]"
              >
                {t.nav.templates}
              </Link>
              <Link
                href="/#features"
                className="transition-colors hover:text-[var(--ink-primary)]"
              >
                {t.nav.features}
              </Link>
              <Link
                href="/guide"
                className="transition-colors hover:text-[var(--ink-primary)]"
              >
                {t.nav.beginnerMode}
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--ink-primary)]"
              >
                {t.nav.myCvs}
                {cvs.length > 0 && (
                  <span className="rounded-full bg-[var(--surface-muted)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--ink-primary)]">
                    {cvs.length}
                  </span>
                )}
              </Link>
            </nav>
          </div>

          <div className="hidden items-center gap-2.5 md:flex">
            {/* UI Language switcher */}
            <div className="inline-flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-0.5">
              <Globe className="ml-2 mr-1 h-3.5 w-3.5 text-[var(--ink-muted)]" />
              {LOCALES.map((loc) => (
                <button
                  key={loc.code}
                  type="button"
                  onClick={() => setUiLocale(loc.code)}
                  className={`rounded-md px-2 py-1 text-[12px] font-semibold transition-colors ${
                    uiLocale === loc.code
                      ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {loc.label}
                </button>
              ))}
            </div>

            {/* Theme toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? t.nav.lightMode : t.nav.darkMode}
              title={theme === "dark" ? t.nav.lightMode : t.nav.darkMode}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Optional Account */}
            {user ? (
              <div className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-2.5 py-1.5 text-[13px]">
                <User className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                <span className="max-w-[100px] truncate font-medium text-[var(--ink-primary)]">
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  title={t.nav.signOut}
                  className="text-[var(--ink-muted)] transition-colors hover:text-red-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="rounded-lg px-3 py-2 text-[13px] font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]"
              >
                {t.nav.signIn}
              </button>
            )}

            <button
              type="button"
              onClick={handleQuickCreate}
              className="rounded-lg bg-neutral-950 px-4 py-2 text-[13px] font-semibold text-white shadow-xs transition-all hover:bg-neutral-800 active:scale-[0.99] dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              {t.nav.createCv}
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)]"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-primary)]"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-[var(--border-hairline)] bg-[var(--surface-card)] px-4 pb-5 pt-3 md:hidden">
            <div className="flex flex-col gap-1 text-[15px] font-medium">
              <Link
                href="/templates"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
              >
                {t.nav.templates}
              </Link>
              <Link
                href="/guide"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
              >
                {t.nav.beginnerMode}
              </Link>
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
              >
                <span>{t.nav.myCvs}</span>
                {cvs.length > 0 && (
                  <span className="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-xs">
                    {cvs.length}
                  </span>
                )}
              </Link>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3">
              <div className="flex gap-1">
                {LOCALES.map((loc) => (
                  <button
                    key={loc.code}
                    type="button"
                    onClick={() => setUiLocale(loc.code)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      uiLocale === loc.code
                        ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
                        : "bg-[var(--surface-subtle)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    {loc.label}
                  </button>
                ))}
              </div>
              {user ? (
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="text-xs font-medium text-red-600"
                >
                  {t.nav.signOut}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setAuthModalOpen(true);
                  }}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400"
                >
                  {t.nav.signIn}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleQuickCreate}
              className="mt-4 w-full rounded-lg bg-neutral-950 py-2.5 text-sm font-semibold text-white dark:bg-white dark:text-neutral-950"
            >
              {t.nav.createCv}
            </button>
          </div>
        )}
      </header>
      <AuthModal />
    </>
  );
}
