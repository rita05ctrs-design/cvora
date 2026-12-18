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
   9. PREMIER EMPLOI — Potential-forward layout built for entry-level & career changers
   ========================================================================= */
export function FirstJobTemplate({ cv }: TemplateProps) {
  const d = getDensityConfig(cv);
  const accent = cv.design.accentColor || "#0d9488";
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
      {/* Welcoming Left-Accented Header */}
      <header className="flex items-center justify-between gap-5 border-l-4 pl-4" style={{ borderColor: accent }}>
        <div>
          <h1 className="font-extrabold tracking-tight text-neutral-950" style={{ fontSize: d.nameText, lineHeight: 1.1 }}>
            {getFullName(cv)}
          </h1>
          {cv.personal.jobTitle && (
            <p className="mt-1 font-semibold" style={{ fontSize: d.headingText, color: accent }}>
              {cv.personal.jobTitle}
            </p>
          )}
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-neutral-600" style={{ fontSize: d.smallText }}>
            {contacts.slice(0, 6).map((c) => (
              <span key={c.key}>{c.value}</span>
            ))}
          </div>
        </div>
        {cv.design.showPhoto && cv.personal.photoDataUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cv.personal.photoDataUrl}
            alt={getFullName(cv)}
            className="h-20 w-20 shrink-0 rounded-full object-cover"
            style={{ border: `2px solid ${accent}` }}
          />
        )}
      </header>

      {visible.map((secId) => {
        const custom = findCustomSection(cv, secId);
        return (
          <section key={secId}>
            <h2
              className="cv-section-heading mb-2 flex items-center gap-2 font-bold uppercase tracking-[0.09em]"
              style={{ fontSize: d.smallText, color: accent }}
            >
              <span>{getResolvedSectionTitle(cv, secId)}</span>
              <span className="h-px flex-1" style={{ backgroundColor: hexToRgba(accent, 0.25) }} />
            </h2>

            {secId === "summary" && (
              <div
                className="rounded-xl p-3.5 text-neutral-800"
                style={{ backgroundColor: hexToRgba(accent, 0.06) }}
              >
                {cv.summary}
              </div>
            )}

            {secId === "skills" && (
              <div className="flex flex-wrap gap-2">
                {cv.skills.map((sk) => (
                  <span
                    key={sk.id}
                    className="rounded-lg border px-2.5 py-1 font-semibold"
                    style={{
                      fontSize: d.smallText,
                      borderColor: hexToRgba(accent, 0.3),
                      backgroundColor: hexToRgba(accent, 0.05),
                      color: "#111827",
                    }}
                  >
                    {sk.name}
                    {cv.design.showSkillLevels && (
                      <span className="ml-1.5 font-normal text-neutral-500">· {labels.skillLevels[sk.level]}</span>
                    )}
                  </span>
                ))}
              </div>
            )}

            {secId === "education" && (
              <div className="flex flex-col" style={{ gap: d.itemGap }}>
                {cv.education.map((edu) => (
                  <article key={edu.id} className="cv-avoid-break rounded-lg bg-neutral-50/90 p-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-bold text-neutral-950">{edu.degree}</h3>
                      <span className="font-semibold" style={{ fontSize: d.smallText, color: accent }}>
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
              <div className="grid grid-cols-1 gap-2">
                {cv.projects.map((p) => (
                  <article key={p.id} className="cv-avoid-break rounded-lg border border-neutral-200 p-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-bold text-neutral-950">
                        {p.name}
                        {p.role ? <span className="font-normal text-neutral-500"> · {p.role}</span> : null}
                      </h3>
                      <span className="text-neutral-500" style={{ fontSize: d.smallText }}>
                        {formatDateRange(p.startDate, p.endDate, false, cv.language)}
                      </span>
                    </div>
                    {p.description && <p className="mt-0.5 text-neutral-700">{p.description}</p>}
                    {p.technologies && (
                      <div className="mt-1 font-medium" style={{ fontSize: d.smallText, color: accent }}>
                        {p.technologies}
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
                    <div className="font-medium text-neutral-600" style={{ fontSize: d.smallText }}>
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

            {secId === "languages" && (
              <div className="grid grid-cols-2 gap-2" style={{ fontSize: d.smallText }}>
                {cv.languages.map((l) => (
                  <div key={l.id} className="flex items-center justify-between rounded-md bg-neutral-50 px-3 py-1.5">
                    <span className="font-semibold text-neutral-900">{l.language}</span>
                    <span className="font-semibold" style={{ color: accent }}>
                      {labels.cefr[l.level].short}
                    </span>
                  </div>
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
              <div className="flex flex-wrap gap-2" style={{ fontSize: d.smallText }}>
                {cv.interests.map((i) => (
                  <span key={i.id} className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-neutral-700">
                    {i.name}{i.details ? ` (${i.details})` : ""}
                  </span>
                ))}
              </div>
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

/* =========================================================================
   10. ACADÉMIQUE — Scholarly serif CV with left-margin chronological dates
   ========================================================================= */
export function AcademicTemplate({ cv }: TemplateProps) {
  const d = getDensityConfig(cv);
  const accent = cv.design.accentColor || "#374151";
  const labels = CV_LABELS[cv.language];
  const visible = getVisibleOrderedSections(cv);
  const contacts = getContactEntries(cv);

  return (
    <div
      className="cv-a4-sheet flex flex-col text-neutral-900"
      style={{
        fontFamily: "var(--font-merriweather), Georgia, serif",
        padding: d.pagePadding,
        fontSize: d.bodyText,
        lineHeight: d.lineHeight,
        gap: d.sectionGap,
      }}
    >
      <header className="border-b-2 border-neutral-800 pb-3.5 text-center">
        <h1 className="font-bold tracking-tight text-neutral-950" style={{ fontSize: d.nameText, lineHeight: 1.15 }}>
          {getFullName(cv)}
        </h1>
        {cv.personal.jobTitle && (
          <p className="mt-1 text-neutral-700" style={{ fontSize: d.headingText }}>
            {cv.personal.jobTitle}
          </p>
        )}
        <p className="mt-2 text-neutral-600" style={{ fontSize: d.smallText }}>
          {contacts.slice(0, 6).map((c) => c.value).join("  |  ")}
        </p>
      </header>

      {visible.map((secId) => {
        const custom = findCustomSection(cv, secId);
        return (
          <section key={secId}>
            <h2
              className="cv-section-heading mb-2.5 border-b border-neutral-400 pb-0.5 font-bold uppercase tracking-[0.08em]"
              style={{ fontSize: d.smallText, color: accent }}
            >
              {getResolvedSectionTitle(cv, secId)}
            </h2>

            {secId === "summary" && <p className="text-neutral-800">{cv.summary}</p>}

            {secId === "education" && (
              <div className="flex flex-col" style={{ gap: d.itemGap }}>
                {cv.education.map((edu) => (
                  <article key={edu.id} className="cv-avoid-break grid grid-cols-[20%_80%] gap-3">
                    <div className="text-neutral-600" style={{ fontSize: d.smallText }}>
                      {formatDateRange(edu.startDate, edu.endDate, edu.current, cv.language)}
                    </div>
                    <div>
                      <h3 className="font-bold text-neutral-950">{edu.degree}</h3>
                      <div className="italic text-neutral-700" style={{ fontSize: d.smallText }}>
                        {[edu.school, edu.location].filter(Boolean).join(", ")}
                      </div>
                      {edu.details && <p className="mt-0.5 text-neutral-700">{edu.details}</p>}
                    </div>
                  </article>
                ))}
              </div>
            )}

            {secId === "experience" && (
              <div className="flex flex-col" style={{ gap: d.itemGap }}>
                {cv.experience.map((exp) => (
                  <article key={exp.id} className="cv-avoid-break grid grid-cols-[20%_80%] gap-3">
                    <div className="text-neutral-600" style={{ fontSize: d.smallText }}>
                      {formatDateRange(exp.startDate, exp.endDate, exp.current, cv.language)}
                    </div>
                    <div>
                      <h3 className="font-bold text-neutral-950">{exp.role}</h3>
                      <div className="italic text-neutral-700" style={{ fontSize: d.smallText }}>
                        {[exp.company, exp.location].filter(Boolean).join(", ")}
                      </div>
                      {splitLines(exp.description).length > 0 && (
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-neutral-800">
                          {splitLines(exp.description).map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}

            {secId === "projects" && (
              <div className="flex flex-col" style={{ gap: d.itemGap }}>
                {cv.projects.map((p) => (
                  <article key={p.id} className="cv-avoid-break grid grid-cols-[20%_80%] gap-3">
                    <div className="text-neutral-600" style={{ fontSize: d.smallText }}>
                      {formatDateRange(p.startDate, p.endDate, false, cv.language)}
                    </div>
                    <div>
                      <h3 className="font-bold text-neutral-950">{p.name}</h3>
                      {p.role && <div className="italic text-neutral-600" style={{ fontSize: d.smallText }}>{p.role}</div>}
                      {p.description && <p className="mt-0.5 text-neutral-800">{p.description}</p>}
                    </div>
                  </article>
                ))}
              </div>
            )}

            {secId === "certifications" && (
              <div className="flex flex-col gap-1.5">
                {cv.certifications.map((c) => (
                  <div key={c.id} className="grid grid-cols-[20%_80%] gap-3">
                    <div className="text-neutral-600" style={{ fontSize: d.smallText }}>{c.date}</div>
                    <div>
                      <strong className="text-neutral-950">{c.name}</strong>
                      {c.issuer ? `, ${c.issuer}` : ""}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {secId === "skills" && (
              <p className="text-neutral-800">{cv.skills.map((s) => s.name).join("; ")}.</p>
            )}

            {secId === "languages" && (
              <div className="space-y-1">
                {cv.languages.map((l) => (
                  <div key={l.id} className="grid grid-cols-[20%_80%] gap-3">
                    <div className="font-bold text-neutral-900">{l.language}</div>
                    <div className="text-neutral-700">
                      {labels.cefr[l.level].label}
                      {l.details ? ` (${l.details})` : ""}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {secId === "interests" && (
              <p className="text-neutral-800">{cv.interests.map((i) => i.name).join(", ")}.</p>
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
                  <article key={item.id} className="cv-avoid-break grid grid-cols-[20%_80%] gap-3">
                    <div className="text-neutral-600" style={{ fontSize: d.smallText }}>
                      {formatDateRange(item.startDate, item.endDate, item.current, cv.language)}
                    </div>
                    <div>
                      <h3 className="font-bold text-neutral-950">{item.title}</h3>
                      {item.subtitle && <div className="italic text-neutral-700">{item.subtitle}</div>}
                      {item.description && <p className="mt-0.5 text-neutral-800">{item.description}</p>}
                    </div>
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
   11. INSPIRÉ EUROPASS — Institutional European 26%/74% grid + CEFR table
   ========================================================================= */
export function EuropassTemplate({ cv }: TemplateProps) {
  const d = getDensityConfig(cv);
  const accent = cv.design.accentColor || "#0e4d92";
  const labels = CV_LABELS[cv.language];
  const visible = getVisibleOrderedSections(cv);
  const contacts = getContactEntries(cv);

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
      {/* Institutional Personal Info Block */}
      <header className="grid grid-cols-[27%_73%] gap-4 border-b-2 pb-4" style={{ borderColor: accent }}>
        <div className="flex flex-col items-end justify-between text-right">
          <div className="font-bold uppercase tracking-[0.08em]" style={{ fontSize: d.smallText, color: accent }}>
            {labels.personalInfo}
          </div>
          {cv.design.showPhoto && cv.personal.photoDataUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cv.personal.photoDataUrl}
              alt={getFullName(cv)}
              className="mt-2 h-24 w-20 rounded-sm border object-cover"
              style={{ borderColor: hexToRgba(accent, 0.35) }}
            />
          )}
        </div>

        <div>
          <h1 className="font-bold text-neutral-950" style={{ fontSize: d.nameText, lineHeight: 1.1 }}>
            {getFullName(cv)}
          </h1>
          {cv.personal.jobTitle && (
            <p className="mt-0.5 font-semibold" style={{ fontSize: d.headingText, color: accent }}>
              {cv.personal.jobTitle}
            </p>
          )}
          <div className="mt-2.5 grid grid-cols-1 gap-y-0.5" style={{ fontSize: d.smallText }}>
            {contacts.map((c) => (
              <div key={c.key} className="flex gap-2">
                <span className="min-w-[92px] font-semibold text-neutral-500">{c.label}:</span>
                <span className="text-neutral-800">{c.value}</span>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Europass Section Rows */}
      {visible.map((secId) => {
        const custom = findCustomSection(cv, secId);
        return (
          <section key={secId} className="flex flex-col gap-2">
            {/* Section Divider Header */}
            <div className="cv-section-heading grid grid-cols-[27%_73%] items-center gap-4">
              <h2
                className="text-right font-bold uppercase tracking-[0.06em]"
                style={{ fontSize: d.smallText, color: accent }}
              >
                {getResolvedSectionTitle(cv, secId)}
              </h2>
              <div className="h-[1.5px] w-full" style={{ backgroundColor: hexToRgba(accent, 0.35) }} />
            </div>

            {secId === "summary" && (
              <div className="grid grid-cols-[27%_73%] gap-4">
                <div />
                <p className="text-neutral-800">{cv.summary}</p>
              </div>
            )}

            {secId === "experience" &&
              cv.experience.map((exp) => (
                <article key={exp.id} className="cv-avoid-break grid grid-cols-[27%_73%] gap-4">
                  <div className="text-right font-semibold" style={{ fontSize: d.smallText, color: accent }}>
                    {formatDateRange(exp.startDate, exp.endDate, exp.current, cv.language)}
                  </div>
                  <div>
                    <h3 className="font-bold text-neutral-950">{exp.role}</h3>
                    <div className="font-medium text-neutral-600" style={{ fontSize: d.smallText }}>
                      {[exp.company, exp.location].filter(Boolean).join(" — ")}
                    </div>
                    {splitLines(exp.description).length > 0 && (
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-neutral-700">
                        {splitLines(exp.description).map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              ))}

            {secId === "education" &&
              cv.education.map((edu) => (
                <article key={edu.id} className="cv-avoid-break grid grid-cols-[27%_73%] gap-4">
                  <div className="text-right font-semibold" style={{ fontSize: d.smallText, color: accent }}>
                    {formatDateRange(edu.startDate, edu.endDate, edu.current, cv.language)}
                  </div>
                  <div>
                    <h3 className="font-bold text-neutral-950">{edu.degree}</h3>
                    <div className="font-medium text-neutral-600" style={{ fontSize: d.smallText }}>
                      {[edu.school, edu.location].filter(Boolean).join(" — ")}
                    </div>
                    {edu.details && <p className="mt-0.5 text-neutral-700">{edu.details}</p>}
                  </div>
                </article>
              ))}

            {secId === "languages" && (
              <div className="grid grid-cols-[27%_73%] gap-4">
                <div />
                <table className="w-full border-collapse text-left" style={{ fontSize: d.smallText }}>
                  <thead>
                    <tr style={{ backgroundColor: hexToRgba(accent, 0.08) }}>
                      <th className="border border-neutral-300 px-2.5 py-1 font-bold" style={{ color: accent }}>
                        {labels.europassLanguageHeader.language}
                      </th>
                      <th className="border border-neutral-300 px-2.5 py-1 font-bold" style={{ color: accent }}>
                        {labels.europassLanguageHeader.level}
                      </th>
                      <th className="border border-neutral-300 px-2.5 py-1 font-bold" style={{ color: accent }}>
                        {labels.europassLanguageHeader.details}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {cv.languages.map((l) => (
                      <tr key={l.id}>
                        <td className="border border-neutral-300 px-2.5 py-1 font-semibold text-neutral-900">
                          {l.language}
                        </td>
                        <td className="border border-neutral-300 px-2.5 py-1 text-neutral-800">
                          {labels.cefr[l.level].label}
                        </td>
                        <td className="border border-neutral-300 px-2.5 py-1 text-neutral-600">
                          {l.details || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {secId === "skills" && (
              <div className="grid grid-cols-[27%_73%] gap-4">
                <div />
                <div className="flex flex-wrap gap-1.5" style={{ fontSize: d.smallText }}>
                  {cv.skills.map((sk) => (
                    <span
                      key={sk.id}
                      className="rounded-sm border px-2 py-0.5 text-neutral-800"
                      style={{ borderColor: hexToRgba(accent, 0.3) }}
                    >
                      {sk.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {secId === "projects" &&
              cv.projects.map((p) => (
                <article key={p.id} className="cv-avoid-break grid grid-cols-[27%_73%] gap-4">
                  <div className="text-right font-semibold" style={{ fontSize: d.smallText, color: accent }}>
                    {formatDateRange(p.startDate, p.endDate, false, cv.language)}
                  </div>
                  <div>
                    <h3 className="font-bold text-neutral-950">{p.name}</h3>
                    {p.description && <p className="text-neutral-700">{p.description}</p>}
                  </div>
                </article>
              ))}

            {secId === "certifications" &&
              cv.certifications.map((c) => (
                <div key={c.id} className="grid grid-cols-[27%_73%] gap-4">
                  <div className="text-right font-semibold" style={{ fontSize: d.smallText, color: accent }}>
                    {c.date}
                  </div>
                  <div>
                    <strong className="text-neutral-950">{c.name}</strong>
                    {c.issuer ? ` — ${c.issuer}` : ""}
                  </div>
                </div>
              ))}

            {secId === "interests" && (
              <div className="grid grid-cols-[27%_73%] gap-4">
                <div />
                <p className="text-neutral-800">{cv.interests.map((i) => i.name).join(" • ")}</p>
              </div>
            )}

            {secId === "additional" &&
              cv.additional.map((a) => (
                <div key={a.id} className="grid grid-cols-[27%_73%] gap-4">
                  <div className="text-right font-semibold text-neutral-600" style={{ fontSize: d.smallText }}>
                    {a.label}
                  </div>
                  <div className="text-neutral-800">{a.value}</div>
                </div>
              ))}

            {custom &&
              custom.items.map((item) => (
                <article key={item.id} className="cv-avoid-break grid grid-cols-[27%_73%] gap-4">
                  <div className="text-right font-semibold" style={{ fontSize: d.smallText, color: accent }}>
                    {formatDateRange(item.startDate, item.endDate, item.current, cv.language)}
                  </div>
                  <div>
                    <h3 className="font-bold text-neutral-950">{item.title}</h3>
                    {item.subtitle && <div className="text-neutral-600">{item.subtitle}</div>}
                    {item.description && <p className="text-neutral-700">{item.description}</p>}
                  </div>
                </article>
              ))}
          </section>
        );
      })}
    </div>
  );
}

/* =========================================================================
   12. COMPATIBLE ATS — Strict linear single-column, zero parser hazards
   ========================================================================= */
export function AtsTemplate({ cv }: TemplateProps) {
  const d = getDensityConfig(cv);
  const accent = cv.design.accentColor || "#111827";
  const labels = CV_LABELS[cv.language];
  const visible = getVisibleOrderedSections(cv);
  const contacts = getContactEntries(cv);

  return (
    <div
      className="cv-a4-sheet flex flex-col text-black"
      style={{
        fontFamily: "var(--font-inter), Arial, Helvetica, sans-serif",
        padding: d.pagePadding,
        fontSize: d.bodyText,
        lineHeight: d.lineHeight,
        gap: d.sectionGap,
      }}
    >
      {/* Pure Linear Plain-Text Friendly Header */}
      <header className="border-b border-neutral-800 pb-3">
        <h1 className="font-bold text-black" style={{ fontSize: d.nameText, lineHeight: 1.15 }}>
          {getFullName(cv)}
        </h1>
        {cv.personal.jobTitle && (
          <p className="mt-0.5 font-semibold text-neutral-800" style={{ fontSize: d.headingText }}>
            {cv.personal.jobTitle}
          </p>
        )}
        {contacts.length > 0 && (
          <p className="mt-1.5 text-neutral-700" style={{ fontSize: d.smallText }}>
            {contacts.map((c) => c.value).join("  |  ")}
          </p>
        )}
      </header>

      {visible.map((secId) => {
        const custom = findCustomSection(cv, secId);
        return (
          <section key={secId}>
            <h2
              className="cv-section-heading mb-1.5 border-b pb-0.5 font-bold uppercase tracking-[0.06em]"
              style={{ fontSize: d.headingText, color: accent, borderColor: "#9ca3af" }}
            >
              {getResolvedSectionTitle(cv, secId)}
            </h2>

            {secId === "summary" && <p className="text-neutral-900">{cv.summary}</p>}

            {secId === "experience" && (
              <div className="flex flex-col" style={{ gap: d.itemGap }}>
                {cv.experience.map((exp) => (
                  <article key={exp.id} className="cv-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-bold text-black">
                        {exp.role}
                        {exp.company ? ` — ${exp.company}` : ""}
                      </h3>
                      <span className="shrink-0 text-neutral-700" style={{ fontSize: d.smallText }}>
                        {formatDateRange(exp.startDate, exp.endDate, exp.current, cv.language)}
                      </span>
                    </div>
                    {exp.location && (
                      <div className="text-neutral-600" style={{ fontSize: d.smallText }}>
                        {exp.location}
                      </div>
                    )}
                    {splitLines(exp.description).length > 0 && (
                      <ul className="mt-1 list-disc space-y-0.5 pl-5 text-neutral-900">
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
                      <h3 className="font-bold text-black">
                        {edu.degree}
                        {edu.school ? ` — ${edu.school}` : ""}
                      </h3>
                      <span className="shrink-0 text-neutral-700" style={{ fontSize: d.smallText }}>
                        {formatDateRange(edu.startDate, edu.endDate, edu.current, cv.language)}
                      </span>
                    </div>
                    {edu.location && (
                      <div className="text-neutral-600" style={{ fontSize: d.smallText }}>{edu.location}</div>
                    )}
                    {edu.details && <p className="mt-0.5 text-neutral-800">{edu.details}</p>}
                  </article>
                ))}
              </div>
            )}

            {secId === "skills" && (
              <p className="text-neutral-900">{cv.skills.map((s) => s.name).join(", ")}</p>
            )}

            {secId === "languages" && (
              <p className="text-neutral-900">
                {cv.languages
                  .map((l) => `${l.language} (${labels.cefr[l.level].short}${l.details ? `, ${l.details}` : ""})`)
                  .join(" • ")}
              </p>
            )}

            {secId === "projects" && (
              <div className="flex flex-col" style={{ gap: d.itemGap }}>
                {cv.projects.map((p) => (
                  <article key={p.id} className="cv-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-bold text-black">
                        {p.name}
                        {p.role ? ` (${p.role})` : ""}
                      </h3>
                      <span className="text-neutral-700" style={{ fontSize: d.smallText }}>
                        {formatDateRange(p.startDate, p.endDate, false, cv.language)}
                      </span>
                    </div>
                    {p.description && <p className="text-neutral-900">{p.description}</p>}
                    {p.technologies && (
                      <p className="text-neutral-700" style={{ fontSize: d.smallText }}>
                        {labels.technologies}: {p.technologies}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}

            {secId === "certifications" && (
              <ul className="list-disc space-y-0.5 pl-5 text-neutral-900">
                {cv.certifications.map((c) => (
                  <li key={c.id}>
                    <strong>{c.name}</strong>
                    {c.issuer ? ` — ${c.issuer}` : ""}
                    {c.date ? ` (${c.date})` : ""}
                  </li>
                ))}
              </ul>
            )}

            {secId === "interests" && (
              <p className="text-neutral-900">
                {cv.interests.map((i) => (i.details ? `${i.name} (${i.details})` : i.name)).join(", ")}
              </p>
            )}

            {secId === "additional" && (
              <ul className="list-disc space-y-0.5 pl-5 text-neutral-900">
                {cv.additional.map((a) => (
                  <li key={a.id}>
                    {a.label && <strong>{a.label}: </strong>}
                    {a.value}
                  </li>
                ))}
              </ul>
            )}

            {custom && (
              <div className="flex flex-col" style={{ gap: d.itemGap }}>
                {custom.items.map((item) => (
                  <article key={item.id} className="cv-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-bold text-black">
                        {item.title}
                        {item.subtitle ? ` — ${item.subtitle}` : ""}
                      </h3>
                      <span className="text-neutral-700" style={{ fontSize: d.smallText }}>
                        {formatDateRange(item.startDate, item.endDate, item.current, cv.language)}
                      </span>
                    </div>
                    {item.description && <p className="text-neutral-900">{item.description}</p>}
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
