"use client";

import React, { useEffect, useRef, useState } from "react";
import type { CvDocument } from "@/types/cv";
import { CvRenderer } from "./CvRenderer";

// Standard A4 in CSS pixels at 96 DPI: 210mm = 793.7px, 297mm = 1122.5px
export const A4_WIDTH_PX = 794;
export const A4_HEIGHT_PX = 1123;

interface A4PreviewCanvasProps {
  cv: CvDocument;
  zoom?: number; // e.g. 0.72 or undefined for auto-fit
  showPageBreaks?: boolean;
  onPageCountChange?: (pages: number) => void;
  className?: string;
}

export function A4PreviewCanvas({
  cv,
  zoom,
  showPageBreaks = true,
  onPageCountChange,
  className = "",
}: A4PreviewCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const [autoScale, setAutoScale] = useState(0.62);
  const [contentHeight, setContentHeight] = useState(A4_HEIGHT_PX);

  useEffect(() => {
    if (zoom !== undefined) return;
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const avail = el.clientWidth;
      if (avail > 0) {
        setAutoScale(Math.min(1, avail / A4_WIDTH_PX));
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [zoom]);

  useEffect(() => {
    const el = sheetRef.current;
    if (!el) return;
    const measure = () => {
      const h = Math.max(A4_HEIGHT_PX, el.scrollHeight);
      setContentHeight(h);
      const pages = Math.max(1, Math.ceil((h - 8) / A4_HEIGHT_PX));
      onPageCountChange?.(pages);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [cv, onPageCountChange]);

  const scale = zoom ?? autoScale;
  const pageCount = Math.max(1, Math.ceil((contentHeight - 8) / A4_HEIGHT_PX));
  const renderedWidth = Math.round(A4_WIDTH_PX * scale);
  const renderedHeight = Math.round(contentHeight * scale);

  return (
    <div ref={containerRef} className={`flex w-full justify-center ${className}`}>
      <div
        className="relative shrink-0"
        style={{
          width: `${renderedWidth}px`,
          height: `${renderedHeight}px`,
        }}
      >
        <div
          ref={sheetRef}
          className="origin-top-left overflow-hidden rounded-[4px] bg-white shadow-[0_12px_40px_-10px_rgba(0,0,0,0.16),0_0_0_1px_rgba(0,0,0,0.06)]"
          style={{
            width: `${A4_WIDTH_PX}px`,
            minHeight: `${A4_HEIGHT_PX}px`,
            transform: `scale(${scale})`,
          }}
        >
          <CvRenderer cv={cv} />

          {/* Subtle page break visual guides for multi-page CVs */}
          {showPageBreaks &&
            pageCount > 1 &&
            Array.from({ length: pageCount - 1 }).map((_, idx) => (
              <div
                key={idx}
                className="pointer-events-none absolute left-0 right-0 flex items-center justify-end border-t-2 border-dashed border-blue-500/50 pr-3"
                style={{ top: `${(idx + 1) * A4_HEIGHT_PX}px` }}
              >
                <span className="-mt-5 rounded bg-blue-600 px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm">
                  Page {idx + 2}
                </span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

export function CvThumbnail({ cv, className = "" }: { cv: CvDocument; className?: string }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.32);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / A4_WIDTH_PX);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={wrapRef}
      className={`relative aspect-[210/297] w-full overflow-hidden rounded-lg bg-white ring-1 ring-black/8 ${className}`}
    >
      <div
        className="pointer-events-none origin-top-left select-none"
        style={{
          width: `${A4_WIDTH_PX}px`,
          height: `${A4_HEIGHT_PX}px`,
          transform: `scale(${scale})`,
        }}
      >
        <CvRenderer cv={cv} />
      </div>
    </div>
  );
}
