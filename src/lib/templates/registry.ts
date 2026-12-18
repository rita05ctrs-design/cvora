import type { SupportedLocale, TemplateId } from "@/types/cv";

export type TemplateCategory =
  | "all"
  | "modern"
  | "classic"
  | "creative"
  | "entry"
  | "specialized";

export interface TemplateMetadata {
  id: TemplateId;
  category: Exclude<TemplateCategory, "all">;
  defaultAccent: string;
  atsScore: "excellent" | "very-good" | "good";
  layoutStyle: "two-column-left" | "two-column-right" | "single-column" | "structured-grid";
  supportsPhoto: boolean;
  recommendedFor: Record<SupportedLocale, string>;
  name: Record<SupportedLocale, string>;
  description: Record<SupportedLocale, string>;
  tag: Record<SupportedLocale, string>;
}

export const ACCENT_SWATCHES = [
  { name: "Cobalt", hex: "#1d4ed8" },
  { name: "Anthracite", hex: "#18181b" },
  { name: "Émeraude", hex: "#0f766e" },
  { name: "Bordeaux", hex: "#9f1239" },
  { name: "Marine", hex: "#1e3a5f" },
  { name: "Ardoise", hex: "#475569" },
  { name: "Terracotta", hex: "#b45309" },
  { name: "Indigo", hex: "#4338ca" },
];

