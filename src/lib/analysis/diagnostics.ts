import type { CvDocument, SupportedLocale, TemplateId } from "@/types/cv";

export type DiagnosticSeverity = "error" | "warning" | "tip";

export interface DiagnosticItem {
  id: string;
  severity: DiagnosticSeverity;
  category: "contact" | "dates" | "content" | "layout";
  step?: string;
  title: string;
  description: string;
  suggestedTemplate?: TemplateId;
  suggestedDensity?: "compact" | "standard" | "spacious";
}

export interface CvDiagnosticsReport {
  completeness: number;
  items: DiagnosticItem[];
  layoutSuggestions: DiagnosticItem[];
  errorCount: number;
  warningCount: number;
}

function parseYearMonth(value: string): number | null {
  const s = (value || "").trim();
  if (!s) return null;
  const ym = s.match(/^(\d{4})-(\d{2})$/);
  if (ym) {
    const year = parseInt(ym[1], 10);
    const month = parseInt(ym[2], 10);
    if (year >= 1950 && year <= 2050 && month >= 1 && month <= 12) {
      return year * 12 + (month - 1);
    }
    return null;
  }
  const y = s.match(/^(\d{4})$/);
  if (y) {
    const year = parseInt(y[1], 10);
    if (year >= 1950 && year <= 2050) return year * 12;
  }
  return null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+\d][\d\s().-]{5,22}$/;

