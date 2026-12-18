import type { CvDocument, SupportedLocale } from "@/types/cv";

export interface JobMatchAnalysis {
  score: number;
  keywordScore: number;
  atsScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  detectedSkills: string[];
  detectedQualifications: string[];
  recommendations: string[];
  atsChecks: { ok: boolean; text: string }[];
}

const STOPWORDS = new Set([
  // French
  "les", "des", "une", "pour", "avec", "dans", "sur", "par", "plus", "nous", "vous", "notre",
  "votre", "cette", "sont", "être", "avoir", "faire", "comme", "tout", "tous", "toute", "toutes",
  "mais", "donc", "ainsi", "aussi", "très", "bien", "chez", "entre", "vers", "sans", "sous",
  "poste", "mission", "missions", "profil", "recherche", "recherchons", "entreprise", "équipe",
  "travail", "candidat", "candidature", "offre", "emploi", "société", "sein", "auprès", "afin",
  "dont", "leurs", "elle", "ils", "elles", "peut", "sera", "seront", "avez", "êtes", "leurs",
  "expérience", "expériences", "année", "années", "compétence", "compétences", "cdi", "cdd",
  "maitrisant", "maitrise", "idealement", "capable", "souhaitant", "ayant", "bonne", "bonnes",
  "bon", "excellent", "excellente", "minimum", "environ", "savoir", "pouvoir", "sens", "niveau",
  "rejoindre", "integrer", "assurer", "gerer", "participer", "contribuer", "developper",
  // English
  "the", "and", "for", "with", "that", "this", "from", "your", "our", "you", "will", "are",
  "have", "has", "been", "about", "into", "over", "such", "more", "most", "other", "than",
  "very", "well", "role", "position", "team", "company", "work", "working", "job", "candidate",
  "looking", "seeking", "join", "strong", "ability", "experience", "years", "skills", "required",
  "preferred", "responsibilities", "requirements", "including", "across", "within", "using",
  "good", "great", "ideal", "ideally", "must", "should", "able", "knowledge", "level",
  // German
  "und", "der", "die", "das", "mit", "für", "von", "aus", "bei", "nach", "über", "unter",
  "oder", "aber", "auch", "noch", "sind", "wird", "werden", "haben", "eine", "einen", "einem",
  "einer", "unser", "unsere", "ihre", "ihren", "ihrem", "sowie", "durch", "stelle", "aufgaben",
  "profil", "team", "unternehmen", "arbeit", "erfahrung", "jahre", "kenntnisse", "suchen",
  "sehr", "gute", "guten", "mindestens", "idealerweise", "sicherer", "umgang",
  // Luxembourgish
  "mat", "fir", "vun", "op", "an", "oder", "och", "sinn", "huet", "hunn", "eng", "eise", "är",
  "posten", "sichen", "ekipp", "aarbecht",
].map((w) => w.normalize("NFD").replace(/[\u0300-\u036f]/g, "")));

const KNOWN_SKILLS_AND_TERMS = [
  // Tech & digital
  "javascript", "typescript", "react", "next.js", "nextjs", "vue", "angular", "node.js", "nodejs",
  "python", "java", "c#", "c++", "sql", "postgresql", "mysql", "mongodb", "docker", "kubernetes",
  "aws", "azure", "gcp", "git", "github", "ci/cd", "rest", "api", "graphql", "html", "css",
  "tailwind", "figma", "adobe", "photoshop", "illustrator", "indesign", "canva", "linux",
  "excel", "power bi", "powerpoint", "word", "sap", "salesforce", "hubspot", "jira", "notion",
  "slack", "google analytics", "seo", "sea", "crm", "erp", "tableau", "scrum", "agile", "kanban",
  "data analysis", "machine learning", "cybersecurity", "cloud", "devops", "ux", "ui",
  // Business, finance, ops, retail, hospitality
  "gestion de projet", "project management", "projektmanagement", "service client",
  "customer service", "kundenservice", "comptabilité", "accounting", "buchhaltung",
  "finance", "audit", "contrôle de gestion", "marketing", "communication", "vente", "sales",
  "vertrieb", "négociation", "negotiation", "logistique", "logistics", "supply chain",
  "ressources humaines", "human resources", "recrutement", "recruitment", "juridique", "legal",
  "compliance", "aml", "kyc", "b2b", "b2c", "prospection", "merchandising", "caisse",
  "accueil", "gestion des stocks", "inventory", "reporting", "budget", "kpi", "leadership",
  "management", "coaching", "formation", "planning", "organisation", "qualité", "iso",
  "rgpd", "gdpr", "rse", "esg", "banque", "assurance", "immobilier", "santé", "enseignement",
  // Languages
  "français", "french", "französisch", "anglais", "english", "englisch", "allemand", "german",
  "deutsch", "luxembourgeois", "luxembourgish", "luxemburgisch", "lëtzebuergesch",
  "espagnol", "spanish", "italien", "portugais", "néerlandais",
  // Soft skills
  "autonomie", "autonomy", "rigueur", "rigor", "esprit d'équipe", "teamwork", "teamfähigkeit",
  "polyvalence", "adaptabilité", "adaptability", "écoute", "résolution de problèmes",
  "problem solving", "analyse", "synthèse", "créativité", "creativity", "ponctualité",
  // Qualifications
  "bac+2", "bac+3", "bac+5", "bachelor", "master", "mba", "bts", "but", "licence", "doctorat",
  "phd", "permis b", "driver's license", "führerschein", "certification", "diplôme",
];

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "'");
}

