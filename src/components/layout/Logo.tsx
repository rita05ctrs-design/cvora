import React from "react";

export function CvoraLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect
          width="28"
          height="28"
          rx="7.5"
          className="fill-neutral-950 dark:fill-white"
        />
        <rect
          x="7"
          y="7.5"
          width="9"
          height="2.2"
          rx="1.1"
          className="fill-white dark:fill-neutral-950"
        />
        <rect
          x="7"
          y="12.5"
          width="14"
          height="2"
          rx="1"
          className="fill-white/75 dark:fill-neutral-950/75"
        />
        <rect
          x="7"
          y="16.8"
          width="11"
          height="2"
          rx="1"
          className="fill-white/55 dark:fill-neutral-950/55"
        />
        <circle cx="19.5" cy="8.6" r="2.2" fill="#3B82F6" />
      </svg>
      {!compact && (
        <span className="font-[family-name:var(--font-jakarta)] text-[17px] font-bold tracking-[-0.03em] text-[var(--ink-primary)]">
          CVORA
        </span>
      )}
    </span>
  );
}