const MSG = {
  fr: {
    missingName: ["Nom incomplet", "Ajoutez votre prénom et votre nom pour identifier clairement votre CV."],
    missingTitle: ["Titre du poste manquant", "Préciser le poste visé aide les recruteurs à comprendre votre profil en 3 secondes."],
    missingEmail: ["Adresse e-mail manquante", "Une adresse e-mail professionnelle est indispensable pour être contacté."],
    invalidEmail: ["Format d'e-mail inhabituel", "Vérifiez que votre adresse e-mail ne contient pas de faute de frappe."],
    missingPhone: ["Numéro de téléphone manquant", "Ajoutez un numéro joignable pour faciliter un premier échange."],
    invalidPhone: ["Format de téléphone à vérifier", "Vérifiez le numéro (ex : +352 621 000 000 ou 06 12 34 56 78)."],
    missingCity: ["Ville non renseignée", "Indiquer votre ville (sans forcément donner la rue exacte) rassure sur votre mobilité."],
    invertedExpDate: (role: string) => [
      `Dates inversées : ${role}`,
      "La date de fin est antérieure à la date de début. Corrigez la chronologie.",
    ],
    invertedEduDate: (deg: string) => [
      `Dates de formation inversées : ${deg}`,
      "La date de fin de formation est antérieure à la date de début.",
    ],
    futureExpDate: (role: string) => [
      `Date future détectée : ${role}`,
      "La date de début semble située dans le futur. Vérifiez l'année saisie.",
    ],
    missingExpDesc: (role: string) => [
      `Expérience sans description : ${role}`,
      "Ajoutez 2 à 4 points concrets décrivant vos missions ou résultats.",
    ],
    shortSummary: [
      "Profil professionnel très court",
      "Développez en 2 à 4 phrases votre parcours, vos points forts et votre objectif.",
    ],
    longSummary: [
      "Profil professionnel un peu long",
      "Essayez de rester sous 550 caractères pour qu'il soit lu d'un seul coup d'œil.",
    ],
    noSkills: [
      "Aucune compétence listée",
      "Ajoutez 5 à 10 compétences clés (outils, savoir-faire, qualités) adaptées au poste.",
    ],
    suggestEntryTemplate: [
      "Modèle recommandé pour profil débutant",
      "Vous n'avez pas encore d'expérience professionnelle listée : les modèles « Premier emploi » ou « Étudiant » valorisent mieux vos études et projets.",
    ],
    suggestCompact: [
      "Contenu dense : essayez l'espacement compact",
      "Votre CV contient beaucoup d'entrées. L'option « Compact » peut aider à le faire tenir proprement sur 1 ou 2 pages équilibrées.",
    ],
    suggestEuropass: [
      "Profil multilingue détecté",
      "Vous parlez 3 langues ou plus : le modèle « Inspiré Europass » met très bien en valeur le tableau CECRL pour les candidatures européennes.",
    ],
    suggestAts: [
      "Candidature en ligne / grand groupe",
      "Si vous postulez via un portail RH automatisé, vous pouvez basculer en 1 clic vers le modèle « Compatible ATS ».",
    ],
  },
  en: {
    missingName: ["Incomplete name", "Add both your first and last name so recruiters immediately identify your resume."],
    missingTitle: ["Target job title missing", "Adding a clear target title helps recruiters understand your positioning in 3 seconds."],
    missingEmail: ["Email address missing", "A professional email address is essential for callbacks."],
    invalidEmail: ["Email format looks unusual", "Double-check your email address for typos."],
    missingPhone: ["Phone number missing", "Add a reachable phone number to make scheduling interviews easy."],
    invalidPhone: ["Phone format looks unusual", "Verify the number format (e.g. +352 621 000 000 or +1 555 234 5678)."],
    missingCity: ["City not specified", "Listing your city (no street address needed) clarifies location and mobility."],
    invertedExpDate: (role: string) => [
      `Inverted dates: ${role}`,
      "End date is earlier than start date. Please check the timeline.",
    ],
    invertedEduDate: (deg: string) => [
      `Inverted education dates: ${deg}`,
      "Education end date is earlier than start date.",
    ],
    futureExpDate: (role: string) => [
      `Future start date: ${role}`,
      "The start date appears to be in the future. Please verify the year.",
    ],
    missingExpDesc: (role: string) => [
      `Missing details: ${role}`,
      "Add 2 to 4 concise bullet points describing responsibilities or concrete results.",
    ],
    shortSummary: [
      "Summary is very brief",
      "Expand to 2–4 crisp lines covering your background, key strengths, and target role.",
    ],
    longSummary: [
      "Summary is slightly long",
      "Aim for under 550 characters so recruiters can scan it effortlessly.",
    ],
    noSkills: [
      "No skills listed yet",
      "Add 5 to 10 relevant skills (tools, domain skills, strengths) aligned with your goal.",
    ],
    suggestEntryTemplate: [
      "Entry-level layout recommended",
      "With no formal work experience listed yet, the « First Job » or « Student » template highlights your education and projects far better.",
    ],
    suggestCompact: [
      "Rich content: try Compact spacing",
      "Your resume has many entries. Compact spacing helps keep page breaks balanced.",
    ],
    suggestEuropass: [
      "Multilingual profile detected",
      "You list 3+ languages — the « Europass Inspired » template showcases CEFR levels clearly for European employers.",
    ],
    suggestAts: [
      "Applying via online hiring portals?",
      "Switch in one click to the « ATS Optimized » template for strict single-column linear parsing.",
    ],
  },
  de: {
    missingName: ["Name unvollständig", "Geben Sie Vor- und Nachnamen an, damit Ihr Lebenslauf eindeutig zugeordnet werden kann."],
    missingTitle: ["Zielposition fehlt", "Ein klarer Titel zeigt Personalern in wenigen Sekunden Ihr Profil."],
    missingEmail: ["E-Mail-Adresse fehlt", "Eine seriöse E-Mail-Adresse ist für Rückmeldungen unverzichtbar."],
    invalidEmail: ["E-Mail-Format prüfen", "Bitte prüfen Sie die E-Mail-Adresse auf Tippfehler."],
    missingPhone: ["Telefonnummer fehlt", "Eine erreichbare Telefonnummer erleichtert die Terminvereinbarung."],
    invalidPhone: ["Telefonnummer prüfen", "Prüfen Sie das Format (z. B. +49 170 1234567 oder +352 621 000 000)."],
    missingCity: ["Wohnort nicht angegeben", "Die Angabe der Stadt (ohne Straße) gibt Klarheit über Ihren Standort."],
    invertedExpDate: (role: string) => [
      `Vertauschte Daten: ${role}`,
      "Das Enddatum liegt vor dem Startdatum. Bitte prüfen Sie den Zeitraum.",
    ],
    invertedEduDate: (deg: string) => [
      `Vertauschte Ausbildungsdaten: ${deg}`,
      "Das Enddatum liegt vor dem Startdatum.",
    ],
    futureExpDate: (role: string) => [
      `Datum in der Zukunft: ${role}`,
      "Das Startdatum liegt in der Zukunft. Bitte prüfen Sie das Jahr.",
    ],
    missingExpDesc: (role: string) => [
      `Beschreibung fehlt: ${role}`,
      "Ergänzen Sie 2–4 Stichpunkte zu Ihren Aufgaben und Ergebnissen.",
    ],
    shortSummary: [
      "Berufsprofil sehr kurz",
      "Beschreiben Sie in 2–4 Sätzen Ihren Hintergrund, Ihre Stärken und Ihr Ziel.",
    ],
    longSummary: [
      "Berufsprofil etwas lang",
      "Bleiben Sie idealerweise unter 550 Zeichen für schnelle Lesbarkeit.",
    ],
    noSkills: [
      "Noch keine Kompetenzen eingetragen",
      "Ergänzen Sie 5–10 relevante Fach- und Methodenkompetenzen.",
    ],
    suggestEntryTemplate: [
      "Einsteiger-Vorlage empfohlen",
      "Ohne bisherige Berufserfahrung stellen « Berufseinstieg » oder « Studierende » Ihre Ausbildung und Projekte optimal heraus.",
    ],
    suggestCompact: [
      "Viel Inhalt: Kompakte Abstände testen",
      "Bei vielen Stationen sorgt der kompakte Abstand für ausgewogene Seitenumbrüche.",
    ],
    suggestEuropass: [
      "Mehrsprachiges Profil erkannt",
      "Mit 3+ Sprachen präsentiert die « Europass-inspiriert »-Vorlage Ihre GER-Niveaus besonders übersichtlich.",
    ],
    suggestAts: [
      "Bewerbung über Online-Portale?",
      "Die Vorlage « ATS-Optimiert » bietet ein strikt lineares Einspalten-Layout.",
    ],
  },
  lb: {
    missingName: ["Numm onvollstänneg", "Gitt Äre Virnumm a Familljennumm un fir e kloeren Identifikatiounskapp."],
    missingTitle: ["Gesichte Posten feelt", "E kloeren Titel hëlleft Recruteuren Äre Profil direkt ze verstoen."],
    missingEmail: ["E-Mail-Adress feelt", "Eng seriéis E-Mail-Adress ass essentiell fir kontaktéiert ze ginn."],
    invalidEmail: ["E-Mail-Format iwwerpréiwen", "Kontrolléiert Är E-Mail-Adress op Tippfeeler."],
    missingPhone: ["Telefonsnummer feelt", "Eng Telefonsnummer erliichtert en éischte Kontakt."],
    invalidPhone: ["Telefonsnummer iwwerpréiwen", "Kontrolléiert d'Format (z. B. +352 621 000 000)."],
    missingCity: ["Uertschaft net uginn", "D'Stad unzeginn hëlleft dem Recruteur Är Mobilitéit anzeschätzen."],
    invertedExpDate: (role: string) => [
      `Verwiesselt Datumen: ${role}`,
      "D'Enddatum läit virum Ufanksdatum. Korrigéiert d'Chronologie.",
    ],
    invertedEduDate: (deg: string) => [
      `Verwiesselt Ausbildungsdatumen: ${deg}`,
      "D'Enddatum läit virum Ufanksdatum.",
    ],
    futureExpDate: (role: string) => [
      `Zukünftegt Datum: ${role}`,
      "D'Ufanksdatum schéngt an der Zukunft ze leien. Kontrolléiert d'Joer.",
    ],
    missingExpDesc: (role: string) => [
      `Beschreiwung feelt: ${role}`,
      "Füügt 2 bis 4 konkret Punkten iwwer Är Missiounen derbäi.",
    ],
    shortSummary: [
      "Beruffleche Profil ganz kuerz",
      "Schreift 2 bis 4 Sätz iwwer Äre Parcours, Är Stäerkten an Äert Zil.",
    ],
    longSummary: [
      "Beruffleche Profil e bësse laang",
      "Bleift ënner 550 Zeechen fir eng séier Liesbarkeet.",
    ],
    noSkills: [
      "Keng Kompetenzen uginn",
      "Füügt 5 bis 10 relevant Kompetenzen fir de gesichte Posten derbäi.",
    ],
    suggestEntryTemplate: [
      "Modell fir Ufänger recommandéiert",
      "Ouni Beruffserfahrung setzen d'Modeller « Éischten Job » oder « Student » Är Studien a Projeten am beschten a Wäert.",
    ],
    suggestCompact: [
      "Vill Inhalt: kompakt Ofstänn probéieren",
      "Mat villen Entréeën hëlleft de kompakten Ofstand fir equilibréiert Säiten.",
    ],
    suggestEuropass: [
      "Méisproochege Profil erkannt",
      "Dir schwätzt 3+ Sproochen: de Modell « Europass-inspiréiert » weist d'CECRL-Tabell ideal.",
    ],
    suggestAts: [
      "Online-Kandidatur bei engem grousse Betrib?",
      "De Modell « ATS-Kompatibel » bitt eng strikt linear Struktur.",
    ],
  },
};

