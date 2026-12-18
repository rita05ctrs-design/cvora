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
   1. MODERNE — Asymmetric left tinted sidebar + crisp right timeline
   ========================================================================= */
export function ModernTemplate({ cv }: TemplateProps) {
  const d = getDensityConfig(cv);
  const accent = cv.design.accentColor || "#1d4ed8";
  const labels = CV_LABELS[cv.language];
  const visible = getVisibleOrderedSections(cv);
  const sidebarKeys = new Set(["skills", "languages", "interests", "certifications"]);
  const sideSections = visible.filter((k) => sidebarKeys.has(k));
  const mainSections = visible.filter((k) => !sidebarKeys.has(k));
  const contacts = getContactEntries(cv);

  return (
    <div
      className="cv-a4-sheet grid grid-cols-[31%_69%] text-neutral-900"
      style={{
        fontFamily: "var(--font-jakarta), var(--font-inter), sans-serif",
        fontSize: d.bodyText,
        lineHeight: d.lineHeight,
      }}
    >
      {/* Left Sidebar */}
      <aside
        className="flex flex-col border-r"
        style={{
          backgroundColor: hexToRgba(accent, 0.055),
          borderColor: hexToRgba(accent, 0.14),
          padding: "14mm 7mm 14mm 9mm",
          gap: d.sectionGap,
        }}
      >
        {cv.design.showPhoto && cv.personal.photoDataUrl ? (
          <div className="mb-1 flex justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cv.personal.photoDataUrl}
              alt={getFullName(cv)}
              className="h-24 w-24 rounded-full object-cover shadow-sm"
              style={{ border: `2.5px solid ${accent}` }}
            />
          </div>
        ) : null}

        {/* Contact Block */}
        {contacts.length > 0 && (
          <section className="cv-avoid-break">
            <h2
              className="cv-section-heading mb-2 font-bold uppercase tracking-[0.12em]"
              style={{ fontSize: d.smallText, color: accent }}
            >
              {labels.contact}
            </h2>
            <ul className="space-y-1.5" style={{ fontSize: d.smallText }}>
              {contacts.map((c) => (
                <li key={c.key} className="break-words text-neutral-700">
                  <span className="block text-[0.75em] font-semibold uppercase tracking-wider text-neutral-400">
                    {c.label}
                  </span>
                  <span className="font-medium text-neutral-800">{c.value}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Sidebar Sections */}
        {sideSections.map((secId) => (
          <section key={secId} className="cv-avoid-break">
            <h2
              className="cv-section-heading mb-2 border-b pb-1 font-bold uppercase tracking-[0.12em]"
              style={{ fontSize: d.smallText, color: accent, borderColor: hexToRgba(accent, 0.2) }}
            >
              {getResolvedSectionTitle(cv, secId)}
            </h2>

            {secId === "skills" && (
              <div className="space-y-2">
                {cv.skills.map((sk) => (
                  <div key={sk.id}>
                    <div className="flex items-center justify-between gap-2" style={{ fontSize: d.smallText }}>
                      <span className="font-medium text-neutral-800">{sk.name}</span>
                      {cv.design.showSkillLevels && (
                        <span className="text-[0.8em] text-neutral-500">{labels.skillLevels[sk.level]}</span>
                      )}
                    </div>
                    {cv.design.showSkillLevels && (
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200/80">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${(sk.level / 5) * 100}%`, backgroundColor: accent }}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {secId === "languages" && (
              <div className="space-y-1.5" style={{ fontSize: d.smallText }}>
                {cv.languages.map((lang) => (
                  <div key={lang.id} className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-neutral-800">{lang.language}</span>
                    <span
                      className="rounded px-1.5 py-0.5 text-[0.8em] font-semibold"
                      style={{ backgroundColor: hexToRgba(accent, 0.12), color: accent }}
                    >
                      {labels.cefr[lang.level].code}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {secId === "certifications" && (
              <div className="space-y-2" style={{ fontSize: d.smallText }}>
                {cv.certifications.map((cert) => (
                  <div key={cert.id}>
                    <div className="font-semibold text-neutral-800">{cert.name}</div>
                    <div className="text-neutral-500">
                      {[cert.issuer, cert.date].filter(Boolean).join(" • ")}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {secId === "interests" && (
              <div className="flex flex-wrap gap-1.5" style={{ fontSize: d.smallText }}>
                {cv.interests.map((int) => (
                  <span
                    key={int.id}
                    className="rounded-md bg-white px-2 py-0.5 font-medium text-neutral-700 shadow-[0_0_0_1px_rgba(0,0,0,0.06)]"
                  >
                    {int.name}
                    {int.details ? ` · ${int.details}` : ""}
                  </span>
                ))}
              </div>
            )}
          </section>
        ))}
      </aside>

      {/* Right Main Column */}
      <main className="flex flex-col" style={{ padding: "14mm 12mm 14mm 10mm", gap: d.sectionGap }}>
        {/* Header */}
        <header className="border-b pb-3.5" style={{ borderColor: hexToRgba(accent, 0.2) }}>
          <h1
            className="font-extrabold tracking-tight text-neutral-950"
            style={{ fontSize: d.nameText, lineHeight: 1.1 }}
          >
            {getFullName(cv)}
          </h1>
          {cv.personal.jobTitle && (
            <p className="mt-1 font-semibold tracking-tight" style={{ fontSize: d.headingText, color: accent }}>
              {cv.personal.jobTitle}
            </p>
          )}
        </header>

        {mainSections.map((secId) => {
          const custom = findCustomSection(cv, secId);
          return (
            <section key={secId}>
              <h2
                className="cv-section-heading mb-2.5 flex items-center gap-2 font-bold uppercase tracking-[0.11em]"
                style={{ fontSize: d.headingText, color: accent }}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accent }} />
                {getResolvedSectionTitle(cv, secId)}
              </h2>

              {secId === "summary" && <p className="text-neutral-700">{cv.summary}</p>}

              {secId === "experience" && (
                <div
                  className="flex flex-col border-l-2 pl-4"
                  style={{ borderColor: hexToRgba(accent, 0.22), gap: d.itemGap }}
                >
                  {cv.experience.map((exp) => (
                    <article key={exp.id} className="cv-avoid-break relative">
                      <span
                        className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white"
                        style={{ backgroundColor: accent }}
                      />
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-bold text-neutral-900">{exp.role}</h3>
                        <span className="font-medium text-neutral-500" style={{ fontSize: d.smallText }}>
                          {formatDateRange(exp.startDate, exp.endDate, exp.current, cv.language)}
                        </span>
                      </div>
                      <div className="font-medium text-neutral-600" style={{ fontSize: d.smallText }}>
                        {[exp.company, exp.location].filter(Boolean).join(" — ")}
                      </div>
                      {splitLines(exp.description).length > 0 && (
                        <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-neutral-700">
                          {splitLines(exp.description).map((line, idx) => (
                            <li key={idx}>{line}</li>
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
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-bold text-neutral-900">{edu.degree}</h3>
                        <span className="font-medium text-neutral-500" style={{ fontSize: d.smallText }}>
                          {formatDateRange(edu.startDate, edu.endDate, edu.current, cv.language)}
                        </span>
                      </div>
                      <div className="font-medium text-neutral-600" style={{ fontSize: d.smallText }}>
                        {[edu.school, edu.location].filter(Boolean).join(" — ")}
                      </div>
                      {edu.details && <p className="mt-1 text-neutral-700">{edu.details}</p>}
                    </article>
                  ))}
                </div>
              )}

              {secId === "projects" && (
                <div className="flex flex-col" style={{ gap: d.itemGap }}>
                  {cv.projects.map((proj) => (
                    <article key={proj.id} className="cv-avoid-break">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-bold text-neutral-900">
                          {proj.name}
                          {proj.role ? <span className="font-normal text-neutral-500"> · {proj.role}</span> : null}
                        </h3>
                        <span className="text-neutral-500" style={{ fontSize: d.smallText }}>
                          {formatDateRange(proj.startDate, proj.endDate, false, cv.language)}
                        </span>
                      </div>
                      {proj.description && <p className="mt-0.5 text-neutral-700">{proj.description}</p>}
                      {proj.technologies && (
                        <p className="mt-0.5 font-medium" style={{ fontSize: d.smallText, color: accent }}>
                          {proj.technologies}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              )}

              {secId === "additional" && (
                <div className="space-y-1">
                  {cv.additional.map((a) => (
                    <div key={a.id} className="cv-avoid-break text-neutral-700">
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
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-bold text-neutral-900">{item.title}</h3>
                        <span className="text-neutral-500" style={{ fontSize: d.smallText }}>
                          {formatDateRange(item.startDate, item.endDate, item.current, cv.language)}
                        </span>
                      </div>
                      {(item.subtitle || item.location) && (
                        <div className="text-neutral-600" style={{ fontSize: d.smallText }}>
                          {[item.subtitle, item.location].filter(Boolean).join(" — ")}
                        </div>
                      )}
                      {splitLines(item.description).length > 0 && (
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-neutral-700">
                          {splitLines(item.description).map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </main>
    </div>
  );
}

/* =========================================================================
   2. MINIMALISTE — Swiss International Style grid (date left, content right)
   ========================================================================= */
export function MinimalistTemplate({ cv }: TemplateProps) {
  const d = getDensityConfig(cv);
  const accent = cv.design.accentColor || "#18181b";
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
      {/* Swiss Header */}
      <header className="border-b border-neutral-900 pb-4">
        <div className="flex items-end justify-between gap-6">
          <div>
            <h1
              className="font-light tracking-[-0.03em] text-neutral-950"
              style={{ fontSize: d.nameText, lineHeight: 1.05 }}
            >
              {cv.personal.firstName || getFullName(cv)}{" "}
              {cv.personal.lastName && <strong className="font-bold">{cv.personal.lastName}</strong>}
            </h1>
            {cv.personal.jobTitle && (
              <p className="mt-1.5 font-medium text-neutral-600" style={{ fontSize: d.headingText }}>
                {cv.personal.jobTitle}
              </p>
            )}
          </div>
          <div className="text-right text-neutral-600" style={{ fontSize: d.smallText }}>
            {contacts.slice(0, 4).map((c) => (
              <div key={c.key}>{c.value}</div>
            ))}
          </div>
        </div>
        {contacts.length > 4 && (
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-0.5 text-neutral-500" style={{ fontSize: d.smallText }}>
            {contacts.slice(4).map((c) => (
              <span key={c.key}>{c.value}</span>
            ))}
          </div>
        )}
      </header>

      {/* Swiss 24% / 76% Sections */}
      {visible.map((secId) => {
        const custom = findCustomSection(cv, secId);
        return (
          <section key={secId} className="grid grid-cols-[24%_76%] gap-4 border-b border-neutral-200 pb-3 last:border-b-0">
            <h2
              className="cv-section-heading pt-0.5 font-semibold uppercase tracking-[0.12em]"
              style={{ fontSize: d.smallText, color: accent }}
            >
              {getResolvedSectionTitle(cv, secId)}
            </h2>

            <div>
              {secId === "summary" && <p className="text-neutral-700">{cv.summary}</p>}

              {secId === "experience" && (
                <div className="flex flex-col" style={{ gap: d.itemGap }}>
                  {cv.experience.map((exp) => (
                    <article key={exp.id} className="cv-avoid-break">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-semibold text-neutral-950">
                          {exp.role}
                          {exp.company ? <span className="font-normal text-neutral-500"> — {exp.company}</span> : null}
                        </h3>
                        <span className="shrink-0 font-mono text-neutral-500" style={{ fontSize: d.smallText }}>
                          {formatDateRange(exp.startDate, exp.endDate, exp.current, cv.language)}
                        </span>
                      </div>
                      {exp.location && (
                        <div className="text-neutral-500" style={{ fontSize: d.smallText }}>
                          {exp.location}
                        </div>
                      )}
                      {splitLines(exp.description).length > 0 && (
                        <ul className="mt-1 space-y-0.5 text-neutral-700">
                          {splitLines(exp.description).map((line, i) => (
                            <li key={i} className="flex gap-2">
                              <span className="text-neutral-400">—</span>
                              <span>{line}</span>
                            </li>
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
                        <span className="shrink-0 font-mono text-neutral-500" style={{ fontSize: d.smallText }}>
                          {formatDateRange(edu.startDate, edu.endDate, edu.current, cv.language)}
                        </span>
                      </div>
                      <div className="text-neutral-600" style={{ fontSize: d.smallText }}>
                        {[edu.school, edu.location].filter(Boolean).join(", ")}
                      </div>
                      {edu.details && <p className="mt-0.5 text-neutral-600">{edu.details}</p>}
                    </article>
                  ))}
                </div>
              )}

              {secId === "skills" && (
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-neutral-800">
                  {cv.skills.map((sk, idx) => (
                    <span key={sk.id}>
                      {sk.name}
                      {cv.design.showSkillLevels ? (
                        <span className="text-neutral-400"> ({labels.skillLevels[sk.level]})</span>
                      ) : null}
                      {idx < cv.skills.length - 1 ? <span className="ml-3 text-neutral-300">·</span> : null}
                    </span>
                  ))}
                </div>
              )}

              {secId === "languages" && (
                <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                  {cv.languages.map((l) => (
                    <div key={l.id} className="flex justify-between">
                      <span className="font-medium text-neutral-900">{l.language}</span>
                      <span className="text-neutral-500">{labels.cefr[l.level].short}</span>
                    </div>
                  ))}
                </div>
              )}

              {secId === "projects" && (
                <div className="flex flex-col" style={{ gap: d.itemGap }}>
                  {cv.projects.map((p) => (
                    <article key={p.id} className="cv-avoid-break">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-semibold text-neutral-950">
                          {p.name}
                          {p.role ? <span className="font-normal text-neutral-500"> · {p.role}</span> : null}
                        </h3>
                        <span className="font-mono text-neutral-500" style={{ fontSize: d.smallText }}>
                          {formatDateRange(p.startDate, p.endDate, false, cv.language)}
                        </span>
                      </div>
                      {p.description && <p className="mt-0.5 text-neutral-700">{p.description}</p>}
                      {p.technologies && (
                        <p className="mt-0.5 font-mono text-neutral-500" style={{ fontSize: d.smallText }}>
                          {p.technologies}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              )}

              {secId === "certifications" && (
                <div className="space-y-1">
                  {cv.certifications.map((c) => (
                    <div key={c.id} className="flex justify-between gap-2">
                      <span className="font-medium text-neutral-900">
                        {c.name}
                        {c.issuer ? <span className="font-normal text-neutral-500"> — {c.issuer}</span> : null}
                      </span>
                      <span className="font-mono text-neutral-500" style={{ fontSize: d.smallText }}>
                        {c.date}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {secId === "interests" && (
                <p className="text-neutral-700">
                  {cv.interests.map((i) => (i.details ? `${i.name} (${i.details})` : i.name)).join("  ·  ")}
                </p>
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
                        <h3 className="font-semibold text-neutral-950">{item.title}</h3>
                        <span className="font-mono text-neutral-500" style={{ fontSize: d.smallText }}>
                          {formatDateRange(item.startDate, item.endDate, item.current, cv.language)}
                        </span>
                      </div>
                      {item.subtitle && <div className="text-neutral-500">{item.subtitle}</div>}
                      {item.description && <p className="mt-0.5 text-neutral-700">{item.description}</p>}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/* =========================================================================
   3. CRÉATIF — Expressive studio header + contrasting dark/accent right rail
   ========================================================================= */
export function CreativeTemplate({ cv }: TemplateProps) {
  const d = getDensityConfig(cv);
  const accent = cv.design.accentColor || "#0f766e";
  const labels = CV_LABELS[cv.language];
  const visible = getVisibleOrderedSections(cv);
  const rightKeys = new Set(["skills", "languages", "interests", "certifications"]);
  const rightSections = visible.filter((k) => rightKeys.has(k));
  const leftSections = visible.filter((k) => !rightKeys.has(k));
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
      {/* Bold Studio Header */}
      <header
        className="relative flex items-center justify-between gap-6 px-[13mm] py-[10mm] text-white"
        style={{ backgroundColor: "#111315" }}
      >
        <div
          className="absolute left-0 top-0 h-full w-2.5"
          style={{ backgroundColor: accent }}
        />
        <div className="pl-2">
          <h1
            className="font-bold tracking-tight text-white"
            style={{
              fontFamily: "var(--font-space-grotesk), sans-serif",
              fontSize: d.nameText,
              lineHeight: 1.08,
            }}
          >
            {getFullName(cv)}
          </h1>
          {cv.personal.jobTitle && (
            <p
              className="mt-1.5 inline-block rounded px-2 py-0.5 font-semibold tracking-wide text-white"
              style={{ backgroundColor: accent, fontSize: d.smallText }}
            >
              {cv.personal.jobTitle}
            </p>
          )}
          {contacts.length > 0 && (
            <div
              className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-neutral-300"
              style={{ fontSize: d.smallText }}
            >
              {contacts.slice(0, 5).map((c) => (
                <span key={c.key}>{c.value}</span>
              ))}
            </div>
          )}
        </div>
        {cv.design.showPhoto && cv.personal.photoDataUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cv.personal.photoDataUrl}
            alt={getFullName(cv)}
            className="h-24 w-24 shrink-0 rounded-2xl object-cover"
            style={{ border: `3px solid ${accent}` }}
          />
        )}
      </header>

      {/* Body Grid */}
      <div className="grid flex-1 grid-cols-[65%_35%]">
        {/* Main Left Narrative */}
        <main className="flex flex-col px-[11mm] py-[10mm]" style={{ gap: d.sectionGap }}>
          {leftSections.map((secId) => {
            const custom = findCustomSection(cv, secId);
            return (
              <section key={secId}>
                <h2
                  className="cv-section-heading mb-2.5 flex items-center gap-2 font-bold uppercase tracking-[0.08em]"
                  style={{
                    fontFamily: "var(--font-space-grotesk), sans-serif",
                    fontSize: d.headingText,
                    color: "#111315",
                  }}
                >
                  <span className="h-3.5 w-1 rounded-full" style={{ backgroundColor: accent }} />
                  {getResolvedSectionTitle(cv, secId)}
                </h2>

                {secId === "summary" && (
                  <p className="rounded-lg p-3 text-neutral-700" style={{ backgroundColor: hexToRgba(accent, 0.06) }}>
                    {cv.summary}
                  </p>
                )}

                {secId === "experience" && (
                  <div className="flex flex-col" style={{ gap: d.itemGap }}>
                    {cv.experience.map((exp) => (
                      <article key={exp.id} className="cv-avoid-break">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-bold text-neutral-950">{exp.role}</h3>
                          <span
                            className="rounded px-1.5 py-0.5 font-semibold"
                            style={{
                              fontSize: d.smallText,
                              backgroundColor: hexToRgba(accent, 0.1),
                              color: accent,
                            }}
                          >
                            {formatDateRange(exp.startDate, exp.endDate, exp.current, cv.language)}
                          </span>
                        </div>
                        <div className="font-medium text-neutral-500" style={{ fontSize: d.smallText }}>
                          {[exp.company, exp.location].filter(Boolean).join(" · ")}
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
                  <div className="flex flex-col" style={{ gap: d.itemGap }}>
                    {cv.education.map((edu) => (
                      <article key={edu.id} className="cv-avoid-break">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-bold text-neutral-950">{edu.degree}</h3>
                          <span className="text-neutral-500" style={{ fontSize: d.smallText }}>
                            {formatDateRange(edu.startDate, edu.endDate, edu.current, cv.language)}
                          </span>
                        </div>
                        <div className="text-neutral-600" style={{ fontSize: d.smallText }}>
                          {[edu.school, edu.location].filter(Boolean).join(" · ")}
                        </div>
                        {edu.details && <p className="mt-0.5 text-neutral-600">{edu.details}</p>}
                      </article>
                    ))}
                  </div>
                )}

                {secId === "projects" && (
                  <div className="grid grid-cols-1 gap-2.5">
                    {cv.projects.map((p) => (
                      <article
                        key={p.id}
                        className="cv-avoid-break rounded-lg border p-2.5"
                        style={{ borderColor: hexToRgba(accent, 0.25) }}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-bold text-neutral-950">{p.name}</h3>
                          <span className="text-neutral-500" style={{ fontSize: d.smallText }}>
                            {formatDateRange(p.startDate, p.endDate, false, cv.language)}
                          </span>
                        </div>
                        {p.description && <p className="mt-1 text-neutral-700">{p.description}</p>}
                        {p.technologies && (
                          <div className="mt-1.5 font-mono font-medium" style={{ fontSize: d.smallText, color: accent }}>
                            {p.technologies}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}

                {secId === "additional" && (
                  <div className="space-y-1 text-neutral-700">
                    {cv.additional.map((a) => (
                      <div key={a.id}>
                        {a.label && <strong className="text-neutral-900">{a.label} — </strong>}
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
                        {item.subtitle && <div className="text-neutral-500">{item.subtitle}</div>}
                        {item.description && <p className="mt-0.5 text-neutral-700">{item.description}</p>}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </main>

        {/* Right Tinted Studio Column */}
        <aside
          className="flex flex-col px-[8mm] py-[10mm]"
          style={{ backgroundColor: "#f6f7f8", gap: d.sectionGap }}
        >
          {rightSections.map((secId) => (
            <section key={secId} className="cv-avoid-break">
              <h2
                className="cv-section-heading mb-2.5 font-bold uppercase tracking-[0.1em]"
                style={{
                  fontFamily: "var(--font-space-grotesk), sans-serif",
                  fontSize: d.smallText,
                  color: accent,
                }}
              >
                {getResolvedSectionTitle(cv, secId)}
              </h2>

              {secId === "skills" && (
                <div className="space-y-2">
                  {cv.skills.map((sk) => (
                    <div key={sk.id} className="flex items-center justify-between gap-2">
                      <span className="font-medium text-neutral-800" style={{ fontSize: d.smallText }}>
                        {sk.name}
                      </span>
                      {cv.design.showSkillLevels && (
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((dot) => (
                            <span
                              key={dot}
                              className="h-2 w-2 rounded-full"
                              style={{
                                backgroundColor: dot <= sk.level ? accent : "#d4d4d8",
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {secId === "languages" && (
                <div className="space-y-2" style={{ fontSize: d.smallText }}>
                  {cv.languages.map((l) => (
                    <div key={l.id} className="rounded-md bg-white px-2.5 py-1.5 shadow-[0_0_0_1px_rgba(0,0,0,0.05)]">
                      <div className="font-semibold text-neutral-900">{l.language}</div>
                      <div style={{ color: accent }}>{labels.cefr[l.level].short}</div>
                    </div>
                  ))}
                </div>
              )}

              {secId === "certifications" && (
                <div className="space-y-2" style={{ fontSize: d.smallText }}>
                  {cv.certifications.map((c) => (
                    <div key={c.id}>
                      <div className="font-semibold text-neutral-900">{c.name}</div>
                      <div className="text-neutral-500">{[c.issuer, c.date].filter(Boolean).join(" · ")}</div>
                    </div>
                  ))}
                </div>
              )}

              {secId === "interests" && (
                <div className="flex flex-wrap gap-1.5" style={{ fontSize: d.smallText }}>
                  {cv.interests.map((i) => (
                    <span
                      key={i.id}
                      className="rounded-full px-2.5 py-0.5 font-medium"
                      style={{ backgroundColor: hexToRgba(accent, 0.12), color: accent }}
                    >
                      {i.name}
                    </span>
                  ))}
                </div>
              )}
            </section>
          ))}
        </aside>
      </div>
    </div>
  );
}

/* =========================================================================
   4. ÉTUDIANT — Fresh modular cards emphasizing Education, Projects & Skills
   ========================================================================= */
export function StudentTemplate({ cv }: TemplateProps) {
  const d = getDensityConfig(cv);
  const accent = cv.design.accentColor || "#2563eb";
  const labels = CV_LABELS[cv.language];
  const visible = getVisibleOrderedSections(cv);
  const sideKeys = new Set(["skills", "languages", "interests", "additional"]);
  const sideSections = visible.filter((k) => sideKeys.has(k));
  const mainSections = visible.filter((k) => !sideKeys.has(k));
  const contacts = getContactEntries(cv);

  return (
    <div
      className="cv-a4-sheet flex flex-col text-neutral-900"
      style={{
        fontFamily: "var(--font-jakarta), var(--font-inter), sans-serif",
        padding: "12mm 13mm",
        fontSize: d.bodyText,
        lineHeight: d.lineHeight,
        gap: d.sectionGap,
      }}
    >
      {/* Rounded Header Card */}
      <header
        className="flex items-center justify-between gap-5 rounded-2xl border p-5"
        style={{
          backgroundColor: hexToRgba(accent, 0.05),
          borderColor: hexToRgba(accent, 0.2),
        }}
      >
        <div className="flex items-center gap-4">
          {cv.design.showPhoto && cv.personal.photoDataUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cv.personal.photoDataUrl}
              alt={getFullName(cv)}
              className="h-20 w-20 rounded-2xl object-cover shadow-sm"
            />
          )}
          <div>
            <h1 className="font-extrabold tracking-tight text-neutral-950" style={{ fontSize: d.nameText, lineHeight: 1.1 }}>
              {getFullName(cv)}
            </h1>
            {cv.personal.jobTitle && (
              <p className="mt-1 font-semibold" style={{ fontSize: d.headingText, color: accent }}>
                {cv.personal.jobTitle}
              </p>
            )}
            <div className="mt-2.5 flex flex-wrap gap-1.5" style={{ fontSize: d.smallText }}>
              {contacts.slice(0, 5).map((c) => (
                <span
                  key={c.key}
                  className="rounded-full bg-white px-2.5 py-0.5 font-medium text-neutral-700 shadow-[0_0_0_1px_rgba(0,0,0,0.07)]"
                >
                  {c.value}
                </span>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main 2-column content */}
      <div className="grid flex-1 grid-cols-[34%_66%] gap-6">
        <aside className="flex flex-col" style={{ gap: d.sectionGap }}>
          {sideSections.map((secId) => (
            <section key={secId} className="cv-avoid-break rounded-xl bg-neutral-50 p-3.5">
              <h2
                className="cv-section-heading mb-2 font-bold uppercase tracking-[0.09em]"
                style={{ fontSize: d.smallText, color: accent }}
              >
                {getResolvedSectionTitle(cv, secId)}
              </h2>

              {secId === "skills" && (
                <div className="flex flex-wrap gap-1.5" style={{ fontSize: d.smallText }}>
                  {cv.skills.map((sk) => (
                    <span
                      key={sk.id}
                      className="rounded-lg bg-white px-2 py-1 font-medium text-neutral-800 shadow-[0_0_0_1px_rgba(0,0,0,0.07)]"
                    >
                      {sk.name}
                    </span>
                  ))}
                </div>
              )}

              {secId === "languages" && (
                <div className="space-y-1.5" style={{ fontSize: d.smallText }}>
                  {cv.languages.map((l) => (
                    <div key={l.id} className="flex items-center justify-between">
                      <span className="font-semibold text-neutral-800">{l.language}</span>
                      <span className="font-medium text-neutral-500">{labels.cefr[l.level].code}</span>
                    </div>
                  ))}
                </div>
              )}

              {secId === "interests" && (
                <ul className="space-y-1 text-neutral-700" style={{ fontSize: d.smallText }}>
                  {cv.interests.map((i) => (
                    <li key={i.id}>
                      <span className="font-medium text-neutral-900">{i.name}</span>
                      {i.details ? <span className="text-neutral-500"> — {i.details}</span> : null}
                    </li>
                  ))}
                </ul>
              )}

              {secId === "additional" && (
                <div className="space-y-1.5 text-neutral-700" style={{ fontSize: d.smallText }}>
                  {cv.additional.map((a) => (
                    <div key={a.id}>
                      {a.label && <strong className="block text-neutral-900">{a.label}</strong>}
                      <span>{a.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}
        </aside>

        <main className="flex flex-col" style={{ gap: d.sectionGap }}>
          {mainSections.map((secId) => {
            const custom = findCustomSection(cv, secId);
            return (
              <section key={secId}>
                <h2
                  className="cv-section-heading mb-2 border-b pb-1 font-bold uppercase tracking-[0.09em]"
                  style={{ fontSize: d.headingText, color: accent, borderColor: hexToRgba(accent, 0.2) }}
                >
                  {getResolvedSectionTitle(cv, secId)}
                </h2>

                {secId === "summary" && <p className="text-neutral-700">{cv.summary}</p>}

                {secId === "education" && (
                  <div className="flex flex-col" style={{ gap: d.itemGap }}>
                    {cv.education.map((edu) => (
                      <article key={edu.id} className="cv-avoid-break rounded-lg border border-neutral-200/80 p-2.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-bold text-neutral-950">{edu.degree}</h3>
                          <span className="font-medium text-neutral-500" style={{ fontSize: d.smallText }}>
                            {formatDateRange(edu.startDate, edu.endDate, edu.current, cv.language)}
                          </span>
                        </div>
                        <div className="font-medium" style={{ fontSize: d.smallText, color: accent }}>
                          {[edu.school, edu.location].filter(Boolean).join(" · ")}
                        </div>
                        {edu.details && <p className="mt-1 text-neutral-700">{edu.details}</p>}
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
                        {p.technologies && (
                          <div className="mt-1 text-neutral-500" style={{ fontSize: d.smallText }}>
                            {labels.technologies}: <span className="font-medium text-neutral-800">{p.technologies}</span>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}

                {secId === "experience" && (
                  <div className="flex flex-col" style={{ gap: d.itemGap }}>
                    {cv.experience.map((exp) => (
                      <article key={exp.id} className="cv-avoid-break">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-bold text-neutral-950">{exp.role}</h3>
                          <span className="text-neutral-500" style={{ fontSize: d.smallText }}>
                            {formatDateRange(exp.startDate, exp.endDate, exp.current, cv.language)}
                          </span>
                        </div>
                        <div className="text-neutral-600" style={{ fontSize: d.smallText }}>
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

                {secId === "certifications" && (
                  <div className="space-y-1">
                    {cv.certifications.map((c) => (
                      <div key={c.id} className="flex justify-between">
                        <span className="font-semibold text-neutral-900">
                          {c.name} {c.issuer ? `— ${c.issuer}` : ""}
                        </span>
                        <span className="text-neutral-500" style={{ fontSize: d.smallText }}>
                          {c.date}
                        </span>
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
                        {item.subtitle && <div className="text-neutral-500">{item.subtitle}</div>}
                        {item.description && <p className="mt-0.5 text-neutral-700">{item.description}</p>}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </main>
      </div>
    </div>
  );
}
