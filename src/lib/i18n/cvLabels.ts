import type { CefrLevel, CoreSectionId, SupportedLocale } from "@/types/cv";

export interface CvDocumentLabels {
  sections: Record<CoreSectionId, string>;
  present: string;
  contact: string;
  personalInfo: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  drivingLicense: string;
  nationality: string;
  availability: string;
  technologies: string;
  cefr: Record<CefrLevel, { code: string; label: string; short: string }>;
  skillLevels: Record<1 | 2 | 3 | 4 | 5, string>;
  europassLanguageHeader: {
    language: string;
    level: string;
    details: string;
  };
}

export const CV_LABELS: Record<SupportedLocale, CvDocumentLabels> = {
  fr: {
    sections: {
      summary: "Profil professionnel",
      experience: "Expériences professionnelles",
      education: "Formation et diplômes",
      skills: "Compétences",
      languages: "Langues",
      projects: "Projets personnels",
      certifications: "Certifications",
      interests: "Centres d'intérêt",
      additional: "Informations complémentaires",
    },
    present: "Présent",
    contact: "Coordonnées",
    personalInfo: "Informations personnelles",
    email: "E-mail",
    phone: "Téléphone",
    location: "Adresse",
    website: "Site web",
    linkedin: "LinkedIn",
    github: "GitHub",
    drivingLicense: "Permis de conduire",
    nationality: "Nationalité",
    availability: "Disponibilité",
    technologies: "Technologies",
    cefr: {
      A1: { code: "A1", label: "Débutant (A1)", short: "A1 — Débutant" },
      A2: { code: "A2", label: "Élémentaire (A2)", short: "A2 — Élémentaire" },
      B1: { code: "B1", label: "Intermédiaire (B1)", short: "B1 — Intermédiaire" },
      B2: { code: "B2", label: "Intermédiaire avancé (B2)", short: "B2 — Courant" },
      C1: { code: "C1", label: "Avancé / Autonome (C1)", short: "C1 — Avancé" },
      C2: { code: "C2", label: "Maîtrise / Bilingue (C2)", short: "C2 — Maîtrise" },
      native: { code: "Natif", label: "Langue maternelle", short: "Langue maternelle" },
    },
    skillLevels: {
      1: "Notions",
      2: "Intermédiaire",
      3: "Opérationnel",
      4: "Avancé",
      5: "Expert",
    },
    europassLanguageHeader: {
      language: "Langue",
      level: "Niveau CECRL",
      details: "Précisions / Certifications",
    },
  },
  en: {
    sections: {
      summary: "Professional Summary",
      experience: "Work Experience",
      education: "Education",
      skills: "Skills",
      languages: "Languages",
      projects: "Projects",
      certifications: "Certifications",
      interests: "Interests",
      additional: "Additional Information",
    },
    present: "Present",
    contact: "Contact",
    personalInfo: "Personal Information",
    email: "Email",
    phone: "Phone",
    location: "Location",
    website: "Website",
    linkedin: "LinkedIn",
    github: "GitHub",
    drivingLicense: "Driver's License",
    nationality: "Nationality",
    availability: "Availability",
    technologies: "Technologies",
    cefr: {
      A1: { code: "A1", label: "Beginner (A1)", short: "A1 — Beginner" },
      A2: { code: "A2", label: "Elementary (A2)", short: "A2 — Elementary" },
      B1: { code: "B1", label: "Intermediate (B1)", short: "B1 — Intermediate" },
      B2: { code: "B2", label: "Upper Intermediate (B2)", short: "B2 — Fluent" },
      C1: { code: "C1", label: "Advanced (C1)", short: "C1 — Advanced" },
      C2: { code: "C2", label: "Proficient (C2)", short: "C2 — Proficient" },
      native: { code: "Native", label: "Native / Bilingual", short: "Native" },
    },
    skillLevels: {
      1: "Basic",
      2: "Intermediate",
      3: "Proficient",
      4: "Advanced",
      5: "Expert",
    },
    europassLanguageHeader: {
      language: "Language",
      level: "CEFR Level",
      details: "Details / Certificates",
    },
  },
  de: {
    sections: {
      summary: "Berufsprofil",
      experience: "Berufserfahrung",
      education: "Ausbildung & Studium",
      skills: "Kompetenzen",
      languages: "Sprachen",
      projects: "Projekte",
      certifications: "Zertifikate",
      interests: "Interessen",
      additional: "Weitere Angaben",
    },
    present: "Heute",
    contact: "Kontakt",
    personalInfo: "Persönliche Angaben",
    email: "E-Mail",
    phone: "Telefon",
    location: "Wohnort",
    website: "Webseite",
    linkedin: "LinkedIn",
    github: "GitHub",
    drivingLicense: "Führerschein",
    nationality: "Staatsangehörigkeit",
    availability: "Verfügbarkeit",
    technologies: "Technologien",
    cefr: {
      A1: { code: "A1", label: "Anfänger (A1)", short: "A1 — Grundkenntnisse" },
      A2: { code: "A2", label: "Grundlagen (A2)", short: "A2 — Grundlagen" },
      B1: { code: "B1", label: "Fortgeschritten (B1)", short: "B1 — Gut" },
      B2: { code: "B2", label: "Selbstständig (B2)", short: "B2 — Fließend" },
      C1: { code: "C1", label: "Fachkundig (C1)", short: "C1 — Verhandlungssicher" },
      C2: { code: "C2", label: "Annähernd muttersprachlich (C2)", short: "C2 — Fließend" },
      native: { code: "Muttersprache", label: "Muttersprache", short: "Muttersprache" },
    },
    skillLevels: {
      1: "Grundkenntnisse",
      2: "Erweitert",
      3: "Sicher",
      4: "Sehr gut",
      5: "Experte",
    },
    europassLanguageHeader: {
      language: "Sprache",
      level: "GER-Niveau",
      details: "Nachweise / Hinweise",
    },
  },
  lb: {
    sections: {
      summary: "Beruffleche Profil",
      experience: "Beruffserfahrung",
      education: "Ausbildung & Diplomer",
      skills: "Kompetenzen",
      languages: "Sproochen",
      projects: "Perséinlech Projeten",
      certifications: "Zertifikater",
      interests: "Interessen",
      additional: "Weider Informatiounen",
    },
    present: "Haut",
    contact: "Kontakt",
    personalInfo: "Perséinlech Donnéeën",
    email: "E-Mail",
    phone: "Telefon",
    location: "Wunnuercht",
    website: "Websäit",
    linkedin: "LinkedIn",
    github: "GitHub",
    drivingLicense: "Fürerschäin",
    nationality: "Nationalitéit",
    availability: "Disponibilitéit",
    technologies: "Technologien",
    cefr: {
      A1: { code: "A1", label: "Ufänger (A1)", short: "A1 — Ufänger" },
      A2: { code: "A2", label: "Grondkenntnisser (A2)", short: "A2 — Basis" },
      B1: { code: "B1", label: "Mëttelstuf (B1)", short: "B1 — Gutt" },
      B2: { code: "B2", label: "Gutt Kenntnisser (B2)", short: "B2 — Fléissend" },
      C1: { code: "C1", label: "Avancéiert (C1)", short: "C1 — Avancéiert" },
      C2: { code: "C2", label: "Perfekt Beherrschung (C2)", short: "C2 — Perfekt" },
      native: { code: "Mammesprooch", label: "Mammesprooch", short: "Mammesprooch" },
    },
    skillLevels: {
      1: "Basis",
      2: "Mëttel",
      3: "Gutt",
      4: "Avancéiert",
      5: "Expert",
    },
    europassLanguageHeader: {
      language: "Sprooch",
      level: "CECRL-Niveau",
      details: "Detailer / Zertifikater",
    },
  },
};