function buildCvCorpus(cv: CvDocument): string {
  const parts: string[] = [
    cv.personal.jobTitle,
    cv.personal.drivingLicense,
    cv.summary,
    ...cv.experience.flatMap((e) => [e.role, e.company, e.description]),
    ...cv.education.flatMap((e) => [e.degree, e.school, e.details]),
    ...cv.skills.flatMap((s) => [s.name, s.category]),
    ...cv.languages.flatMap((l) => [l.language, l.level, l.details]),
    ...cv.projects.flatMap((p) => [p.name, p.role, p.technologies, p.description]),
    ...cv.certifications.flatMap((c) => [c.name, c.issuer]),
    ...cv.interests.flatMap((i) => [i.name, i.details]),
    ...cv.additional.flatMap((a) => [a.label, a.value]),
    ...cv.customSections.flatMap((cs) => [
      cs.title,
      ...cs.items.flatMap((it) => [it.title, it.subtitle, it.description]),
    ]),
  ];
  return normalizeText(parts.filter(Boolean).join(" \n "));
}

function extractCandidateKeywords(jobTitle: string, jobText: string): {
  skills: string[];
  qualifications: string[];
  keywords: string[];
} {
  const fullRaw = `${jobTitle}\n${jobText}`;
  const fullNorm = normalizeText(fullRaw);

  const detectedSkills = new Map<string, string>();
  const detectedQualifications = new Set<string>();

  for (const term of KNOWN_SKILLS_AND_TERMS) {
    const normTerm = normalizeText(term);
    const escaped = normTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, "i");
    if (regex.test(fullNorm)) {
      if (
        ["bac+2", "bac+3", "bac+5", "bachelor", "master", "mba", "bts", "but", "licence", "doctorat", "phd", "permis b", "driver's license", "führerschein", "certification", "diplôme"].includes(
          term
        )
      ) {
        detectedQualifications.add(term);
      } else {
        detectedSkills.set(normTerm, term);
      }
    }
  }

  // Extract additional high-signal tokens from job text
  const rawTokens = fullRaw
    .replace(/[^\p{L}\p{N}+#./-]/gu, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^[.,/-]+|[.,/-]+$/g, ""))
    .filter((w) => w.length >= 3 && w.length <= 28 && !/^\d+$/.test(w));

  const freq = new Map<string, { display: string; count: number }>();
  for (const token of rawTokens) {
    const norm = normalizeText(token);
    if (STOPWORDS.has(norm) || norm.length < 3) continue;
    const prev = freq.get(norm);
    if (prev) {
      prev.count += 1;
    } else {
      freq.set(norm, { display: token, count: 1 });
    }
  }

  // Prioritize known skills + title words + repeated meaningful tokens
  const titleWords = normalizeText(jobTitle)
    .split(/[^a-z0-9+#.-]+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));

  const ranked = new Map<string, { display: string; weight: number }>();

  for (const [norm, display] of detectedSkills.entries()) {
    ranked.set(norm, { display, weight: 10 });
  }
  for (const q of detectedQualifications) {
    ranked.set(normalizeText(q), { display: q, weight: 8 });
  }
  for (const tw of titleWords) {
    const entry = freq.get(tw);
    if (entry && !ranked.has(tw)) {
      ranked.set(tw, { display: entry.display, weight: 7 });
    }
  }
  for (const [norm, data] of freq.entries()) {
    if (!ranked.has(norm) && data.count >= 2) {
      ranked.set(norm, { display: data.display, weight: 3 + Math.min(4, data.count) });
    }
  }

  // Fallback if short job description
  if (ranked.size < 8) {
    for (const [norm, data] of freq.entries()) {
      if (!ranked.has(norm) && norm.length >= 5) {
        ranked.set(norm, { display: data.display, weight: 1 });
      }
      if (ranked.size >= 14) break;
    }
  }

  const sortedKeywords = [...ranked.entries()]
    .sort((a, b) => b[1].weight - a[1].weight)
    .slice(0, 22)
    .map(([, val]) => val.display);

  return {
    skills: [...detectedSkills.values()],
    qualifications: [...detectedQualifications],
    keywords: sortedKeywords,
  };
}

export function analyzeJobMatch(
  cv: CvDocument,
  jobTitle: string,
  jobDescription: string,
  uiLocale: SupportedLocale
): JobMatchAnalysis {
  const cvCorpus = buildCvCorpus(cv);
  const { skills, qualifications, keywords } = extractCandidateKeywords(jobTitle, jobDescription);

  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  for (const kw of keywords) {
    const norm = normalizeText(kw);
    const escaped = norm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, "i");
    if (regex.test(cvCorpus)) {
      matchedKeywords.push(kw);
    } else {
      missingKeywords.push(kw);
    }
  }

  const keywordScore =
    keywords.length > 0 ? Math.round((matchedKeywords.length / keywords.length) * 100) : 0;

  // ATS readiness checks
  const hasContact = Boolean(cv.personal.email.trim() && (cv.personal.phone.trim() || cv.personal.city.trim()));
  const hasTitle = Boolean(cv.personal.jobTitle.trim());
  const isCleanLayout = ["ats", "minimalist", "corporate", "executive", "first-job", "academic", "europass"].includes(
    cv.templateId
  );
  const hasStructuredDates =
    cv.experience.every((e) => Boolean(e.startDate.trim())) &&
    cv.education.every((e) => Boolean(e.startDate.trim()));
  const hasBullets = cv.experience.length === 0 || cv.experience.some((e) => e.description.trim().length > 25);

  const atsSignals = [hasContact, hasTitle, isCleanLayout, hasStructuredDates, hasBullets];
  const atsScore = Math.round((atsSignals.filter(Boolean).length / atsSignals.length) * 100);

  const combinedScore =
    keywords.length > 0 ? Math.round(keywordScore * 0.72 + atsScore * 0.28) : atsScore;

  const t = {
    fr: {
      contactOk: "Coordonnées complètes en texte sélectionnable (e-mail et téléphone/ville).",
      contactKo: "Complétez votre e-mail et votre téléphone pour ne bloquer aucun filtre recruteur.",
      titleOk: "Un intitulé de poste clair apparaît en haut du CV.",
      titleKo: "Ajoutez un titre de poste proche de l'intitulé de l'offre visée.",
      layoutOk: "Structure lisible et hiérarchie claire pour les systèmes ATS.",
      layoutKo: "Pour les grands portails automatisés, envisagez le modèle « Compatible ATS » ou « Minimaliste ».",
      datesOk: "Les dates de parcours sont renseignées de façon structurée.",
      datesKo: "Renseignez les dates de début pour chaque expérience et formation.",
      bulletsOk: "Vos expériences comportent des descriptions exploitables par recherche de mots-clés.",
      bulletsKo: "Décrivez vos réalisations concrètes sous forme de points courts avec les termes du métier.",
      recAddMissing: (list: string) =>
        `Si vous possédez réellement ces compétences, intégrez-les naturellement dans votre profil ou vos compétences : ${list}.`,
      recMatchTitle: (title: string) =>
        `Adaptez votre titre de poste en haut du CV pour faire écho à « ${title} » (tout en restant fidèle à votre niveau réel).`,
      recSummary: "Ajoutez ou adaptez votre présentation professionnelle (3 lignes) pour refléter les priorités de cette annonce.",
      recStrong: "Très bon alignement lexical avec l'annonce ! Relisez vos expériences pour mettre les résultats les plus pertinents en premier.",
    },
    en: {
      contactOk: "Complete selectable contact details (email and phone/city).",
      contactKo: "Add both email and phone/location so recruiter tools can parse your contact info.",
      titleOk: "Clear target job title at the top of the resume.",
      titleKo: "Add a target job title aligned with the posting.",
      layoutOk: "Clean reading hierarchy well suited for ATS parsers.",
      layoutKo: "For strict online portals, consider switching to the « ATS Optimized » or « Minimalist » template.",
      datesOk: "Chronological start dates are cleanly structured.",
      datesKo: "Fill in start dates across all experience and education entries.",
      bulletsOk: "Experience descriptions provide searchable keyword context.",
      bulletsKo: "Add concise bullet points describing concrete duties and outcomes.",
      recAddMissing: (list: string) =>
        `If you genuinely have these skills, weave them naturally into your summary or skills section: ${list}.`,
      recMatchTitle: (title: string) =>
        `Align your resume headline closely with "${title}" while staying truthful to your background.`,
      recSummary: "Add or tailor your 3-line professional summary to address the core needs of this posting.",
      recStrong: "Strong keyword alignment with the posting! Reorder your strongest relevant bullets to the top.",
    },
    de: {
      contactOk: "Vollständige Kontaktdaten als markierbarer Text vorhanden.",
      contactKo: "Ergänzen Sie E-Mail und Telefon/Ort für eine saubere Erfassung.",
      titleOk: "Klare Zielposition im Kopfbereich vorhanden.",
      titleKo: "Ergänzen Sie eine zur Ausschreibung passende Zielposition.",
      layoutOk: "Klare Struktur mit guter Lesbarkeit für ATS-Systeme.",
      layoutKo: "Für strenge Online-Portale empfiehlt sich die Vorlage « ATS-Optimiert » oder « Minimalistisch ».",
      datesOk: "Zeiträume sind strukturiert eingetragen.",
      datesKo: "Tragen Sie Startdaten für alle Stationen ein.",
      bulletsOk: "Aufgabenbeschreibungen liefern wertvollen Kontext für Schlagwortsuchen.",
      bulletsKo: "Beschreiben Sie Aufgaben und Ergebnisse mit konkreten Fachbegriffen.",
      recAddMissing: (list: string) =>
        `Falls Sie diese Kompetenzen tatsächlich besitzen, ergänzen Sie sie gezielt im Profil oder den Kompetenzen: ${list}.`,
      recMatchTitle: (title: string) =>
        `Passen Sie Ihren Kopftitel passend zu „${title}“ an (wahrheitsgemäß zu Ihrem Profil).`,
      recSummary: "Passen Sie Ihr kurzes Berufsprofil auf die Schwerpunkte dieser Stelle an.",
      recStrong: "Sehr gute Übereinstimmung! Stellen Sie die relevantesten Erfolge an den Anfang.",
    },
    lb: {
      contactOk: "Komplett Kontaktdonnéeën als markéierbaren Text präsent.",
      contactKo: "Füügt E-Mail an Telefon/Stad derbäi fir eng komplett Erfaassung.",
      titleOk: "E kloere Posten-Titel steet uewen um CV.",
      titleKo: "Füügt en Titel derbäi deen zu der Annonce passt.",
      layoutOk: "Kloer Struktur mat gudder Liesbarkeet fir ATS-Systemer.",
      layoutKo: "Fir automatiséiert Portaler kënnt Dir op de Modell « ATS-Kompatibel » wiesselen.",
      datesOk: "D'Datumen si kloer strukturéiert.",
      datesKo: "Gitt Ufanksdatumen fir all Erfahrung an Ausbildung un.",
      bulletsOk: "Är Beschreiwunge bidden gudde Kontext fir Schlësselwierder.",
      bulletsKo: "Beschreift Är konkret Missiounen a Resultater a kuerze Punkten.",
      recAddMissing: (list: string) =>
        `Wann Dir dës Kompetenze wierklech beherrscht, integréiert se natierlech an Äre CV: ${list}.`,
      recMatchTitle: (title: string) =>
        `Passt Ären Titel uewen um CV un „${title}“ un (éierlech zu Ärem Profil).`,
      recSummary: "Passt Äre beruffleche Profil (3 Zeilen) un d'Prioritéite vun dëser Annonce un.",
      recStrong: "Ganz gutt Iwwereneestëmmung! Setzt déi relevantst Resultater un den Ufank.",
    },
  }[uiLocale];

  const atsChecks = [
    { ok: hasContact, text: hasContact ? t.contactOk : t.contactKo },
    { ok: hasTitle, text: hasTitle ? t.titleOk : t.titleKo },
    { ok: isCleanLayout, text: isCleanLayout ? t.layoutOk : t.layoutKo },
    { ok: hasStructuredDates, text: hasStructuredDates ? t.datesOk : t.datesKo },
    { ok: hasBullets, text: hasBullets ? t.bulletsOk : t.bulletsKo },
  ];

  const recommendations: string[] = [];
  if (missingKeywords.length > 0) {
    recommendations.push(t.recAddMissing(missingKeywords.slice(0, 6).join(", ")));
  }
  if (jobTitle.trim() && !normalizeText(cv.personal.jobTitle).includes(normalizeText(jobTitle).slice(0, 12))) {
    recommendations.push(t.recMatchTitle(jobTitle.trim()));
  }
  if (cv.summary.trim().length < 40) {
    recommendations.push(t.recSummary);
  }
  if (keywordScore >= 70) {
    recommendations.push(t.recStrong);
  }

  return {
    score: combinedScore,
    keywordScore,
    atsScore,
    matchedKeywords,
    missingKeywords,
    detectedSkills: skills,
    detectedQualifications: qualifications,
    recommendations,
    atsChecks,
  };
}
