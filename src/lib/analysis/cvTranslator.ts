import { createId, type CvDocument, type SupportedLocale } from "@/types/cv";

const LANGUAGE_NAME_TABLE: Record<string, Record<SupportedLocale, string>> = {
  francais: { fr: "Français", en: "French", de: "Französisch", lb: "Franséisch" },
  french: { fr: "Français", en: "French", de: "Französisch", lb: "Franséisch" },
  franzosisch: { fr: "Français", en: "French", de: "Französisch", lb: "Franséisch" },
  franseisch: { fr: "Français", en: "French", de: "Französisch", lb: "Franséisch" },
  anglais: { fr: "Anglais", en: "English", de: "Englisch", lb: "Englesch" },
  english: { fr: "Anglais", en: "English", de: "Englisch", lb: "Englesch" },
  englisch: { fr: "Anglais", en: "English", de: "Englisch", lb: "Englesch" },
  englesch: { fr: "Anglais", en: "English", de: "Englisch", lb: "Englesch" },
  allemand: { fr: "Allemand", en: "German", de: "Deutsch", lb: "Däitsch" },
  german: { fr: "Allemand", en: "German", de: "Deutsch", lb: "Däitsch" },
  deutsch: { fr: "Allemand", en: "German", de: "Deutsch", lb: "Däitsch" },
  daitsch: { fr: "Allemand", en: "German", de: "Deutsch", lb: "Däitsch" },
  luxembourgeois: { fr: "Luxembourgeois", en: "Luxembourgish", de: "Luxemburgisch", lb: "Lëtzebuergesch" },
  luxembourgish: { fr: "Luxembourgeois", en: "Luxembourgish", de: "Luxemburgisch", lb: "Lëtzebuergesch" },
  luxemburgisch: { fr: "Luxembourgeois", en: "Luxembourgish", de: "Luxemburgisch", lb: "Lëtzebuergesch" },
  letzebuergesch: { fr: "Luxembourgeois", en: "Luxembourgish", de: "Luxemburgisch", lb: "Lëtzebuergesch" },
  espagnol: { fr: "Espagnol", en: "Spanish", de: "Spanisch", lb: "Spuenesch" },
  spanish: { fr: "Espagnol", en: "Spanish", de: "Spanisch", lb: "Spuenesch" },
  spanisch: { fr: "Espagnol", en: "Spanish", de: "Spanisch", lb: "Spuenesch" },
  italien: { fr: "Italien", en: "Italian", de: "Italienisch", lb: "Italienesch" },
  italian: { fr: "Italien", en: "Italian", de: "Italienisch", lb: "Italienesch" },
  italienisch: { fr: "Italien", en: "Italian", de: "Italienisch", lb: "Italienesch" },
  portugais: { fr: "Portugais", en: "Portuguese", de: "Portugiesisch", lb: "Portugisesch" },
  portuguese: { fr: "Portugais", en: "Portuguese", de: "Portugiesisch", lb: "Portugisesch" },
  portugiesisch: { fr: "Portugais", en: "Portuguese", de: "Portugiesisch", lb: "Portugisesch" },
  neerlandais: { fr: "Néerlandais", en: "Dutch", de: "Niederländisch", lb: "Hollännesch" },
  dutch: { fr: "Néerlandais", en: "Dutch", de: "Niederländisch", lb: "Hollännesch" },
};

const COMMON_PHRASES: Record<string, Record<SupportedLocale, string>> = {
  "permis b": { fr: "Permis B", en: "Driver's License B", de: "Führerschein Klasse B", lb: "Fürerschäin B" },
  "disponible immediatement": {
    fr: "Disponible immédiatement",
    en: "Available immediately",
    de: "Ab sofort verfügbar",
    lb: "Direkt disponibel",
  },
  "available immediately": {
    fr: "Disponible immédiatement",
    en: "Available immediately",
    de: "Ab sofort verfügbar",
    lb: "Direkt disponibel",
  },
  "ab sofort verfugbar": {
    fr: "Disponible immédiatement",
    en: "Available immediately",
    de: "Ab sofort verfügbar",
    lb: "Direkt disponibel",
  },
  "gestion de projet": {
    fr: "Gestion de projet",
    en: "Project Management",
    de: "Projektmanagement",
    lb: "Projetmanagement",
  },
  "project management": {
    fr: "Gestion de projet",
    en: "Project Management",
    de: "Projektmanagement",
    lb: "Projetmanagement",
  },
  "service client": {
    fr: "Service client",
    en: "Customer Service",
    de: "Kundenservice",
    lb: "Clientsservice",
  },
  "customer service": {
    fr: "Service client",
    en: "Customer Service",
    de: "Kundenservice",
    lb: "Clientsservice",
  },
  "esprit d'equipe": {
    fr: "Esprit d'équipe",
    en: "Teamwork",
    de: "Teamfähigkeit",
    lb: "Teamgeescht",
  },
  teamwork: {
    fr: "Esprit d'équipe",
    en: "Teamwork",
    de: "Teamfähigkeit",
    lb: "Teamgeescht",
  },
  communication: {
    fr: "Communication",
    en: "Communication",
    de: "Kommunikation",
    lb: "Kommunikatioun",
  },
  organisation: {
    fr: "Organisation",
    en: "Organization",
    de: "Organisation",
    lb: "Organisatioun",
  },
};

function normKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function mapKnownPhrase(value: string, target: SupportedLocale): string {
  const key = normKey(value);
  return COMMON_PHRASES[key]?.[target] ?? value;
}

function mapLanguageName(value: string, target: SupportedLocale): string {
  const key = normKey(value);
  return LANGUAGE_NAME_TABLE[key]?.[target] ?? value;
}

export function createLocalizedCvCopy(
  source: CvDocument,
  targetLocale: SupportedLocale
): CvDocument {
  const now = new Date().toISOString();
  const suffix = targetLocale.toUpperCase();
  const cleanTitle = source.title.replace(/\s*\((FR|EN|DE|LB)\)\s*$/i, "").trim();

  return {
    ...structuredClone(source),
    id: createId("cv"),
    title: `${cleanTitle} (${suffix})`,
    language: targetLocale,
    createdAt: now,
    updatedAt: now,
    // Reset custom section titles for core sections so the target language default headings take effect cleanly
    sectionTitles: {},
    personal: {
      ...source.personal,
      drivingLicense: mapKnownPhrase(source.personal.drivingLicense, targetLocale),
      availability: mapKnownPhrase(source.personal.availability, targetLocale),
    },
    skills: source.skills.map((sk) => ({
      ...sk,
      id: createId("sk"),
      name: mapKnownPhrase(sk.name, targetLocale),
    })),
    languages: source.languages.map((l) => ({
      ...l,
      id: createId("lang"),
      language: mapLanguageName(l.language, targetLocale),
    })),
  };
}
