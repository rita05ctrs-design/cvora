import {
  createEmptyCv,
  createId,
  type CefrLevel,
  type CvDocument,
  type SupportedLocale,
} from "@/types/cv";

export interface ParsedCvResult {
  document: CvDocument;
  rawTextLength: number;
  warnings: string[];
  extractedCounts: {
    experience: number;
    education: number;
    skills: number;
    languages: number;
  };
}

const SECTION_PATTERNS: { key: string; regex: RegExp }[] = [
  {
    key: "summary",
    regex: /^(profil|profil professionnel|résumé|à propos|présentation|summary|professional summary|about me|profile|berufsprofil|kurzprofil|über mich|beruffleche profil)$/i,
  },
  {
    key: "experience",
    regex: /^(expériences?|expériences? professionnelles?|parcours professionnel|work experience|experience|employment|professional experience|berufserfahrung|beruflicher werdegang|beruffserfahrung)$/i,
  },
  {
    key: "education",
    regex: /^(formation|formations|études|éducation|diplômes|formation et diplômes|education|academic background|ausbildung|studium|ausbildung & studium|ausbildung & diplomer)$/i,
  },
  {
    key: "skills",
    regex: /^(compétences|compétences clés|compétences techniques|savoir-faire|skills|core competencies|technical skills|kompetenzen|fähigkeiten|kenntnisse)$/i,
  },
  {
    key: "languages",
    regex: /^(langues|langues parlées|languages|sprachen|sprachkenntnisse|sproochen)$/i,
  },
  {
    key: "projects",
    regex: /^(projets|projets personnels|projects|personal projects|projekte|perséinlech projeten)$/i,
  },
  {
    key: "certifications",
    regex: /^(certifications?|diplômes et certifications|certificates|licenses|zertifikate|zertifikater)$/i,
  },
  {
    key: "interests",
    regex: /^(centres d'intérêt|intérêts|loisirs|interests|hobbies|interessen)$/i,
  },
];

function detectLanguageFromText(text: string): SupportedLocale {
  const lower = text.toLowerCase();
  if (/\b(beruffserfahrung|sproochen|lëtzebuergesch|ausbildung & diplomer)\b/.test(lower)) return "lb";
  if (/\b(berufserfahrung|kenntnisse|ausbildung|muttersprache|lebenslauf)\b/.test(lower)) return "de";
  if (/\b(work experience|professional summary|skills|education|present)\b/.test(lower) && !/\b(expériences|compétences|formation)\b/.test(lower)) {
    return "en";
  }
  return "fr";
}

function parseCefrFromLine(line: string): CefrLevel {
  const upper = line.toUpperCase();
  if (/MATERNELLE|NATIVE|MUTTERSPRACHE|MAMMESPROOCH|BILINGUE|BILINGUAL/.test(upper)) return "native";
  if (/\bC2\b/.test(upper)) return "C2";
  if (/\bC1\b|AVANC|ADVANCED|VERHANDLUNGSSICHER/.test(upper)) return "C1";
  if (/\bB2\b|COURANT|FLUENT|FLIESSEND|FLÉISSEND/.test(upper)) return "B2";
  if (/\bB1\b|INTERM|GUT|GUTT/.test(upper)) return "B1";
  if (/\bA2\b/.test(upper)) return "A2";
  if (/\bA1\b|DÉBUTANT|BEGINNER|ANFÄNGER/.test(upper)) return "A1";
  return "B2";
}

export function parseRawTextToCv(rawText: string, fileName?: string): ParsedCvResult {
  const warnings: string[] = [];
  const cleaned = rawText.replace(/\r\n/g, "\n").replace(/\t/g, " ").trim();
  const lines = cleaned
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const detectedLang = detectLanguageFromText(cleaned);
  const baseTitle = fileName ? fileName.replace(/\.(pdf|docx|txt|json)$/i, "") : undefined;
  const doc = createEmptyCv({ title: baseTitle, language: detectedLang });

  // Extract contact primitives globally
  const emailMatch = cleaned.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  if (emailMatch) doc.personal.email = emailMatch[0];

  const phoneMatch = cleaned.match(/(?:\+|00)?\d{1,3}[\s.-]?(?:\(?\d{1,4}\)?[\s.-]?){2,5}\d{2,4}/);
  if (phoneMatch && phoneMatch[0].replace(/\D/g, "").length >= 7) {
    doc.personal.phone = phoneMatch[0].trim();
  }

  const linkedinMatch = cleaned.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[^\s,;)]+/i);
  if (linkedinMatch) doc.personal.linkedin = linkedinMatch[0];

  const githubMatch = cleaned.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[^\s,;)]+/i);
  if (githubMatch) doc.personal.github = githubMatch[0];

  // Partition into header + sections
  const buckets: Record<string, string[]> = { header: [] };
  let currentSection = "header";

  for (const line of lines) {
    const normalizedHeading = line.replace(/[:•\-_—]+$/g, "").trim();
    const matched = SECTION_PATTERNS.find((sp) => sp.regex.test(normalizedHeading));
    if (matched) {
      currentSection = matched.key;
      if (!buckets[currentSection]) buckets[currentSection] = [];
      continue;
    }
    if (!buckets[currentSection]) buckets[currentSection] = [];
    buckets[currentSection].push(line);
  }

  // Name and job title from top header lines
  const headerCandidateLines = (buckets.header || []).filter(
    (l) => !l.includes("@") && !/linkedin|github|http/i.test(l) && !/^\+?\d[\d\s.-]{6,}$/.test(l)
  );
  if (headerCandidateLines.length > 0) {
    const nameLine = headerCandidateLines[0].replace(/^(curriculum vitae|cv|lebenslauf)\s*[-:]?\s*/i, "").trim();
    const nameParts = nameLine.split(/\s+/).filter(Boolean);
    if (nameParts.length >= 2 && nameParts.length <= 4) {
      doc.personal.firstName = nameParts[0];
      doc.personal.lastName = nameParts.slice(1).join(" ");
    } else if (nameParts.length === 1) {
      doc.personal.firstName = nameParts[0];
    }
    if (headerCandidateLines.length > 1 && headerCandidateLines[1].length <= 80) {
      doc.personal.jobTitle = headerCandidateLines[1];
    }
  }

  // Summary
  if (buckets.summary?.length) {
    doc.summary = buckets.summary.join(" ").slice(0, 700);
  }

  // Experience parser (date-anchored blocks)
  const dateRangeRe = /(\b(?:19|20)\d{2}\b)\s*(?:[-–—àto/]+)\s*(\b(?:19|20)\d{2}\b|présent|present|aujourd'hui|actuel|heute|haut|aktuell)/i;

  if (buckets.experience?.length) {
    let currentItem: {
      role: string;
      company: string;
      startDate: string;
      endDate: string;
      current: boolean;
      desc: string[];
    } | null = null;

    const flushExp = () => {
      if (currentItem && (currentItem.role || currentItem.company || currentItem.desc.length)) {
        doc.experience.push({
          id: createId("exp"),
          role: currentItem.role || "Poste",
          company: currentItem.company,
          location: "",
          startDate: currentItem.startDate,
          endDate: currentItem.endDate,
          current: currentItem.current,
          description: currentItem.desc.join("\n"),
        });
      }
      currentItem = null;
    };

    for (const line of buckets.experience) {
      const dm = line.match(dateRangeRe);
      if (dm) {
        flushExp();
        const isCurrent = /présent|present|aujourd|actuel|heute|haut|aktuell/i.test(dm[2]);
        const rest = line.replace(dateRangeRe, "").replace(/[|—–-]+\s*$/, "").trim();
        const [rolePart, companyPart] = rest.split(/\s*(?:\||—|–|-|chez|at|bei)\s*/i);
        currentItem = {
          role: (rolePart || rest).trim(),
          company: (companyPart || "").trim(),
          startDate: dm[1],
          endDate: isCurrent ? "" : dm[2],
          current: isCurrent,
          desc: [],
        };
      } else if (!currentItem) {
        currentItem = {
          role: line.slice(0, 80),
          company: "",
          startDate: "",
          endDate: "",
          current: false,
          desc: [],
        };
      } else if (!currentItem.company && !line.startsWith("•") && !line.startsWith("-") && line.length < 65 && currentItem.desc.length === 0) {
        currentItem.company = line;
      } else {
        currentItem.desc.push(line.replace(/^[•\-*▪]\s*/, ""));
      }
    }
    flushExp();
  }

  // Education parser
  if (buckets.education?.length) {
    let currentEdu: {
      degree: string;
      school: string;
      startDate: string;
      endDate: string;
      details: string[];
    } | null = null;

    const flushEdu = () => {
      if (currentEdu && (currentEdu.degree || currentEdu.school)) {
        doc.education.push({
          id: createId("edu"),
          degree: currentEdu.degree || "Formation",
          school: currentEdu.school,
          location: "",
          startDate: currentEdu.startDate,
          endDate: currentEdu.endDate,
          current: false,
          details: currentEdu.details.join(" "),
        });
      }
      currentEdu = null;
    };

    for (const line of buckets.education) {
      const dm = line.match(dateRangeRe);
      const singleYear = !dm ? line.match(/\b((?:19|20)\d{2})\b/) : null;
      if (dm || singleYear) {
        flushEdu();
        const rest = line
          .replace(dateRangeRe, "")
          .replace(/\b(?:19|20)\d{2}\b/, "")
          .replace(/^[|—–\s-]+|[|—–\s-]+$/g, "")
          .trim();
        const [deg, sch] = rest.split(/\s*(?:\||—|–|-|,)\s*/);
        currentEdu = {
          degree: (deg || rest).trim(),
          school: (sch || "").trim(),
          startDate: dm ? dm[1] : singleYear ? singleYear[1] : "",
          endDate: dm && !/présent|present|heute|haut/i.test(dm[2]) ? dm[2] : "",
          details: [],
        };
      } else if (!currentEdu) {
        currentEdu = { degree: line, school: "", startDate: "", endDate: "", details: [] };
      } else if (!currentEdu.school && line.length < 80) {
        currentEdu.school = line;
      } else {
        currentEdu.details.push(line);
      }
    }
    flushEdu();
  }

  // Skills parser
  if (buckets.skills?.length) {
    const rawSkills = buckets.skills
      .join(", ")
      .split(/[,•|·;•\n]+/)
      .map((s) => s.replace(/^[-*]\s*/, "").trim())
      .filter((s) => s.length >= 2 && s.length <= 45);
    const unique = [...new Set(rawSkills)].slice(0, 20);
    doc.skills = unique.map((name) => ({
      id: createId("sk"),
      name,
      category: "",
      level: 4,
    }));
  }

  // Languages parser
  if (buckets.languages?.length) {
    const langLines = buckets.languages
      .join("\n")
      .split(/[,;\n]+/)
      .map((l) => l.replace(/^[•\-*]\s*/, "").trim())
      .filter((l) => l.length >= 2 && l.length <= 60);

    for (const entry of langLines.slice(0, 8)) {
      const langName = entry.split(/[:(\-–—]/)[0].trim();
      if (langName.length >= 2) {
        doc.languages.push({
          id: createId("lang"),
          language: langName,
          level: parseCefrFromLine(entry),
          details: "",
        });
      }
    }
  }

  // Projects & Certifications & Interests
  if (buckets.projects?.length) {
    for (const line of buckets.projects.slice(0, 6)) {
      const [name, desc] = line.split(/\s*[:—–-]\s*/);
      doc.projects.push({
        id: createId("proj"),
        name: (name || line).replace(/^[•\-*]\s*/, "").trim(),
        role: "",
        url: "",
        startDate: "",
        endDate: "",
        description: desc || "",
        technologies: "",
      });
    }
  }

  if (buckets.certifications?.length) {
    for (const line of buckets.certifications.slice(0, 6)) {
      const [name, issuer] = line.split(/\s*(?:[-–—|]|par|by)\s*/i);
      doc.certifications.push({
        id: createId("cert"),
        name: (name || line).replace(/^[•\-*]\s*/, "").trim(),
        issuer: (issuer || "").trim(),
        date: line.match(/\b(19|20)\d{2}\b/)?.[0] ?? "",
        credentialUrl: "",
      });
    }
  }

  if (buckets.interests?.length) {
    const items = buckets.interests
      .join(", ")
      .split(/[,•·;\n]+/)
      .map((i) => i.replace(/^[-*]\s*/, "").trim())
      .filter((i) => i.length >= 2 && i.length <= 45)
      .slice(0, 8);
    doc.interests = items.map((name) => ({ id: createId("int"), name, details: "" }));
  }

  if (!doc.personal.firstName && !doc.personal.email) {
    warnings.push("Coordonnées non détectées automatiquement — complétez l'étape Identité.");
  }
  if (doc.experience.length === 0 && doc.education.length === 0) {
    warnings.push("La structure du fichier source était peu standard : vérifiez et ajustez vos expériences et formations.");
  }

  return {
    document: doc,
    rawTextLength: cleaned.length,
    warnings,
    extractedCounts: {
      experience: doc.experience.length,
      education: doc.education.length,
      skills: doc.skills.length,
      languages: doc.languages.length,
    },
  };
}