const MONTHS: Record<SupportedLocale, string[]> = {
  fr: ["Jan.", "Fév.", "Mar.", "Avr.", "Mai", "Juin", "Juil.", "Août", "Sep.", "Oct.", "Nov.", "Déc."],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  de: ["Jan.", "Feb.", "Mär.", "Apr.", "Mai", "Jun.", "Jul.", "Aug.", "Sep.", "Okt.", "Nov.", "Dez."],
  lb: ["Jan.", "Feb.", "Mäe.", "Abr.", "Mee", "Jun.", "Jul.", "Aug.", "Sep.", "Okt.", "Nov.", "Dez."],
};

export function formatCvDate(dateStr: string, locale: SupportedLocale): string {
  const trimmed = (dateStr || "").trim();
  if (!trimmed) return "";
  const match = trimmed.match(/^(\d{4})-(\d{2})$/);
  if (match) {
    const year = match[1];
    const monthIndex = parseInt(match[2], 10) - 1;
    if (monthIndex >= 0 && monthIndex < 12) {
      return `${MONTHS[locale][monthIndex]} ${year}`;
    }
  }
  return trimmed;
}

export function formatDateRange(
  startDate: string,
  endDate: string,
  current: boolean,
  locale: SupportedLocale
): string {
  const start = formatCvDate(startDate, locale);
  const end = current ? CV_LABELS[locale].present : formatCvDate(endDate, locale);
  if (start && end) return `${start} — ${end}`;
  if (start) return start;
  if (end) return end;
  return "";
}

export function getSectionHeading(
  sectionId: string,
  locale: SupportedLocale,
  customTitle?: string
): string {
  if (customTitle && customTitle.trim()) return customTitle.trim();
  const labels = CV_LABELS[locale].sections;
  if (sectionId in labels) {
    return labels[sectionId as CoreSectionId];
  }
  return sectionId;
}

export const LOCALE_NAMES: Record<SupportedLocale, { native: string; short: string }> = {
  fr: { native: "Français", short: "FR" },
  en: { native: "English", short: "EN" },
  de: { native: "Deutsch", short: "DE" },
  lb: { native: "Lëtzebuergesch", short: "LB" },
};
