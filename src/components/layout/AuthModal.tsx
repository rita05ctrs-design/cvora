"use client";

import React, { useState } from "react";
import { X, ShieldCheck } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";

export function AuthModal() {
  const { authModalOpen, setAuthModalOpen, t, refreshAuth } = useApp();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const body = mode === "register" ? { name, email, password } : { email, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.error === "EMAIL_EXISTS") {
          setError("Cette adresse e-mail est déjà utilisée.");
        } else if (data.error === "INVALID_CREDENTIALS") {
          setError("Identifiants incorrects.");
        } else {
          setError("Vérifiez les champs (mot de passe 8 caractères minimum).");
        }
        return;
      }
      await refreshAuth();
      setAuthModalOpen(false);
      setName("");
      setEmail("");
      setPassword("");
    } catch {
      setError("Erreur réseau. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[var(--ink-primary)]">
              {mode === "login" ? t.authModal.titleLogin : t.authModal.titleRegister}
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">{t.authModal.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {mode === "register" && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                {t.authModal.name}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-blue-600"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
              {t.authModal.email}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
              {t.authModal.password}
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-blue-600"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-neutral-950 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 disabled:opacity-50 dark:bg-white dark:text-neutral-950"
          >
            {loading ? "…" : mode === "login" ? t.authModal.loginBtn : t.authModal.registerBtn}
          </button>
        </form>

        <div className="mt-4 flex flex-col gap-3 border-t border-[var(--border-hairline)] pt-4">
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError(null);
            }}
            className="text-center text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            {mode === "login" ? t.authModal.switchToRegister : t.authModal.switchToLogin}
          </button>
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{t.brand.freeBadge}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
