"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/providers/AppProviders";
import { getActiveCvId, loadLocalCvs } from "@/lib/storage/cvStore";
import { createEmptyCv } from "@/types/cv";

export default function EditorIndexRedirectPage() {
  const router = useRouter();
  const { uiLocale, saveCv } = useApp();

  useEffect(() => {
    const activeId = getActiveCvId();
    const local = loadLocalCvs();
    if (activeId && local.some((c) => c.id === activeId)) {
      router.replace(`/editor/${activeId}`);
      return;
    }
    if (local.length > 0) {
      router.replace(`/editor/${local[0].id}`);
      return;
    }
    const fresh = createEmptyCv({ language: uiLocale });
    void saveCv(fresh).then(() => {
      router.replace(`/editor/${fresh.id}`);
    });
  }, [router, saveCv, uiLocale]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--surface-bg)] text-sm text-[var(--ink-muted)]">
      Préparation de votre CV…
    </div>
  );
}
