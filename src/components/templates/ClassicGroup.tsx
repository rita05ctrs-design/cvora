import React from "react";
import type { CvDocument } from "@/types/cv";
import { CV_LABELS, formatDateRange } from "@/lib/i18n/cvLabels";
import {
  findCustomSection,
  getContactEntries,
  getDensityConfig,
  getFullName,
  getResolvedSectionTitle,
  getVisibleOrderedSections,
  hexToRgba,
  splitLines,
} from "./templateUtils";

interface TemplateProps {
  cv: CvDocument;
}

/* =========================================================================
   5. ÉLÉGANT — Editorial Serif centered header with fine double rules
   ========================================================================= */
export function ElegantTemplate({ cv }: TemplateProps) {
  const d = getDensityConfig(cv);
  const accent = cv.design.accentColor || "#7c2d12";
  const labels = CV_LABELS[cv.language];
  const visible = getVisibleOrderedSections(cv);
  const contacts = getContactEntries(cv).slice(0, 6);

  return (
    <div
      className="cv-a4-sheet flex flex-col text-neutral-900"
      style={{
        fontFamily: "var(--font-inter), sans-serif",
        padding: d.pagePadding,
        fontSize: d.bodyText,
        lineHeight: d.lineHeight,
        gap: d.sectionGap,
      }}
    >
      {/* Editorial Centered Header */}
      <header className="flex flex-col items-center pb-2 text-center">
        {cv.design.showPhoto && cv.personal.photoDataUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cv.personal.photoDataUrl}
            alt={getFullName(cv)}
            className="mb-3 h-20 w-20 rounded-full object-cover"
            style={{ border: `1.5px solid ${accent}` }}
          />
        )}
        <h1
          className="font-semibold tracking-tight text-neutral-950"
          style={{ fontFamily: "var(--font-playfair), Georgia, serif", fontSize: d.nameText, lineHeight: 1.12 }}
        >
          {getFullName(cv)}
        </h1>
        {cv.personal.jobTitle && (
          <p
            className="mt-1 italic tracking-wide"
            style={{ fontFamily: "var(--font-playfair), Georgia, serif", fontSize: d.headingText, color: accent }}
          >
            {cv.personal.jobTitle}
          </p>
        )}
        <div
          className="mt-3 w-full border-y py-1.5 text-neutral-600"
          style={{ borderColor: hexToRgba(accent, 0.3), fontSize: d.smallText }}
        >
          {contacts.map((c) => c.value).join("   •   ")}
        </div>
      </header>

      {/* Editorial Body */}
      {visible.map((secId) => {
        const custom = findCustomSection(cv, secId);
        return (
          <section key={secId}>
            <div className="cv-section-heading mb-2.5 flex items-center gap-3">
              <div className="h-px flex-1" style={{ backgroundColor: hexToRgba(accent, 0.25) }} />
              <h2
                className="font-semibold uppercase tracking-[0.18em]"
                style={{ fontFamily: "var(--font-playfair), Georgia, serif", fontSize: d.smallText, color: accent }}
              >
                {getResolvedSectionTitle(cv, secId)}
              </h2>
              <div className="h-px flex-1" style={{ backgroundColor: hexToRgba(accent, 0.25) }} />
            </div>

            {secId === "summary" && (
              <p className="mx-auto max-w-[92%] text-center italic text-neutral-700">{cv.summary}</p>
            )}

            {secId === "experience" && (
              <div className="flex flex-col" style={{ gap: d.itemGap }}>
                {cv.experience.map((exp) => (
                  <article key={exp.id} className="cv-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-semibold text-neutral-950">{exp.role}</h3>
                      <span className="italic text-neutral-500" style={{ fontSize: d.smallText }}>
                        {formatDateRange(exp.startDate, exp.endDate, exp.current, cv.language)}
                      </span>
                    </div>
                    <div className="italic text-neutral-600" style={{ fontSize: d.smallText }}>
                      {[exp.company, exp.location].filter(Boolean).join(" — ")}
                    </div>
                    {splitLines(exp.description).length > 0 && (
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-neutral-700">
                        {splitLines(exp.description).map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))}
              </div>
            )}

            {secId === "education" && (
              <div className="flex flex-col" style={{ gap: d.itemGap }}>
                {cv.education.map((edu) => (
                  <article key={edu.id} className="cv-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-semibold text-neutral-950">{edu.degree}</h3>
                      <span className="italic text-neutral-500" style={{ fontSize: d.smallText }}>
                        {formatDateRange(edu.startDate, edu.endDate, edu.current, cv.language)}
                      </span>
                    </div>
                    <div className="italic text-neutral-600" style={{ fontSize: d.smallText }}>
                      {[edu.school, edu.location].filter(Boolean).join(" — ")}
                    </div>
                    {edu.details && <p className="mt-0.5 text-neutral-700">{edu.details}</p>}
                  </article>
                ))}
              </div>
            )}

            {secId === "skills" && (
              <div className="flex flex-wrap justify-center gap-2">
                {cv.skills.map((sk) => (
                  <span
                    key={sk.id}
                    className="rounded-sm border px-2.5 py-0.5 text-neutral-800"
                    style={{ borderColor: hexToRgba(accent, 0.25), fontSize: d.smallText }}
                  >
                    {sk.name}
                  </span>
                ))}
              </div>
            )}

            {secId === "languages" && (
              <div className="flex flex-wrap justify-center gap-x-6 gap-y-1 text-neutral-700">
                {cv.languages.map((l) => (
                  <span key={l.id}>
                    <strong className="font-semibold text-neutral-900">{l.language}</strong> — {labels.cefr[l.level].short}
                  </span>
                ))}
              </div>
            )}

            {secId === "projects" && (
              <div className="flex flex-col" style={{ gap: d.itemGap }}>
                {cv.projects.map((p) => (
                  <article key={p.id} className="cv-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-semibold text-neutral-950">
                        {p.name} {p.role ? <span className="font-normal italic text-neutral-500">({p.role})</span> : null}
                      </h3>
                      <span className="italic text-neutral-500" style={{ fontSize: d.smallText }}>
                        {formatDateRange(p.startDate, p.endDate, false, cv.language)}
                      </span>
                    </div>
                    {p.description && <p className="mt-0.5 text-neutral-700">{p.description}</p>}
                  </article>
                ))}
              </div>
            )}

            {secId === "certifications" && (
              <div className="space-y-1 text-center text-neutral-700">
                {cv.certifications.map((c) => (
                  <div key={c.id}>
                    <strong className="font-semibold text-neutral-900">{c.name}</strong>
                    {c.issuer ? ` — ${c.issuer}` : ""}
                    {c.date ? ` (${c.date})` : ""}
                  </div>
                ))}
              </div>
            )}

            {secId === "interests" && (
              <p className="text-center text-neutral-700">
                {cv.interests.map((i) => (i.details ? `${i.name} (${i.details})` : i.name)).join("   •   ")}
              </p>
            )}

            {secId === "additional" && (
              <div className="space-y-1 text-neutral-700">
                {cv.additional.map((a) => (
                  <div key={a.id}>
                    {a.label && <strong className="text-neutral-900">{a.label} : </strong>}
                    {a.value}
                  </div>
                ))}
              </div>
            )}

            {custom && (
              <div className="flex flex-col" style={{ gap: d.itemGap }}>
                {custom.items.map((item) => (
                  <article key={item.id} className="cv-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-semibold text-neutral-950">{item.title}</h3>
                      <span className="italic text-neutral-500" style={{ fontSize: d.smallText }}>
                        {formatDateRange(item.startDate, item.endDate, item.current, cv.language)}
                      </span>
                    </div>
                    {item.subtitle && <div className="italic text-neutral-600">{item.subtitle}</div>}
                    {item.description && <p className="mt-0.5 text-neutral-700">{item.description}</p>}
                  </article>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

/* =========================================================================
   6. PROFESSIONNEL — Full-width colored header banner + 66% / 34% right rail
   ========================================================================= */
export function ProfessionalTemplate({ cv }: TemplateProps) {
  const d = getDensityConfig(cv);
  const accent = cv.design.accentColor || "#1e3a5f";
  const labels = CV_LABELS[cv.language];
  const visible = getVisibleOrderedSections(cv);
  const sideKeys = new Set(["skills", "languages", "certifications", "interests"]);
  const sideSections = visible.filter((k) => sideKeys.has(k));
  const mainSections = visible.filter((k) => !sideKeys.has(k));
  const contacts = getContactEntries(cv);

  return (
    <div
      className="cv-a4-sheet flex flex-col text-neutral-900"
      style={{
        fontFamily: "var(--font-jakarta), var(--font-inter), sans-serif",
        fontSize: d.bodyText,
        lineHeight: d.lineHeight,
      }}
    >
      {/* Top Banner */}
      <header
        className="flex items-center justify-between gap-6 px-[13mm] py-[10mm] text-white"
        style={{ backgroundColor: accent }}
      >
        <div className="flex items-center gap-4">
          {cv.design.showPhoto && cv.personal.photoDataUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cv.personal.photoDataUrl}
              alt={getFullName(cv)}
              className="h-20 w-20 rounded-lg border-2 border-white/40 object-cover"
            />
          )}
          <div>
            <h1 className="font-bold tracking-tight text-white" style={{ fontSize: d.nameText, lineHeight: 1.08 }}>
              {getFullName(cv)}
            </h1>
            {cv.personal.jobTitle && (
              <p className="mt-1 font-medium text-white/85" style={{ fontSize: d.headingText }}>
                {cv.personal.jobTitle}
              </p>
            )}
          </div>
        </div>
        <div className="space-y-0.5 text-right text-white/90" style={{ fontSize: d.smallText }}>
          {contacts.slice(0, 5).map((c) => (
            <div key={c.key}>{c.value}</div>
          ))}
        </div>
      </header>

      {/* Asymmetric Two-Column Content */}
      <div className="grid flex-1 grid-cols-[66%_34%]">
        <main className="flex flex-col px-[11mm] py-[10mm]" style={{ gap: d.sectionGap }}>
          {mainSections.map((secId) => {
            const custom = findCustomSection(cv, secId);
            return (
              <section key={secId}>
                <h2
                  className="cv-section-heading mb-2 border-b-2 pb-1 font-bold uppercase tracking-[0.08em]"
                  style={{ fontSize: d.headingText, color: accent, borderColor: accent }}
                >
                  {getResolvedSectionTitle(cv, secId)}
                </h2>

                {secId === "summary" && <p className="text-neutral-700">{cv.summary}</p>}

                {secId === "experience" && (
                  <div className="flex flex-col" style={{ gap: d.itemGap }}>
                    {cv.experience.map((exp) => (
                      <article key={exp.id} className="cv-avoid-break">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-bold text-neutral-950">{exp.role}</h3>
                          <span className="font-semibold text-neutral-500" style={{ fontSize: d.smallText }}>
                            {formatDateRange(exp.startDate, exp.endDate, exp.current, cv.language)}
                          </span>
                        </div>
                        <div className="font-semibold" style={{ fontSize: d.smallText, color: accent }}>
                          {[exp.company, exp.location].filter(Boolean).join(" | ")}
                        </div>
                        {splitLines(exp.description).length > 0 && (
                          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-neutral-700">
                            {splitLines(exp.description).map((line, i) => (
                              <li key={i}>{line}</li>
                            ))}
                          </ul>
                        )}
                      </article>
                    ))}
                  </div>
                )}

                {secId === "education" && (
                  <div className="flex flex-col" style={{ gap: d.itemGap }}>
                    {cv.education.map((edu) => (
                      <article key={edu.id} className="cv-avoid-break">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-bold text-neutral-950">{edu.degree}</h3>
                          <span className="text-neutral-500" style={{ fontSize: d.smallText }}>
                            {formatDateRange(edu.startDate, edu.endDate, edu.current, cv.language)}
                          </span>
                        </div>
                        <div className="font-medium text-neutral-600" style={{ fontSize: d.smallText }}>
                          {[edu.school, edu.location].filter(Boolean).join(" | ")}
                        </div>
                        {edu.details && <p className="mt-0.5 text-neutral-700">{edu.details}</p>}
                      </article>
                    ))}
                  </div>
                )}

                {secId === "projects" && (
                  <div className="flex flex-col" style={{ gap: d.itemGap }}>
                    {cv.projects.map((p) => (
                      <article key={p.id} className="cv-avoid-break">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-bold text-neutral-950">{p.name}</h3>
                          <span className="text-neutral-500" style={{ fontSize: d.smallText }}>
                            {formatDateRange(p.startDate, p.endDate, false, cv.language)}
                          </span>
                        </div>
                        {p.description && <p className="mt-0.5 text-neutral-700">{p.description}</p>}
                      </article>
                    ))}
                  </div>
                )}

                {secId === "additional" && (
                  <div className="space-y-1 text-neutral-700">
                    {cv.additional.map((a) => (
                      <div key={a.id}>
                        {a.label && <strong className="text-neutral-900">{a.label}: </strong>}
                        {a.value}
                      </div>
                    ))}
                  </div>
                )}

                {custom && (
                  <div className="flex flex-col" style={{ gap: d.itemGap }}>
                    {custom.items.map((item) => (
                      <article key={item.id} className="cv-avoid-break">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-bold text-neutral-950">{item.title}</h3>
                          <span className="text-neutral-500" style={{ fontSize: d.smallText }}>
                            {formatDateRange(item.startDate, item.endDate, item.current, cv.language)}
                          </span>
                        </div>
                        {item.subtitle && <div className="text-neutral-600">{item.subtitle}</div>}
                        {item.description && <p className="mt-0.5 text-neutral-700">{item.description}</p>}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </main>

        {/* Right Sidebar */}
        <aside
          className="flex flex-col border-l border-neutral-200 bg-neutral-50/70 px-[7mm] py-[10mm]"
          style={{ gap: d.sectionGap }}
        >
          {sideSections.map((secId) => (
            <section key={secId} className="cv-avoid-break">
              <h2
                className="cv-section-heading mb-2 border-b pb-1 font-bold uppercase tracking-[0.09em]"
                style={{ fontSize: d.smallText, color: accent, borderColor: hexToRgba(accent, 0.25) }}
              >
                {getResolvedSectionTitle(cv, secId)}
              </h2>

              {secId === "skills" && (
                <div className="flex flex-wrap gap-1.5" style={{ fontSize: d.smallText }}>
                  {cv.skills.map((sk) => (
                    <span
                      key={sk.id}
                      className="rounded border bg-white px-2 py-0.5 font-medium text-neutral-800"
                      style={{ borderColor: hexToRgba(accent, 0.22) }}
                    >
                      {sk.name}
                    </span>
                  ))}
                </div>
              )}

              {secId === "languages" && (
                <div className="space-y-1.5" style={{ fontSize: d.smallText }}>
                  {cv.languages.map((l) => (
                    <div key={l.id} className="flex justify-between gap-2">
                      <span className="font-semibold text-neutral-900">{l.language}</span>
                      <span className="text-neutral-600">{labels.cefr[l.level].short}</span>
                    </div>
                  ))}
                </div>
              )}

              {secId === "certifications" && (
                <div className="space-y-1.5" style={{ fontSize: d.smallText }}>
                  {cv.certifications.map((c) => (
                    <div key={c.id}>
                      <div className="font-semibold text-neutral-900">{c.name}</div>
                      <div className="text-neutral-500">{[c.issuer, c.date].filter(Boolean).join(" • ")}</div>
                    </div>
                  ))}
                </div>
              )}

              {secId === "interests" && (
                <ul className="space-y-1 text-neutral-700" style={{ fontSize: d.smallText }}>
                  {cv.interests.map((i) => (
                    <li key={i.id}>• {i.name}{i.details ? ` (${i.details})` : ""}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </aside>
      </div>
    </div>
  );
}

/* =========================================================================
   7. ENTREPRISE — Authoritative finance/consulting structured dense layout
   ========================================================================= */
export function CorporateTemplate({ cv }: TemplateProps) {
  const d = getDensityConfig(cv);
  const accent = cv.design.accentColor || "#0f172a";
  const labels = CV_LABELS[cv.language];
  const visible = getVisibleOrderedSections(cv);
  const contacts = getContactEntries(cv);

  return (
    <div
      className="cv-a4-sheet flex flex-col text-neutral-900"
      style={{
        fontFamily: "var(--font-inter), sans-serif",
        fontSize: d.bodyText,
        lineHeight: d.lineHeight,
      }}
    >
      <div className="h-2 w-full" style={{ backgroundColor: accent }} />
      <div className="flex flex-1 flex-col" style={{ padding: d.pagePadding, gap: d.sectionGap }}>
        {/* Authoritative Split Header */}
        <header className="flex items-start justify-between gap-6 border-b-2 pb-3" style={{ borderColor: accent }}>
          <div>
            <h1
              className="font-bold uppercase tracking-[0.04em] text-neutral-950"
              style={{ fontSize: d.nameText, lineHeight: 1.1 }}
            >
              {getFullName(cv)}
            </h1>
            {cv.personal.jobTitle && (
              <p className="mt-1 font-semibold uppercase tracking-[0.08em]" style={{ fontSize: d.smallText, color: accent }}>
                {cv.personal.jobTitle}
              </p>
            )}
          </div>
          <div className="text-right text-neutral-700" style={{ fontSize: d.smallText }}>
            {contacts.slice(0, 4).map((c) => (
              <div key={c.key}>{c.value}</div>
            ))}
          </div>
        </header>

        {visible.map((secId) => {
          const custom = findCustomSection(cv, secId);
          return (
            <section key={secId}>
              <h2
                className="cv-section-heading mb-2 border-b pb-0.5 font-bold uppercase tracking-[0.12em]"
                style={{ fontSize: d.smallText, color: accent, borderColor: "#cbd5e1" }}
              >
                {getResolvedSectionTitle(cv, secId)}
              </h2>

              {secId === "summary" && <p className="text-neutral-800">{cv.summary}</p>}

              {secId === "experience" && (
                <div className="flex flex-col" style={{ gap: d.itemGap }}>
                  {cv.experience.map((exp) => (
                    <article key={exp.id} className="cv-avoid-break">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="font-bold text-neutral-950">
                          {exp.company || exp.role}
                          {exp.location ? <span className="font-normal text-neutral-500"> — {exp.location}</span> : null}
                        </div>
                        <span className="shrink-0 font-semibold text-neutral-600" style={{ fontSize: d.smallText }}>
                          {formatDateRange(exp.startDate, exp.endDate, exp.current, cv.language)}
                        </span>
                      </div>
                      {exp.company && (
                        <div className="font-semibold italic text-neutral-700" style={{ fontSize: d.smallText }}>
                          {exp.role}
                        </div>
                      )}
                      {splitLines(exp.description).length > 0 && (
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-neutral-800">
                          {splitLines(exp.description).map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                      )}
                    </article>
                  ))}
                </div>
              )}

              {secId === "education" && (
                <div className="flex flex-col" style={{ gap: d.itemGap }}>
                  {cv.education.map((edu) => (
                    <article key={edu.id} className="cv-avoid-break">
                      <div className="flex items-baseline justify-between gap-2">
                        <div>
                          <strong className="text-neutral-950">{edu.school || edu.degree}</strong>
                          {edu.location ? <span className="text-neutral-500"> — {edu.location}</span> : null}
                        </div>
                        <span className="font-semibold text-neutral-600" style={{ fontSize: d.smallText }}>
                          {formatDateRange(edu.startDate, edu.endDate, edu.current, cv.language)}
                        </span>
                      </div>
                      {edu.school && <div className="italic text-neutral-700">{edu.degree}</div>}
                      {edu.details && <p className="text-neutral-700" style={{ fontSize: d.smallText }}>{edu.details}</p>}
                    </article>
                  ))}
                </div>
              )}

              {secId === "skills" && (
                <div className="grid grid-cols-3 gap-x-4 gap-y-1 text-neutral-800" style={{ fontSize: d.smallText }}>
                  {cv.skills.map((sk) => (
                    <div key={sk.id} className="flex items-center gap-1.5">
                      <span className="h-1 w-1 rounded-full" style={{ backgroundColor: accent }} />
                      <span>{sk.name}</span>
                    </div>
                  ))}
                </div>
              )}

              {secId === "languages" && (
                <div className="flex flex-wrap gap-x-6 gap-y-1" style={{ fontSize: d.smallText }}>
                  {cv.languages.map((l) => (
                    <span key={l.id}>
                      <strong className="text-neutral-950">{l.language}:</strong> {labels.cefr[l.level].label}
                    </span>
                  ))}
                </div>
              )}

              {secId === "projects" && (
                <div className="space-y-1.5">
                  {cv.projects.map((p) => (
                    <div key={p.id} className="cv-avoid-break">
                      <strong className="text-neutral-950">{p.name}</strong>
                      {p.role ? ` (${p.role})` : ""}
                      {p.description ? ` — ${p.description}` : ""}
                    </div>
                  ))}
                </div>
              )}

              {secId === "certifications" && (
                <div className="space-y-1">
                  {cv.certifications.map((c) => (
                    <div key={c.id} className="flex justify-between">
                      <span>
                        <strong className="text-neutral-950">{c.name}</strong>
                        {c.issuer ? ` — ${c.issuer}` : ""}
                      </span>
                      <span className="text-neutral-600" style={{ fontSize: d.smallText }}>
                        {c.date}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {secId === "interests" && (
                <p className="text-neutral-800">
                  {cv.interests.map((i) => (i.details ? `${i.name} (${i.details})` : i.name)).join(" • ")}
                </p>
              )}

              {secId === "additional" && (
                <div className="space-y-1 text-neutral-800">
                  {cv.additional.map((a) => (
                    <div key={a.id}>
                      {a.label && <strong className="text-neutral-950">{a.label}: </strong>}
                      {a.value}
                    </div>
                  ))}
                </div>
              )}

              {custom && (
                <div className="flex flex-col" style={{ gap: d.itemGap }}>
                  {custom.items.map((item) => (
                    <article key={item.id} className="cv-avoid-break">
                      <div className="flex justify-between">
                        <strong className="text-neutral-950">{item.title}</strong>
                        <span className="text-neutral-600" style={{ fontSize: d.smallText }}>
                          {formatDateRange(item.startDate, item.endDate, item.current, cv.language)}
                        </span>
                      </div>
                      {item.subtitle && <div className="italic text-neutral-700">{item.subtitle}</div>}
                      {item.description && <p className="text-neutral-800">{item.description}</p>}
                    </article>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

/* =========================================================================
   8. DIRECTION & MANAGEMENT (Executive) — Prestigious dossier with summary callout
   ========================================================================= */
export function ExecutiveTemplate({ cv }: TemplateProps) {
  const d = getDensityConfig(cv);
  const accent = cv.design.accentColor || "#334155";
  const labels = CV_LABELS[cv.language];
  const visible = getVisibleOrderedSections(cv);
  const contacts = getContactEntries(cv);

  return (
    <div
      className="cv-a4-sheet flex flex-col text-neutral-900"
      style={{
        fontFamily: "var(--font-jakarta), var(--font-inter), sans-serif",
        padding: d.pagePadding,
        fontSize: d.bodyText,
        lineHeight: d.lineHeight,
        gap: d.sectionGap,
      }}
    >
      {/* Executive Masthead */}
      <header className="flex items-center justify-between gap-6 border-b-2 border-neutral-900 pb-4">
        <div>
          <h1
            className="font-bold tracking-tight text-neutral-950"
            style={{ fontFamily: "var(--font-playfair), Georgia, serif", fontSize: d.nameText, lineHeight: 1.08 }}
          >
            {getFullName(cv)}
          </h1>
          {cv.personal.jobTitle && (
            <p className="mt-1 font-semibold uppercase tracking-[0.14em]" style={{ fontSize: d.smallText, color: accent }}>
              {cv.personal.jobTitle}
            </p>
          )}
          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-neutral-600" style={{ fontSize: d.smallText }}>
            {contacts.slice(0, 5).map((c) => (
              <span key={c.key}>{c.value}</span>
            ))}
          </div>
        </div>
        {cv.design.showPhoto && cv.personal.photoDataUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cv.personal.photoDataUrl}
            alt={getFullName(cv)}
            className="h-22 w-22 shrink-0 rounded-md object-cover shadow-sm"
            style={{ border: `2px solid ${accent}` }}
          />
        )}
      </header>

      {visible.map((secId) => {
        const custom = findCustomSection(cv, secId);

        if (secId === "summary") {
          return (
            <section
              key={secId}
              className="cv-avoid-break rounded-r-md border-l-4 px-4 py-3"
              style={{ borderColor: accent, backgroundColor: hexToRgba(accent, 0.05) }}
            >
              <h2
                className="mb-1 font-bold uppercase tracking-[0.12em]"
                style={{ fontSize: d.smallText, color: accent }}
              >
                {getResolvedSectionTitle(cv, secId)}
              </h2>
              <p className="font-medium text-neutral-800">{cv.summary}</p>
            </section>
          );
        }

        return (
          <section key={secId}>
            <h2
              className="cv-section-heading mb-2.5 flex items-center justify-between border-b pb-1 font-bold uppercase tracking-[0.12em]"
              style={{ fontSize: d.smallText, color: accent, borderColor: hexToRgba(accent, 0.3) }}
            >
              <span>{getResolvedSectionTitle(cv, secId)}</span>
              <span className="h-1.5 w-8 rounded-full" style={{ backgroundColor: accent }} />
            </h2>

            {secId === "skills" && (
              <div className="grid grid-cols-3 gap-2">
                {cv.skills.map((sk) => (
                  <div
                    key={sk.id}
                    className="rounded border border-neutral-200 bg-neutral-50/70 px-2.5 py-1.5 text-center font-semibold text-neutral-800"
                    style={{ fontSize: d.smallText }}
                  >
                    {sk.name}
                  </div>
                ))}
              </div>
            )}

            {secId === "experience" && (
              <div className="flex flex-col" style={{ gap: d.itemGap }}>
                {cv.experience.map((exp) => (
                  <article key={exp.id} className="cv-avoid-break border-b border-neutral-100 pb-2.5 last:border-b-0 last:pb-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-bold text-neutral-950" style={{ fontSize: d.headingText }}>
                        {exp.role}
                      </h3>
                      <span
                        className="rounded bg-neutral-100 px-2 py-0.5 font-semibold text-neutral-700"
                        style={{ fontSize: d.smallText }}
                      >
                        {formatDateRange(exp.startDate, exp.endDate, exp.current, cv.language)}
                      </span>
                    </div>
                    <div className="mt-0.5 font-semibold" style={{ fontSize: d.smallText, color: accent }}>
                      {[exp.company, exp.location].filter(Boolean).join("  •  ")}
                    </div>
                    {splitLines(exp.description).length > 0 && (
                      <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-neutral-700">
                        {splitLines(exp.description).map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))}
              </div>
            )}

            {secId === "education" && (
              <div className="grid grid-cols-1 gap-2">
                {cv.education.map((edu) => (
                  <article key={edu.id} className="cv-avoid-break flex items-baseline justify-between gap-4">
                    <div>
                      <h3 className="font-bold text-neutral-950">{edu.degree}</h3>
                      <div className="text-neutral-600" style={{ fontSize: d.smallText }}>
                        {[edu.school, edu.location].filter(Boolean).join(", ")}
                        {edu.details ? ` — ${edu.details}` : ""}
                      </div>
                    </div>
                    <span className="shrink-0 font-semibold text-neutral-500" style={{ fontSize: d.smallText }}>
                      {formatDateRange(edu.startDate, edu.endDate, edu.current, cv.language)}
                    </span>
                  </article>
                ))}
              </div>
            )}

            {secId === "languages" && (
              <div className="grid grid-cols-2 gap-2" style={{ fontSize: d.smallText }}>
                {cv.languages.map((l) => (
                  <div key={l.id} className="flex items-center justify-between border-b border-neutral-100 pb-1">
                    <span className="font-bold text-neutral-900">{l.language}</span>
                    <span className="text-neutral-600">{labels.cefr[l.level].label}</span>
                  </div>
                ))}
              </div>
            )}

            {secId === "projects" && (
              <div className="flex flex-col" style={{ gap: d.itemGap }}>
                {cv.projects.map((p) => (
                  <article key={p.id} className="cv-avoid-break">
                    <div className="flex justify-between">
                      <h3 className="font-bold text-neutral-950">{p.name}</h3>
                      <span className="text-neutral-500" style={{ fontSize: d.smallText }}>
                        {formatDateRange(p.startDate, p.endDate, false, cv.language)}
                      </span>
                    </div>
                    {p.description && <p className="text-neutral-700">{p.description}</p>}
                  </article>
                ))}
              </div>
            )}

            {secId === "certifications" && (
              <div className="space-y-1">
                {cv.certifications.map((c) => (
                  <div key={c.id} className="flex justify-between">
                    <span className="font-semibold text-neutral-900">
                      {c.name} {c.issuer ? `— ${c.issuer}` : ""}
                    </span>
                    <span className="text-neutral-500" style={{ fontSize: d.smallText }}>{c.date}</span>
                  </div>
                ))}
              </div>
            )}

            {secId === "interests" && (
              <p className="text-neutral-700">{cv.interests.map((i) => i.name).join("  •  ")}</p>
            )}

            {secId === "additional" && (
              <div className="space-y-1 text-neutral-700">
                {cv.additional.map((a) => (
                  <div key={a.id}>
                    {a.label && <strong className="text-neutral-900">{a.label}: </strong>}
                    {a.value}
                  </div>
                ))}
              </div>
            )}

            {custom && (
              <div className="flex flex-col" style={{ gap: d.itemGap }}>
                {custom.items.map((item) => (
                  <article key={item.id} className="cv-avoid-break">
                    <div className="flex justify-between">
                      <h3 className="font-bold text-neutral-950">{item.title}</h3>
                      <span className="text-neutral-500" style={{ fontSize: d.smallText }}>
                        {formatDateRange(item.startDate, item.endDate, item.current, cv.language)}
                      </span>
                    </div>
                    {item.subtitle && <div className="text-neutral-600">{item.subtitle}</div>}
                    {item.description && <p className="text-neutral-700">{item.description}</p>}
                  </article>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
