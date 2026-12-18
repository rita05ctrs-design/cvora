import type { CoreSectionId, CvDocument, CustomSection } from "@/types/cv";
import { CV_LABELS, getSectionHeading } from "@/lib/i18n/cvLabels";

export interface DensityConfig {
  pagePadding: string;
  sectionGap: string;
  itemGap: string;
  bodyText: string;
  smallText: string;
  headingText: string;
  nameText: string;
  lineHeight: string;
}

export function getDensityConfig(cv: CvDocument): DensityConfig {
  const scaleFactor =
    cv.design.fontScale === "sm" ? 0.92 : cv.design.fontScale === "lg" ? 1.08 : 1;

  const base =
    cv.design.density === "compact"
      ? {
          pagePadding: "11mm 13mm",
          sectionGap: "10px",
          itemGap: "6px",
          bodyPx: 9.5,
          smallPx: 8.5,
          headingPx: 10.5,
          namePx: 21,
          lineHeight: "1.36",
        }
      : cv.design.density === "spacious"
        ? {
            pagePadding: "17mm 18mm",
            sectionGap: "18px",
            itemGap: "11px",
            bodyPx: 10.5,
            smallPx: 9.2,
            headingPx: 12,
            namePx: 25,
            lineHeight: "1.52",
          }
        : {
            pagePadding: "14mm 15mm",
            sectionGap: "14px",
            itemGap: "8px",
            bodyPx: 10,
            smallPx: 8.8,
            headingPx: 11,
            namePx: 23,
            lineHeight: "1.44",
          };

  return {
    pagePadding: base.pagePadding,
    sectionGap: base.sectionGap,
    itemGap: base.itemGap,
    bodyText: `${(base.bodyPx * scaleFactor).toFixed(2)}pt`,
    smallText: `${(base.smallPx * scaleFactor).toFixed(2)}pt`,
    headingText: `${(base.headingPx * scaleFactor).toFixed(2)}pt`,
    nameText: `${(base.namePx * scaleFactor).toFixed(2)}pt`,
    lineHeight: base.lineHeight,
  };
}

export function splitLines(text: string): string[] {
  return (text || "")
    .split(/\r?\n/)
    .map((line) => line.replace(/^[•\-*▪]\s*/, "").trim())
    .filter(Boolean);
}

export function getFullName(cv: CvDocument): string {
  const name = `${cv.personal.firstName} ${cv.personal.lastName}`.trim();
  if (name) return name;
  const fallback: Record<string, string> = {
    fr: "Votre Prénom Nom",
    en: "Your Full Name",
    de: "Ihr Vor- und Nachname",
    lb: "Äre Virnumm a Familljennumm",
  };
  return fallback[cv.language] ?? "Votre Prénom Nom";
}

export function getLocationString(cv: CvDocument): string {
  return [cv.personal.city, cv.personal.country].map((s) => s.trim()).filter(Boolean).join(", ");
}

export function getContactEntries(cv: CvDocument): { key: string; label: string; value: string }[] {
  const labels = CV_LABELS[cv.language];
  const entries: { key: string; label: string; value: string }[] = [];
  const loc = getLocationString(cv);
  if (cv.personal.email.trim()) entries.push({ key: "email", label: labels.email, value: cv.personal.email.trim() });
  if (cv.personal.phone.trim()) entries.push({ key: "phone", label: labels.phone, value: cv.personal.phone.trim() });
  if (loc) entries.push({ key: "location", label: labels.location, value: loc });
  if (cv.personal.linkedin.trim()) entries.push({ key: "linkedin", label: labels.linkedin, value: cv.personal.linkedin.trim() });
  if (cv.personal.website.trim()) entries.push({ key: "website", label: labels.website, value: cv.personal.website.trim() });
  if (cv.personal.github.trim()) entries.push({ key: "github", label: labels.github, value: cv.personal.github.trim() });
  if (cv.personal.drivingLicense.trim())
    entries.push({ key: "license", label: labels.drivingLicense, value: cv.personal.drivingLicense.trim() });
  if (cv.personal.nationality.trim())
    entries.push({ key: "nationality", label: labels.nationality, value: cv.personal.nationality.trim() });
  if (cv.personal.availability.trim())
    entries.push({ key: "availability", label: labels.availability, value: cv.personal.availability.trim() });
  return entries;
}

export function findCustomSection(cv: CvDocument, sectionId: string): CustomSection | undefined {
  return cv.customSections.find((cs) => cs.id === sectionId);
}

export function hasSectionContent(cv: CvDocument, sectionId: string): boolean {
  if (cv.hiddenSections.includes(sectionId)) return false;
  switch (sectionId as CoreSectionId) {
    case "summary":
      return cv.summary.trim().length > 0;
    case "experience":
      return cv.experience.length > 0;
    case "education":
      return cv.education.length > 0;
    case "skills":
      return cv.skills.length > 0;
    case "languages":
      return cv.languages.length > 0;
    case "projects":
      return cv.projects.length > 0;
    case "certifications":
      return cv.certifications.length > 0;
    case "interests":
      return cv.interests.length > 0;
    case "additional":
      return cv.additional.length > 0;
    default: {
      const custom = findCustomSection(cv, sectionId);
      return Boolean(custom && custom.items.length > 0);
    }
  }
}

export function getVisibleOrderedSections(cv: CvDocument): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const id of cv.sectionOrder) {
    if (!seen.has(id) && hasSectionContent(cv, id)) {
      ordered.push(id);
      seen.add(id);
    }
  }
  for (const cs of cv.customSections) {
    if (!seen.has(cs.id) && hasSectionContent(cv, cs.id)) {
      ordered.push(cs.id);
      seen.add(cs.id);
    }
  }
  return ordered;
}

export function getResolvedSectionTitle(cv: CvDocument, sectionId: string): string {
  const custom = findCustomSection(cv, sectionId);
  if (custom) return custom.title;
  return getSectionHeading(sectionId, cv.language, cv.sectionTitles[sectionId]);
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = (hex || "#1d4ed8").replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) || 29;
  const g = parseInt(full.slice(2, 4), 16) || 78;
  const b = parseInt(full.slice(4, 6), 16) || 216;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