export function analyzeCvDiagnostics(cv: CvDocument, uiLocale: SupportedLocale): CvDiagnosticsReport {
  const m = MSG[uiLocale] ?? MSG.fr;
  const items: DiagnosticItem[] = [];
  const layoutSuggestions: DiagnosticItem[] = [];

  // Completeness score
  let score = 0;
  if (cv.personal.firstName.trim() && cv.personal.lastName.trim()) score += 15;
  if (cv.personal.jobTitle.trim()) score += 10;
  if (cv.personal.email.trim() && EMAIL_RE.test(cv.personal.email.trim())) score += 10;
  if (cv.personal.phone.trim()) score += 8;
  if (cv.personal.city.trim()) score += 7;
  if (cv.summary.trim().length >= 40) score += 12;
  if (cv.experience.length > 0 || cv.projects.length > 0) score += 16;
  if (cv.education.length > 0) score += 10;
  if (cv.skills.length >= 3) score += 7;
  if (cv.languages.length > 0) score += 5;

  // Contact checks
  if (!cv.personal.firstName.trim() || !cv.personal.lastName.trim()) {
    items.push({
      id: "missing-name",
      severity: "error",
      category: "contact",
      step: "personal",
      title: m.missingName[0],
      description: m.missingName[1],
    });
  }
  if (!cv.personal.jobTitle.trim()) {
    items.push({
      id: "missing-title",
      severity: "warning",
      category: "contact",
      step: "personal",
      title: m.missingTitle[0],
      description: m.missingTitle[1],
    });
  }
  if (!cv.personal.email.trim()) {
    items.push({
      id: "missing-email",
      severity: "error",
      category: "contact",
      step: "personal",
      title: m.missingEmail[0],
      description: m.missingEmail[1],
    });
  } else if (!EMAIL_RE.test(cv.personal.email.trim())) {
    items.push({
      id: "invalid-email",
      severity: "error",
      category: "contact",
      step: "personal",
      title: m.invalidEmail[0],
      description: m.invalidEmail[1],
    });
  }
  if (!cv.personal.phone.trim()) {
    items.push({
      id: "missing-phone",
      severity: "warning",
      category: "contact",
      step: "personal",
      title: m.missingPhone[0],
      description: m.missingPhone[1],
    });
  } else if (!PHONE_RE.test(cv.personal.phone.trim())) {
    items.push({
      id: "invalid-phone",
      severity: "warning",
      category: "contact",
      step: "personal",
      title: m.invalidPhone[0],
      description: m.invalidPhone[1],
    });
  }
  if (!cv.personal.city.trim()) {
    items.push({
      id: "missing-city",
      severity: "tip",
      category: "contact",
      step: "personal",
      title: m.missingCity[0],
      description: m.missingCity[1],
    });
  }

  // Date coherence checks
  const now = new Date();
  const currentMonthIdx = now.getFullYear() * 12 + now.getMonth() + 2;

  for (const exp of cv.experience) {
    const label = exp.role || exp.company || "Expérience";
    const s = parseYearMonth(exp.startDate);
    const e = exp.current ? null : parseYearMonth(exp.endDate);
    if (s !== null && e !== null && e < s) {
      const [title, description] = m.invertedExpDate(label);
      items.push({
        id: `exp-date-inv-${exp.id}`,
        severity: "error",
        category: "dates",
        step: "experience",
        title,
        description,
      });
    }
    if (s !== null && s > currentMonthIdx) {
      const [title, description] = m.futureExpDate(label);
      items.push({
        id: `exp-date-fut-${exp.id}`,
        severity: "warning",
        category: "dates",
        step: "experience",
        title,
        description,
      });
    }
    if (!exp.description.trim()) {
      const [title, description] = m.missingExpDesc(label);
      items.push({
        id: `exp-desc-${exp.id}`,
        severity: "tip",
        category: "content",
        step: "experience",
        title,
        description,
      });
    }
  }

  for (const edu of cv.education) {
    const label = edu.degree || edu.school || "Formation";
    const s = parseYearMonth(edu.startDate);
    const e = edu.current ? null : parseYearMonth(edu.endDate);
    if (s !== null && e !== null && e < s) {
      const [title, description] = m.invertedEduDate(label);
      items.push({
        id: `edu-date-inv-${edu.id}`,
        severity: "error",
        category: "dates",
        step: "education",
        title,
        description,
      });
    }
  }

  // Content balance checks
  if (!cv.hiddenSections.includes("summary")) {
    const len = cv.summary.trim().length;
    if (len > 0 && len < 45) {
      items.push({
        id: "summary-short",
        severity: "tip",
        category: "content",
        step: "summary",
        title: m.shortSummary[0],
        description: m.shortSummary[1],
      });
    } else if (len > 550) {
      items.push({
        id: "summary-long",
        severity: "warning",
        category: "content",
        step: "summary",
        title: m.longSummary[0],
        description: m.longSummary[1],
      });
    }
  }

  if (cv.skills.length === 0 && !cv.hiddenSections.includes("skills")) {
    items.push({
      id: "no-skills",
      severity: "tip",
      category: "content",
      step: "skills",
      title: m.noSkills[0],
      description: m.noSkills[1],
    });
  }

  // Layout suggestions
  if (
    cv.experience.length === 0 &&
    cv.templateId !== "first-job" &&
    cv.templateId !== "student"
  ) {
    layoutSuggestions.push({
      id: "suggest-entry-template",
      severity: "tip",
      category: "layout",
      title: m.suggestEntryTemplate[0],
      description: m.suggestEntryTemplate[1],
      suggestedTemplate: "first-job",
    });
  }

  const totalEntries =
    cv.experience.length +
    cv.education.length +
    cv.projects.length +
    cv.certifications.length +
    cv.customSections.reduce((acc, cs) => acc + cs.items.length, 0);

  if (totalEntries >= 8 && cv.design.density !== "compact") {
    layoutSuggestions.push({
      id: "suggest-compact",
      severity: "tip",
      category: "layout",
      title: m.suggestCompact[0],
      description: m.suggestCompact[1],
      suggestedDensity: "compact",
    });
  }

  if (cv.languages.length >= 3 && cv.templateId !== "europass") {
    layoutSuggestions.push({
      id: "suggest-europass",
      severity: "tip",
      category: "layout",
      title: m.suggestEuropass[0],
      description: m.suggestEuropass[1],
      suggestedTemplate: "europass",
    });
  }

  if (cv.templateId === "creative") {
    layoutSuggestions.push({
      id: "suggest-ats",
      severity: "tip",
      category: "layout",
      title: m.suggestAts[0],
      description: m.suggestAts[1],
      suggestedTemplate: "ats",
    });
  }

  return {
    completeness: Math.min(100, score),
    items,
    layoutSuggestions,
    errorCount: items.filter((i) => i.severity === "error").length,
    warningCount: items.filter((i) => i.severity === "warning").length,
  };
}
