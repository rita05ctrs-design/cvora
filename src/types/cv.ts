export type SupportedLocale = "fr" | "en" | "de" | "lb";

export type TemplateId =
  | "modern"
  | "minimalist"
  | "elegant"
  | "professional"
  | "corporate"
  | "creative"
  | "executive"
  | "student"
  | "first-job"
  | "academic"
  | "europass"
  | "ats";

export type CoreSectionId =
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "languages"
  | "projects"
  | "certifications"
  | "interests"
  | "additional";

export type EditorStepId = "personal" | CoreSectionId | string;

export type SkillLevel = 1 | 2 | 3 | 4 | 5;

export type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2" | "native";

export interface PersonalInfo {
  firstName: string;
  lastName: string;
  jobTitle: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  website: string;
  linkedin: string;
  github: string;
  photoDataUrl: string;
  drivingLicense: string;
  nationality: string;
  availability: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string; // YYYY-MM or YYYY or free text
  endDate: string;
  current: boolean;
  description: string; // newline bullets supported
}

export interface EducationItem {
  id: string;
  degree: string;
  school: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  details: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  level: SkillLevel;
}

export interface LanguageItem {
  id: string;
  language: string;
  level: CefrLevel;
  details: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  url: string;
  startDate: string;
  endDate: string;
  description: string;
  technologies: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  credentialUrl: string;
}

export interface InterestItem {
  id: string;
  name: string;
  details: string;
}

export interface AdditionalItem {
  id: string;
  label: string;
  value: string;
}

export interface CustomSectionItem {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface CustomSection {
  id: string;
  title: string;
  sourceSection?: CoreSectionId;
  items: CustomSectionItem[];
}

export interface CvDesign {
  accentColor: string;
  density: "compact" | "standard" | "spacious";
  fontScale: "sm" | "md" | "lg";
  showPhoto: boolean;
  showSkillLevels: boolean;
}

export interface CvDocument {
  id: string;
  title: string;
  language: SupportedLocale;
  templateId: TemplateId;
  updatedAt: string;
  createdAt: string;
  personal: PersonalInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillItem[];
  languages: LanguageItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  interests: InterestItem[];
  additional: AdditionalItem[];
  customSections: CustomSection[];
  sectionOrder: string[];
  hiddenSections: string[];
  sectionTitles: Record<string, string>;
  design: CvDesign;
}

export const DEFAULT_SECTION_ORDER: CoreSectionId[] = [
  "summary",
  "experience",
  "education",
  "skills",
  "languages",
  "projects",
  "certifications",
  "interests",
  "additional",
];

export function createId(prefix = "id"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function createEmptyCv(options?: {
  title?: string;
  language?: SupportedLocale;
  templateId?: TemplateId;
  accentColor?: string;
}): CvDocument {
  const now = new Date().toISOString();
  const lang = options?.language ?? "fr";
  const defaultTitles: Record<SupportedLocale, string> = {
    fr: "Mon CV",
    en: "My Resume",
    de: "Mein Lebenslauf",
    lb: "Mäi CV",
  };
  const templateId = options?.templateId ?? "modern";
  const sectionOrder: string[] =
    templateId === "student" || templateId === "academic"
      ? [
          "summary",
          "education",
          "projects",
          "experience",
          "skills",
          "languages",
          "certifications",
          "interests",
          "additional",
        ]
      : templateId === "first-job"
        ? [
            "summary",
            "skills",
            "education",
            "projects",
            "experience",
            "languages",
            "certifications",
            "interests",
            "additional",
          ]
        : [...DEFAULT_SECTION_ORDER];

  return {
    id: createId("cv"),
    title: options?.title ?? defaultTitles[lang],
    language: lang,
    templateId,
    createdAt: now,
    updatedAt: now,
    personal: {
      firstName: "",
      lastName: "",
      jobTitle: "",
      email: "",
      phone: "",
      city: "",
      country: "",
      website: "",
      linkedin: "",
      github: "",
      photoDataUrl: "",
      drivingLicense: "",
      nationality: "",
      availability: "",
    },
    summary: "",
    experience: [],
    education: [],
    skills: [],
    languages: [],
    projects: [],
    certifications: [],
    interests: [],
    additional: [],
    customSections: [],
    sectionOrder,
    hiddenSections: [],
    sectionTitles: {},
    design: {
      accentColor: options?.accentColor ?? "#1d4ed8",
      density: "standard",
      fontScale: "md",
      showPhoto: true,
      showSkillLevels: true,
    },
  };
}
