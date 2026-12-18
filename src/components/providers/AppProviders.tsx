"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CvDocument, SupportedLocale } from "@/types/cv";
import { getUiDictionary, type UiDictionary } from "@/lib/i18n/translations";
import {
  deleteLocalCv,
  loadLocalCvs,
  normalizeCvDocument,
  saveLocalCvs,
  upsertLocalCv,
} from "@/lib/storage/cvStore";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface AiServerStatus {
  checked: boolean;
  configured: boolean;
  provider: string | null;
  model: string | null;
}

interface AppContextValue {
  uiLocale: SupportedLocale;
  setUiLocale: (locale: SupportedLocale) => void;
  t: UiDictionary;
  theme: "light" | "dark";
  toggleTheme: () => void;
  user: AuthUser | null;
  authLoading: boolean;
  refreshAuth: () => Promise<void>;
  signOut: () => Promise<void>;
  aiStatus: AiServerStatus;
  cvs: CvDocument[];
  cvsLoaded: boolean;
  refreshCvs: () => Promise<void>;
  saveCv: (doc: CvDocument) => Promise<void>;
  removeCv: (id: string) => Promise<void>;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const LOCALE_KEY = "cvora-ui-locale";
const THEME_KEY = "cvora-theme";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [uiLocale, setUiLocaleState] = useState<SupportedLocale>("fr");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cvs, setCvs] = useState<CvDocument[]>([]);
  const [cvsLoaded, setCvsLoaded] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [aiStatus, setAiStatus] = useState<AiServerStatus>({
    checked: false,
    configured: false,
    provider: null,
    model: null,
  });

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      try {
        const savedLocale = window.localStorage.getItem(LOCALE_KEY) as SupportedLocale | null;
        if (savedLocale && ["fr", "en", "de", "lb"].includes(savedLocale)) {
          setUiLocaleState(savedLocale);
          document.documentElement.lang = savedLocale;
        }
        const savedTheme = window.localStorage.getItem(THEME_KEY);
        if (savedTheme === "dark") {
          setTheme("dark");
          document.documentElement.classList.add("dark");
        } else {
          setTheme("light");
          document.documentElement.classList.remove("dark");
        }
      } catch {}
    });
    return () => {
      active = false;
    };
  }, []);

  const setUiLocale = useCallback((locale: SupportedLocale) => {
    setUiLocaleState(locale);
    try {
      window.localStorage.setItem(LOCALE_KEY, locale);
      document.documentElement.lang = locale;
    } catch {}
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      try {
        window.localStorage.setItem(THEME_KEY, next);
        if (next === "dark") {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      } catch {}
      return next;
    });
  }, []);

  const refreshCvs = useCallback(async (signedInUser?: AuthUser | null) => {
    const local = loadLocalCvs();
    const activeUser = signedInUser !== undefined ? signedInUser : user;
    if (!activeUser) {
      setCvs(local);
      setCvsLoaded(true);
      return;
    }
    try {
      const res = await fetch("/api/cvs", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const remoteList: CvDocument[] = Array.isArray(data.cvs)
          ? data.cvs.map((item: Partial<CvDocument>) => normalizeCvDocument(item))
          : [];
        // Merge local + remote by latest updatedAt so user never loses work
        const mergedMap = new Map<string, CvDocument>();
        for (const item of local) mergedMap.set(item.id, item);
        for (const item of remoteList) {
          const existing = mergedMap.get(item.id);
          if (!existing || new Date(item.updatedAt).getTime() >= new Date(existing.updatedAt).getTime()) {
            mergedMap.set(item.id, item);
          }
        }
        const merged = [...mergedMap.values()].sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
        saveLocalCvs(merged);
        setCvs(merged);
        setCvsLoaded(true);
        return;
      }
    } catch {}
    setCvs(local);
    setCvsLoaded(true);
  }, [user]);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const nextUser = data.user ?? null;
        setUser(nextUser);
        await refreshCvs(nextUser);
      } else {
        setUser(null);
        await refreshCvs(null);
      }
    } catch {
      setUser(null);
      await refreshCvs(null);
    } finally {
      setAuthLoading(false);
    }
  }, [refreshCvs]);

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      await refreshAuth();
      try {
        const r = await fetch("/api/ai/status", { cache: "no-store" });
        const data = r.ok ? await r.json() : null;
        if (active && data) {
          setAiStatus({
            checked: true,
            configured: Boolean(data.configured),
            provider: data.provider ?? null,
            model: data.model ?? null,
          });
        }
      } catch {
        if (active) {
          setAiStatus({ checked: true, configured: false, provider: null, model: null });
        }
      }
    }
    void bootstrap();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signOut = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    setUser(null);
  }, []);

  const saveCv = useCallback(
    async (doc: CvDocument) => {
      const updatedList = upsertLocalCv(doc);
      setCvs(updatedList);
      if (user) {
        try {
          await fetch("/api/cvs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ cv: doc }),
          });
        } catch {}
      }
    },
    [user]
  );

  const removeCv = useCallback(
    async (id: string) => {
      const updatedList = deleteLocalCv(id);
      setCvs(updatedList);
      if (user) {
        try {
          await fetch(`/api/cvs/${encodeURIComponent(id)}`, { method: "DELETE" });
        } catch {}
      }
    },
    [user]
  );

  const t = useMemo(() => getUiDictionary(uiLocale), [uiLocale]);

  const value = useMemo<AppContextValue>(
    () => ({
      uiLocale,
      setUiLocale,
      t,
      theme,
      toggleTheme,
      user,
      authLoading,
      refreshAuth,
      signOut,
      aiStatus,
      cvs,
      cvsLoaded,
      refreshCvs: () => refreshCvs(),
      saveCv,
      removeCv,
      authModalOpen,
      setAuthModalOpen,
    }),
    [
      uiLocale,
      setUiLocale,
      t,
      theme,
      toggleTheme,
      user,
      authLoading,
      refreshAuth,
      signOut,
      aiStatus,
      cvs,
      cvsLoaded,
      refreshCvs,
      saveCv,
      removeCv,
      authModalOpen,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProviders");
  return ctx;
}
