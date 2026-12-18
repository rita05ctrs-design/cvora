import {
  createEmptyCv,
  createId,
  DEFAULT_SECTION_ORDER,
  type CvDocument,
  type SupportedLocale,
  type TemplateId,
} from "@/types/cv";

const STORAGE_KEY = "cvora_documents_v1";
const ACTIVE_ID_KEY = "cvora_active_cv_id";

export function normalizeCvDocument(raw: Partial<CvDocument>): CvDocument {
  const base = createEmptyCv({
    language: (raw.language as SupportedLocale) || "fr",
    templateId: (raw.templateId as TemplateId) || "modern",
  });
  const sectionOrder = Array.isArray(raw.sectionOrder) && raw.sectionOrder.length > 0
    ? raw.sectionOrder
    : [...DEFAULT_SECTION_ORDER];

  // Ensure every core section exists in sectionOrder so nothing disappears unexpectedly
  const orderSet = new Set(sectionOrder);
  for (const core of DEFAULT_SECTION_ORDER) {
    if (!orderSet.has(core)) {
      sectionOrder.push(core);
      orderSet.add(core);
    }
  }

  return {
    ...base,
    ...raw,
    id: raw.id || base.id,
    title: raw.title || base.title,
    createdAt: raw.createdAt || base.createdAt,
    updatedAt: raw.updatedAt || new Date().toISOString(),
    personal: { ...base.personal, ...(raw.personal || {}) },
    summary: typeof raw.summary === "string" ? raw.summary : "",
    experience: Array.isArray(raw.experience) ? raw.experience : [],
    education: Array.isArray(raw.education) ? raw.education : [],
    skills: Array.isArray(raw.skills) ? raw.skills : [],
    languages: Array.isArray(raw.languages) ? raw.languages : [],
    projects: Array.isArray(raw.projects) ? raw.projects : [],
    certifications: Array.isArray(raw.certifications) ? raw.certifications : [],
    interests: Array.isArray(raw.interests) ? raw.interests : [],
    additional: Array.isArray(raw.additional) ? raw.additional : [],
    customSections: Array.isArray(raw.customSections) ? raw.customSections : [],
    sectionOrder,
    hiddenSections: Array.isArray(raw.hiddenSections) ? raw.hiddenSections : [],
    sectionTitles: raw.sectionTitles && typeof raw.sectionTitles === "object" ? raw.sectionTitles : {},
    design: { ...base.design, ...(raw.design || {}) },
  };
}

export function loadLocalCvs(): CvDocument[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => normalizeCvDocument(item))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  } catch {
    return [];
  }
}

export function saveLocalCvs(list: CvDocument[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Handle quota exceeded gracefully without crashing the editor
  }
}

export function getLocalCvById(id: string): CvDocument | null {
  const all = loadLocalCvs();
  return all.find((c) => c.id === id) ?? null;
}

export function upsertLocalCv(doc: CvDocument): CvDocument[] {
  const all = loadLocalCvs();
  const normalized = normalizeCvDocument({ ...doc, updatedAt: new Date().toISOString() });
  const idx = all.findIndex((c) => c.id === normalized.id);
  if (idx >= 0) {
    all[idx] = normalized;
  } else {
    all.unshift(normalized);
  }
  saveLocalCvs(all);
  setActiveCvId(normalized.id);
  return all;
}

export function deleteLocalCv(id: string): CvDocument[] {
  const filtered = loadLocalCvs().filter((c) => c.id !== id);
  saveLocalCvs(filtered);
  return filtered;
}

export function duplicateCvDocument(source: CvDocument, copyLabel = "Copie"): CvDocument {
  const now = new Date().toISOString();
  const cloned = structuredClone(source);
  return {
    ...cloned,
    id: createId("cv"),
    title: `${source.title} (${copyLabel})`,
    createdAt: now,
    updatedAt: now,
  };
}

export function setActiveCvId(id: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ACTIVE_ID_KEY, id);
  } catch {}
}

export function getActiveCvId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(ACTIVE_ID_KEY);
  } catch {
    return null;
  }
}