export const TEMPLATES: TemplateMetadata[] = [
  {
    id: "modern",
    category: "modern",
    defaultAccent: "#1d4ed8",
    atsScore: "very-good",
    layoutStyle: "two-column-left",
    supportsPhoto: true,
    name: {
      fr: "Moderne",
      en: "Modern",
      de: "Modern",
      lb: "Modern",
    },
    tag: {
      fr: "Populaire",
      en: "Popular",
      de: "Beliebt",
      lb: "Beléift",
    },
    description: {
      fr: "Colonne latérale structurée et frise chronologique nette. Équilibre parfait entre modernité et lisibilité.",
      en: "Structured left sidebar and crisp timeline. Ideal balance of modern style and scannability.",
      de: "Strukturierte Seitenleiste und klare Zeitleiste. Perfekte Balance aus Modernität und Lesbarkeit.",
      lb: "Strukturéiert Säitekolonn a kloer Zäitlinn. Perfekt Gläichgewiicht tëscht Modernitéit a Liesbarkeet.",
    },
    recommendedFor: {
      fr: "Tech, Produit, Marketing, Services",
      en: "Tech, Product, Marketing, Services",
      de: "Tech, Produkt, Marketing, Dienstleistung",
      lb: "Tech, Produkt, Marketing, Servicer",
    },
  },
  {
    id: "minimalist",
    category: "modern",
    defaultAccent: "#18181b",
    atsScore: "excellent",
    layoutStyle: "single-column",
    supportsPhoto: false,
    name: {
      fr: "Minimaliste",
      en: "Minimalist",
      de: "Minimalistisch",
      lb: "Minimalistesch",
    },
    tag: {
      fr: "Suisse",
      en: "Swiss",
      de: "Schweizer Stil",
      lb: "Schwäizer Stil",
    },
    description: {
      fr: "Typographie suisse épurée, grille de dates à gauche et espaces maîtrisés sans aucun artifice.",
      en: "Refined Swiss typography, left-aligned dates grid, and generous whitespace with zero clutter.",
      de: "Klare Schweizer Typografie, linksbündige Datumsraster und großzügiger Weißraum.",
      lb: "Kloer Schwäizer Typographie, Datumen lénks ausgeriicht a vill Loft ouni Iwwerluedung.",
    },
    recommendedFor: {
      fr: "Design, Ingénierie, Architecture, Conseil",
      en: "Design, Engineering, Architecture, Consulting",
      de: "Design, Ingenieurwesen, Architektur, Beratung",
      lb: "Design, Ingenieurwiesen, Architektur, Berodung",
    },
  },
  {
    id: "elegant",
    category: "classic",
    defaultAccent: "#7c2d12",
    atsScore: "very-good",
    layoutStyle: "single-column",
    supportsPhoto: true,
    name: {
      fr: "Élégant",
      en: "Elegant",
      de: "Elegant",
      lb: "Elegant",
    },
    tag: {
      fr: "Éditorial",
      en: "Editorial",
      de: "Editorial",
      lb: "Editorial",
    },
    description: {
      fr: "Typographie serif éditoriale, en-tête centré avec filets raffinés et présentation haut de gamme.",
      en: "Editorial serif typography, centered header with fine rules, and refined magazine cadence.",
      de: "Editoriale Serifenschrift, zentrierter Kopfbereich mit feinen Linien und edler Anmutung.",
      lb: "Editorial Serif-Schrëft, zentréierte Kappberäich mat feine Linnen a raffinéiertem Stil.",
    },
    recommendedFor: {
      fr: "Luxe, Culture, Édition, Communication, Hôtellerie",
      en: "Luxury, Culture, Publishing, Communications, Hospitality",
      de: "Luxus, Kultur, Verlagswesen, Kommunikation, Hotellerie",
      lb: "Luxus, Kultur, Kommunikatioun, Hotellerie",
    },
  },
  {
    id: "professional",
    category: "classic",
    defaultAccent: "#1e3a5f",
    atsScore: "very-good",
    layoutStyle: "two-column-right",
    supportsPhoto: true,
    name: {
      fr: "Professionnel",
      en: "Professional",
      de: "Professionell",
      lb: "Professionell",
    },
    tag: {
      fr: "Polyvalent",
      en: "Versatile",
      de: "Vielseitig",
      lb: "Villsäiteg",
    },
    description: {
      fr: "Bandeau supérieur structuré et colonne latérale droite pour valoriser compétences et langues d'un coup d'œil.",
      en: "Structured top header band with right sidebar highlighting core skills and languages at a glance.",
      de: "Strukturierte Kopfzeile mit rechter Seitenleiste für Fähigkeiten und Sprachen auf einen Blick.",
      lb: "Strukturéierte Kappband mat rietser Kolonn fir Kompetenzen a Sproochen op ee Bléck.",
    },
    recommendedFor: {
      fr: "Tous secteurs, Gestion de projet, Commerce",
      en: "All industries, Project Management, Sales",
      de: "Alle Branchen, Projektmanagement, Vertrieb",
      lb: "All Secteuren, Projetmanagement, Handel",
    },
  },
  {
    id: "corporate",
    category: "classic",
    defaultAccent: "#0f172a",
    atsScore: "excellent",
    layoutStyle: "single-column",
    supportsPhoto: false,
    name: {
      fr: "Entreprise",
      en: "Corporate",
      de: "Business",
      lb: "Entreprise",
    },
    tag: {
      fr: "Finance & Droit",
      en: "Finance & Law",
      de: "Finanzen & Recht",
      lb: "Finanzen & Recht",
    },
    description: {
      fr: "Mise en page institutionnelle rigoureuse, haute densité d'information et hiérarchie sobre.",
      en: "Authoritative corporate layout with crisp uppercase headers and disciplined information density.",
      de: "Seriöses Unternehmenslayout mit klarer Hierarchie und strukturierter Informationsdichte.",
      lb: "Seriéis Entreprise-Layout mat kloerer Hierarchie a strukturéierter Presentatioun.",
    },
    recommendedFor: {
      fr: "Banque, Audit, Juridique, Conseil, Assurance",
      en: "Banking, Audit, Legal, Consulting, Insurance",
      de: "Bankwesen, Prüfung, Recht, Beratung, Versicherung",
      lb: "Banken, Audit, Juristescht, Berodung, Assurancen",
    },
  },
  {
    id: "creative",
    category: "creative",
    defaultAccent: "#0f766e",
    atsScore: "good",
    layoutStyle: "two-column-right",
    supportsPhoto: true,
    name: {
      fr: "Créatif",
      en: "Creative",
      de: "Kreativ",
      lb: "Kreativ",
    },
    tag: {
      fr: "Studio",
      en: "Studio",
      de: "Studio",
      lb: "Studio",
    },
    description: {
      fr: "En-tête affirmé avec accent géométrique, typographie Space Grotesk et panneau latéral contrasté.",
      en: "Bold studio header with geometric accent strip, Space Grotesk display type, and high-contrast sidebar.",
      de: "Ausdrucksstarker Kopfbereich mit geometrischem Akzent, Space Grotesk und kontraststarker Spalte.",
      lb: "Markante Studio-Kapp mat geometreschem Akzent, Space Grotesk a kontrastéierter Kolonn.",
    },
    recommendedFor: {
      fr: "Design UI/UX, Direction artistique, Média, Digital",
      en: "UI/UX Design, Art Direction, Media, Digital",
      de: "UI/UX-Design, Art Direction, Medien, Digital",
      lb: "UI/UX Design, Konscht, Medien, Digital",
    },
  },
  {
    id: "executive",
    category: "classic",
    defaultAccent: "#334155",
    atsScore: "excellent",
    layoutStyle: "single-column",
    supportsPhoto: true,
    name: {
      fr: "Direction & Management",
      en: "Executive",
      de: "Führungskraft",
      lb: "Direktioun & Management",
    },
    tag: {
      fr: "Leadership",
      en: "Leadership",
      de: "Leadership",
      lb: "Leadership",
    },
    description: {
      fr: "Dossier de direction prestigieux avec synthèse encadrée, matrice de compétences clés et mise en valeur de l'impact.",
      en: "Prestigious executive dossier with framed leadership summary, core competencies grid, and impact focus.",
      de: "Hochwertiges Führungsprofil mit hervorgehobener Zusammenfassung und Kernkompetenzen-Raster.",
      lb: "Prestigiéise Management-Profil mat markéierter Synthees a Kärkompetenzen.",
    },
    recommendedFor: {
      fr: "Direction générale, Management, Senior, C-Level",
      en: "Executive, Director, VP, Senior Leadership",
      de: "Geschäftsführung, Management, Senior, C-Level",
      lb: "Direktioun, Management, Senior Leadership",
    },
  },
  {
    id: "student",
    category: "entry",
    defaultAccent: "#2563eb",
    atsScore: "very-good",
    layoutStyle: "two-column-left",
    supportsPhoto: true,
    name: {
      fr: "Étudiant",
      en: "Student",
      de: "Studierende",
      lb: "Student",
    },
    tag: {
      fr: "Stage & Alternance",
      en: "Internship",
      de: "Praktikum",
      lb: "Stage & Studium",
    },
    description: {
      fr: "Place la formation, les projets académiques et les langues au premier plan dans une présentation fraîche.",
      en: "Puts education, academic projects, and languages front and center in a crisp modern layout.",
      de: "Stellt Studium, Projekte und Sprachen übersichtlich und frisch in den Vordergrund.",
      lb: "Setzt Studien, Projeten a Sproochen kloer a frësch an de Virdergrond.",
    },
    recommendedFor: {
      fr: "Étudiants, Stages, Alternance, Emplois saisonniers",
      en: "Students, Internships, Work-Study, Part-Time",
      de: "Studierende, Praktika, Werkstudenten",
      lb: "Studenten, Stagen, Summerjobs",
    },
  },
  {
    id: "first-job",
    category: "entry",
    defaultAccent: "#0d9488",
    atsScore: "excellent",
    layoutStyle: "single-column",
    supportsPhoto: true,
    name: {
      fr: "Premier emploi",
      en: "First Job",
      de: "Berufseinstieg",
      lb: "Éischten Job",
    },
    tag: {
      fr: "Sans expérience",
      en: "Entry-level",
      de: "Einsteiger",
      lb: "Ufänger",
    },
    description: {
      fr: "Conçu pour valoriser le potentiel, les compétences transférables, les projets et le bénévolat même sans expérience.",
      en: "Built to spotlight potential, transferable skills, personal projects, and volunteering with zero prior jobs.",
      de: "Hebt Potenzial, übertragbare Kompetenzen, Projekte und Engagement auch ohne Berufserfahrung hervor.",
      lb: "Speziell fir Potenzial, Kompetenzen, Projeten a Bénévolat ervirzehiewen, och ouni Beruffserfahrung.",
    },
    recommendedFor: {
      fr: "Premier emploi, Jeunes diplômés, Reconversion",
      en: "First job, Recent graduates, Career changers",
      de: "Berufseinsteiger, Absolventen, Quereinsteiger",
      lb: "Éischten Job, Diploméierter, Rekonversioun",
    },
  },
  {
    id: "academic",
    category: "specialized",
    defaultAccent: "#374151",
    atsScore: "excellent",
    layoutStyle: "single-column",
    supportsPhoto: false,
    name: {
      fr: "Académique",
      en: "Academic",
      de: "Akademisch",
      lb: "Akademesch",
    },
    tag: {
      fr: "Recherche",
      en: "Research",
      de: "Forschung",
      lb: "Fuerschung",
    },
    description: {
      fr: "Présentation universitaire rigoureuse en police serif mettant en valeur diplômes, recherche et certifications.",
      en: "Classical scholarly CV in crisp serif type highlighting degrees, research projects, and publications.",
      de: "Klassisch-wissenschaftlicher Lebenslauf in Serifenschrift für Abschlüsse, Forschung und Publikationen.",
      lb: "Klassesch akademesche CV a Serif-Schrëft fir Diplomer, Fuerschung an Zertifikater.",
    },
    recommendedFor: {
      fr: "Recherche, Enseignement, Doctorat, Bourses",
      en: "Academia, Research, Teaching, Grants, PhD",
      de: "Wissenschaft, Lehre, Promotion, Stipendien",
      lb: "Fuerschung, Enseignement, Doktorat",
    },
  },
  {
    id: "europass",
    category: "specialized",
    defaultAccent: "#0e4d92",
    atsScore: "excellent",
    layoutStyle: "structured-grid",
    supportsPhoto: true,
    name: {
      fr: "Inspiré Europass",
      en: "Europass Inspired",
      de: "Europass-inspiriert",
      lb: "Europass-inspiréiert",
    },
    tag: {
      fr: "Europe & CECRL",
      en: "Europe & CEFR",
      de: "Europa & GER",
      lb: "Europa & CECRL",
    },
    description: {
      fr: "Grille européenne claire à deux colonnes libellé/contenu avec tableau explicite des niveaux de langues CECRL.",
      en: "Clean European label/content grid with structured personal metadata and explicit CEFR language table.",
      de: "Klares europäisches Raster mit strukturierter Aufteilung und übersichtlicher GER-Sprachtabelle.",
      lb: "Kloer europäesch Struktur mat zwee-Kolonne-Raster an expliziter CECRL-Sproochentabell.",
    },
    recommendedFor: {
      fr: "Institutions européennes, Luxembourg, Secteur public, International",
      en: "EU institutions, Luxembourg, Public sector, Cross-border",
      de: "EU-Institutionen, Luxemburg, Öffentlicher Dienst, International",
      lb: "Europäesch Institutiounen, Lëtzebuerg, Ëffentleche Secteur",
    },
  },
  {
    id: "ats",
    category: "specialized",
    defaultAccent: "#111827",
    atsScore: "excellent",
    layoutStyle: "single-column",
    supportsPhoto: false,
    name: {
      fr: "Compatible ATS",
      en: "ATS Optimized",
      de: "ATS-Optimiert",
      lb: "ATS-Kompatibel",
    },
    tag: {
      fr: "100% Lisible",
      en: "Parser Ready",
      de: "Maschinenlesbar",
      lb: "ATS-Fokus",
    },
    description: {
      fr: "Colonne unique strictement linéaire, intitulés standards et zéro mise en page complexe pour une lecture optimale par les logiciels RH.",
      en: "Strict single-column linear layout with standard headings and clean text flow for maximal ATS parser compatibility.",
      de: "Strikt einspaltiges, lineares Layout mit Standardüberschriften für maximale ATS-Lesbarkeit.",
      lb: "Strikt linear Eekolonne-Layout mat Standard-Titelen fir optimal Liesbarkeet duerch HR-Software.",
    },
    recommendedFor: {
      fr: "Grandes entreprises, Candidatures en ligne, Recrutement international",
      en: "Large enterprises, Online portals, High-volume hiring",
      de: "Großunternehmen, Online-Bewerbungsportale",
      lb: "Grouss Betriber, Online-Kandidaturen",
    },
  },
];

export function getTemplateMeta(id: TemplateId): TemplateMetadata {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}
