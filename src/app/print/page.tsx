"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CvRenderer } from "@/components/templates/CvRenderer";
import { getActiveCvId, getLocalCvById, normalizeCvDocument } from "@/lib/storage/cvStore";
import { getSampleCv } from "@/lib/analysis/sampleCvs";
import type { CvDocument } from "@/types/cv";

function resolveClientPrintCv(): CvDocument {
  const injected = (window as unknown as { __CVORA_PRINT_DATA__?: Partial<CvDocument> })
    .__CVORA_PRINT_DATA__;
  if (injected) {
    return normalizeCvDocument(injected);
  }
  try {
    const sess = window.sessionStorage.getItem("cvora_print_payload");
    if (sess) {
      return normalizeCvDocument(JSON.parse(sess) as Partial<CvDocument>);
    }
  } catch {}
  const activeId = getActiveCvId();
  const local = activeId ? getLocalCvById(activeId) : null;
  return local ?? getSampleCv("fr", "modern");
}

function PrintCanvas() {
  const searchParams = useSearchParams();
  const [cv, setCv] = useState<CvDocument | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) {
        setCv(resolveClientPrintCv());
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!cv) return;
    if (searchParams.get("autoprint") === "1") {
      const timer = setTimeout(() => {
        window.print();
      }, 450);
      return () => clearTimeout(timer);
    }
  }, [cv, searchParams]);

  if (!cv) {
    return <div className="min-h-screen bg-white" />;
  }

  return (
    <div
      data-cvora-print-ready="true"
      className="print-only-sheet min-h-screen bg-white text-black"
    >
      <CvRenderer cv={cv} />
    </div>
  );
}

export default function PrintPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <PrintCanvas />
    </Suspense>
  );
}
