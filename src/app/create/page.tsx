"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  Download,
  Eye,
  GraduationCap,
  Info,
  Loader2,
  Plus,
  Sparkles,
  User,
  Wand2,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { useApp } from "@/components/providers/AppProviders";
import {
  CAREER_SECTORS,
  COMMON_INTEREST_CHIPS,
  composeSmartSummary,
  type ExperienceLevel,
  type SummaryTone,
} from "@/lib/express/careerCatalog";
import { ACCENT_SWATCHES, TEMPLATES } from "@/lib/templates/registry";
import { A4PreviewCanvas } from "@/components/templates/A4PreviewCanvas";
import { PreviewDownloadModal } from "@/components/editor/PreviewDownloadModal";
import {
  DEFAULT_SECTION_ORDER,
  createId,
  type CefrLevel,
  type CvDocument,
  type SupportedLocale,
  type TemplateId,
} from "@/types/cv";

const LEVELS: { id: ExperienceLevel; label: Record<SupportedLocale, string>; sub: Record<SupportedLocale, string> }[] = [
  {
    id: "beginner",
    label: { fr: "Débutant / Étudiant", en: "Student / First job", de: "Einsteiger / Studium", lb: "Ufänger / Student" },
    sub: { fr: "0 expérience ou stage", en: "0 exp or internship", de: "0 Erf. oder Praktikum", lb: "0 Erf. oder Stage" },
  },
  {
    id: "junior",
    label: { fr: "Junior (1–2 ans)", en: "Junior (1–2 yrs)", de: "Junior (1–2 J.)", lb: "Junior (1–2 Joer)" },
    sub: { fr: "Premières expériences", en: "Early career", de: "Erste Praxis", lb: "Éischt Praxis" },
  },
  {
    id: "mid",
    label: { fr: "Confirmé (3–6 ans)", en: "Mid-level (3–6 yrs)", de: "Erfahren (3–6 J.)", lb: "Confirméiert (3–6 Joer)" },
    sub: { fr: "Autonome sur le poste", en: "Independent", de: "Selbstständig", lb: "Autonom" },
  },
  {
    id: "senior",
    label: { fr: "Senior / Manager (7+)", en: "Senior / Lead (7+)", de: "Senior / Führung (7+)", lb: "Senior / Manager (7+)" },
    sub: { fr: "Expertise ou encadrement", en: "Leadership & impact", de: "Führung & Expertise", lb: "Expertise / Leedung" },
  },
];

const QUICK_LANG_CARDS: Record<SupportedLocale, string[]> = {
  fr: ["Français", "Anglais", "Allemand", "Luxembourgeois", "Espagnol", "Portugais", "Italien"],
  en: ["English", "French", "German", "Luxembourgish", "Spanish", "Portuguese", "Italian"],
  de: ["Deutsch", "Englisch", "Französisch", "Luxemburgisch", "Spanisch", "Portugiesisch", "Italienisch"],
  lb: ["Lëtzebuergesch", "Franséisch", "Däitsch", "Englesch", "Portugisesch", "Italienesch", "Spuenesch"],
};

const INPUT_CLASS =
  "w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] outline-none focus:border-blue-600 focus:bg-[var(--surface-card)]";

export default function ExpressCreatePage() {
  const router = useRouter();
  const { uiLocale, saveCv, aiStatus } = useApp();

  const [step, setStep] = useState(0);
  const [mobilePreview, setMobilePreview] = useState(false);

  // Step 1: Domain, Role, Level, Language, Style
  const [sectorId, setSectorId] = useState<string>(CAREER_SECTORS[0].id);
  const [cvLanguage, setCvLanguage] = useState<SupportedLocale>(uiLocale);
  const [role, setRole] = useState<string>(CAREER_SECTORS[0].roles[uiLocale][0]);
  const [level, setLevel] = useState<ExperienceLevel>("junior");
  const [tone, setTone] = useState<SummaryTone>("balanced");
  const [templateId, setTemplateId] = useState<TemplateId>(CAREER_SECTORS[0].defaultTemplate);
  const [accentColor, setAccentColor] = useState<string>(CAREER_SECTORS[0].defaultAccent);

  // Step 2: Real missions (tick boxes) + optional employer info
  const [noExperience, setNoExperience] = useState(false);
  const [company, setCompany] = useState("");
  const [expLocation, setExpLocation] = useState("");
  const [expStart, setExpStart] = useState("");
  const [expEnd, setExpEnd] = useState("");
  const [expCurrent, setExpCurrent] = useState(true);
  const [selectedBullets, setSelectedBullets] = useState<string[]>(
    CAREER_SECTORS[0].bullets[uiLocale].slice(0, 3)
  );
  const [customBulletDraft, setCustomBulletDraft] = useState("");

  // Step 3: Skills, Education, Languages, Extras
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    CAREER_SECTORS[0].skills[uiLocale].slice(0, 5)
  );
  const [customSkillDraft, setCustomSkillDraft] = useState("");
  const [degree, setDegree] = useState<string>(CAREER_SECTORS[0].degrees[uiLocale][0]);
  const [school, setSchool] = useState("");
  const [eduYears, setEduYears] = useState("");
  const [languages, setLanguages] = useState<{ language: string; level: CefrLevel }[]>([
    { language: QUICK_LANG_CARDS[uiLocale][0], level: "native" },
    { language: QUICK_LANG_CARDS[uiLocale][1], level: "B2" },
  ]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [hasLicenseB, setHasLicenseB] = useState(false);
  const [immediateAvail, setImmediateAvail] = useState(true);

  // Step 4: Contact + AI polish state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [aiPolishing, setAiPolishing] = useState(false);
  const [aiOverride, setAiOverride] = useState<{
    headline?: string;
    summary?: string;
    bullets?: string[];
  } | null>(null);
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);

  const sector = useMemo(
    () => CAREER_SECTORS.find((s) => s.id === sectorId) ?? CAREER_SECTORS[0],
    [sectorId]
  );

  const handleSelectSector = (nextId: string) => {
    const found = CAREER_SECTORS.find((s) => s.id === nextId);
    if (!found) return;
    setSectorId(nextId);
    setRole(found.roles[cvLanguage][0]);
    setSelectedBullets(found.bullets[cvLanguage].slice(0, 3));
    setSelectedSkills(found.skills[cvLanguage].slice(0, 5));
    setDegree(found.degrees[cvLanguage][0]);
    setTemplateId(level === "beginner" ? "first-job" : found.defaultTemplate);
    setAccentColor(found.defaultAccent);
    setAiOverride(null);
  };

  const handleLanguageChange = (nextLang: SupportedLocale) => {
    setCvLanguage(nextLang);
    setRole(sector.roles[nextLang][0]);
    setSelectedBullets(sector.bullets[nextLang].slice(0, 3));
    setSelectedSkills(sector.skills[nextLang].slice(0, 5));
    setDegree(sector.degrees[nextLang][0]);
    setAiOverride(null);
  };

  const toggleInList = (list: string[], setter: (v: string[]) => void, value: string) => {
    setAiOverride(null);
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  };

  const toggleLanguageCard = (langName: string) => {
    setLanguages((prev) =>
      prev.some((l) => l.language === langName)
        ? prev.filter((l) => l.language !== langName)
        : [...prev, { language: langName, level: "B2" }]
    );
  };

  const updateLanguageLevel = (langName: string, nextLvl: CefrLevel) => {
    setLanguages((prev) =>
      prev.map((l) => (l.language === langName ? { ...l, level: nextLvl } : l))
    );
  };

  // Real-time composed CV Document updating instantaneously on every click!
  const composedCv = useMemo<CvDocument>(() => {
    const effectiveTemplate: TemplateId =
      noExperience && templateId === sector.defaultTemplate && level === "beginner"
        ? "first-job"
        : templateId;

    const titleName = `${firstName} ${lastName}`.trim();
    const sectionOrder: string[] =
      effectiveTemplate === "student" || effectiveTemplate === "academic"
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
        : effectiveTemplate === "first-job"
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

    const doc: CvDocument = {
      id: "express_preview",
      title: titleName ? `CV ${titleName}` : role ? `CV ${role}` : "Mon CV Express",
      language: cvLanguage,
      templateId: effectiveTemplate,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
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
        accentColor,
        density: "standard",
        fontScale: "md",
        showPhoto: true,
        showSkillLevels: true,
      },
    };

    doc.personal.firstName = firstName.trim();
    doc.personal.lastName = lastName.trim();
    doc.personal.jobTitle = aiOverride?.headline || role.trim();
    doc.personal.email = email.trim();
    doc.personal.phone = phone.trim();
    doc.personal.city = city.trim();
    if (hasLicenseB) {
      doc.personal.drivingLicense =
        cvLanguage === "en"
          ? "Driver's License B"
          : cvLanguage === "de"
            ? "Führerschein B"
            : cvLanguage === "lb"
              ? "Fürerschäin B"
              : "Permis B";
    }
    if (immediateAvail) {
      doc.personal.availability =
        cvLanguage === "en"
          ? "Available immediately"
          : cvLanguage === "de"
            ? "Ab sofort verfügbar"
            : cvLanguage === "lb"
              ? "Direkt disponibel"
              : "Disponible immédiatement";
    }

    doc.summary =
      aiOverride?.summary ||
      composeSmartSummary({
        locale: cvLanguage,
        role: role.trim(),
        level: noExperience ? "beginner" : level,
        degree,
        skills: selectedSkills,
        languages: languages.map((l) => l.language),
        tone,
      });

    const finalBullets = aiOverride?.bullets ?? selectedBullets;
    if (!noExperience && (finalBullets.length > 0 || company.trim())) {
      doc.experience = [
        {
          id: "exp_express_1",
          role: role.trim() || sector.roles[cvLanguage][0],
          company: company.trim(),
          location: expLocation.trim() || city.trim(),
          startDate: expStart.trim(),
          endDate: expCurrent ? "" : expEnd.trim(),
          current: expCurrent && Boolean(expStart.trim()),
          description: finalBullets.join("\n"),
        },
      ];
    }

    if (degree.trim() || school.trim()) {
      doc.education = [
        {
          id: "edu_express_1",
          degree: degree.trim(),
          school: school.trim(),
          location: city.trim(),
          startDate: eduYears.trim(),
          endDate: "",
          current: false,
          details: "",
        },
      ];
    }

    doc.skills = selectedSkills.map((name, i) => ({
      id: `sk_exp_${i}`,
      name,
      category: sector.name[cvLanguage],
      level: i < 3 ? 5 : 4,
    }));

    doc.languages = languages.map((l, i) => ({
      id: `lang_exp_${i}`,
      language: l.language,
      level: l.level,
      details: "",
    }));

    doc.interests = selectedInterests.map((name, i) => ({
      id: `int_exp_${i}`,
      name,
      details: "",
    }));

    return doc;
  }, [
    firstName,
    lastName,
    role,
    cvLanguage,
    templateId,
    accentColor,
    email,
    phone,
    city,
    hasLicenseB,
    immediateAvail,
    aiOverride,
    level,
    noExperience,
    degree,
    selectedSkills,
    languages,
    tone,
    selectedBullets,
    company,
    expLocation,
    expStart,
    expEnd,
    expCurrent,
    school,
    eduYears,
    selectedInterests,
    sector,
  ]);

  const handleRunAiSublimate = async () => {
    if (!aiStatus.configured) return;
    setAiPolishing(true);
    setAiMessage(null);
    try {
      const res = await fetch("/api/ai/compose-cv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale: cvLanguage,
          sectorName: sector.name[cvLanguage],
          role,
          level: noExperience ? "beginner" : level,
          tone,
          degree,
          school,
          company,
          selectedBullets: noExperience ? [] : selectedBullets,
          selectedSkills,
          languages,
          interests: selectedInterests,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiMessage(data.message || "Erreur lors de la rédaction IA.");
        return;
      }
      setAiOverride({
        headline: data.result.headline,
        summary: data.result.summary,
        bullets: data.result.refinedBullets,
      });
      setAiMessage("Votre CV a été sublimé sur mesure par l'IA connectée !");
    } catch {
      setAiMessage("Impossible de joindre le serveur IA.");
    } finally {
      setAiPolishing(false);
    }
  };

  const handleSaveAndOpenEditor = async () => {
    const finalDoc: CvDocument = {
      ...structuredClone(composedCv),
      id: createId("cv"),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await saveCv(finalDoc);
    router.push(`/editor/${finalDoc.id}`);
  };

  const stepsMeta = [
    { icon: Briefcase, label: "1. Métier" },
    { icon: Wand2, label: "2. Missions" },
    { icon: GraduationCap, label: "3. Atouts" },
    { icon: User, label: "4. Finition" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[var(--surface-bg)]">
      <Navbar />

      {/* Mobile Preview Switcher */}
      <div className="no-print flex border-b border-[var(--border-hairline)] bg-[var(--surface-card)] p-2 lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePreview(false)}
          className={`flex-1 rounded-lg py-2 text-xs font-semibold ${
            !mobilePreview
              ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
              : "text-[var(--ink-secondary)]"
          }`}
        >
          Sélectionner ({step + 1}/4)
        </button>
        <button
          type="button"
          onClick={() => setMobilePreview(true)}
          className={`flex-1 rounded-lg py-2 text-xs font-semibold ${
            mobilePreview
              ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
              : "text-[var(--ink-secondary)]"
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <Eye className="h-3.5 w-3.5" />
            Aperçu en direct
          </span>
        </button>
      </div>

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col lg:flex-row">
        {/* LEFT PANE: EFFORTLESS CLICK-TO-BUILD FLOW */}
        <section
          className={`w-full flex-1 flex-col border-r border-[var(--border-hairline)] bg-[var(--surface-bg)] px-4 py-6 sm:px-8 lg:max-w-[660px] ${
            mobilePreview ? "hidden lg:flex" : "flex"
          }`}
        >
          {/* Header & Stepper */}
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-600/10 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-blue-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Création Express — Sélectionnez, CVORA rédige et met en page</span>
            </div>

            <div className="mt-4 grid grid-cols-4 gap-1.5">
              {stepsMeta.map((s, idx) => {
                const Icon = s.icon;
                const active = step === idx;
                const done = step > idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setStep(idx)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                        : done
                          ? "border-emerald-200 bg-emerald-50/70 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300"
                          : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{s.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP CONTENT */}
          <div className="mt-6 flex-1 space-y-6">
            {/* ==================== STEP 1 ==================== */}
            {step === 0 && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-[family-name:var(--font-jakarta)] text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
                    Choisissez votre domaine en un clic
                  </h1>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    Tout se remplit automatiquement dans l&apos;aperçu à droite. Vous pourrez toujours modifier ou compléter à la main.
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-2">
                    {CAREER_SECTORS.map((sec) => {
                      const active = sec.id === sectorId;
                      return (
                        <button
                          key={sec.id}
                          type="button"
                          onClick={() => handleSelectSector(sec.id)}
                          className={`rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition-all ${
                            active
                              ? "border-blue-600 bg-blue-50/80 text-blue-950 ring-1 ring-blue-600 dark:bg-blue-950/40 dark:text-blue-100"
                              : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
                          }`}
                        >
                          {sec.name[uiLocale]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Clickable Job Title chips + optional custom input */}
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                    Poste visé (cliquez ou écrivez le vôtre)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {sector.roles[cvLanguage].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => {
                          setRole(r);
                          setAiOverride(null);
                        }}
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          role === r
                            ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                            : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => {
                      setRole(e.target.value);
                      setAiOverride(null);
                    }}
                    placeholder="Ou saisissez votre intitulé exact…"
                    className={`${INPUT_CLASS} mt-2.5`}
                  />
                </div>

                {/* Experience Level + CV Language */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                      Votre niveau
                    </label>
                    <div className="grid grid-cols-1 gap-1.5">
                      {LEVELS.map((lvl) => (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => {
                            setLevel(lvl.id);
                            if (lvl.id === "beginner") {
                              setTemplateId("first-job");
                            }
                            setAiOverride(null);
                          }}
                          className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                            level === lvl.id
                              ? "border-blue-600 bg-blue-50/70 font-bold text-blue-950 dark:bg-blue-950/40 dark:text-blue-100"
                              : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-primary)]"
                          }`}
                        >
                          <span>{lvl.label[uiLocale]}</span>
                          <span className="text-[10px] font-normal text-[var(--ink-muted)]">
                            {lvl.sub[uiLocale]}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                        Langue du CV
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(
                          [
                            { id: "fr", label: "Français" },
                            { id: "en", label: "English" },
                            { id: "de", label: "Deutsch" },
                            { id: "lb", label: "Lëtzebuergesch" },
                          ] as const
                        ).map((l) => (
                          <button
                            key={l.id}
                            type="button"
                            onClick={() => handleLanguageChange(l.id)}
                            className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                              cvLanguage === l.id
                                ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                                : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)]"
                            }`}
                          >
                            {l.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                        Ton du profil
                      </label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            { id: "balanced", label: "Équilibré" },
                            { id: "dynamic", label: "Dynamique" },
                            { id: "executive", label: "Direction" },
                          ] as const
                        ).map((tn) => (
                          <button
                            key={tn.id}
                            type="button"
                            onClick={() => {
                              setTone(tn.id);
                              setAiOverride(null);
                            }}
                            className={`rounded-xl border px-2 py-2 text-xs font-semibold ${
                              tone === tn.id
                                ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                                : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)]"
                            }`}
                          >
                            {tn.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== STEP 2: MISSIONS (TICK BOXES) ==================== */}
            {step === 1 && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="font-[family-name:var(--font-jakarta)] text-xl font-bold text-[var(--ink-primary)]">
                      Cochez uniquement ce que vous avez réellement fait
                    </h2>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                      Des formulations professionnelles prêtes à l&apos;emploi. Aucune invention : sélectionnez ce qui vous correspond.
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)]">
                    <input
                      type="checkbox"
                      checked={noExperience}
                      onChange={(e) => setNoExperience(e.target.checked)}
                    />
                    <span>Je n&apos;ai pas encore d&apos;expérience pro</span>
                  </label>
                </div>

                {!noExperience ? (
                  <>
                    {/* Optional quick employer info */}
                    <div className="grid gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                          Dernière entreprise / organisation (optionnel)
                        </label>
                        <input
                          type="text"
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                          placeholder="Ex : Cactus, Carrefour, BNP, Hôtel…"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                          Ville / Lieu (optionnel)
                        </label>
                        <input
                          type="text"
                          value={expLocation}
                          onChange={(e) => setExpLocation(e.target.value)}
                          placeholder="Luxembourg"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                          Début
                        </label>
                        <input
                          type="month"
                          value={expStart}
                          onChange={(e) => setExpStart(e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                          Fin
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="month"
                            disabled={expCurrent}
                            value={expCurrent ? "" : expEnd}
                            onChange={(e) => setExpEnd(e.target.value)}
                            className={`${INPUT_CLASS} disabled:opacity-40`}
                          />
                          <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                            <input
                              type="checkbox"
                              checked={expCurrent}
                              onChange={(e) => setExpCurrent(e.target.checked)}
                            />
                            <span>Actuel</span>
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Clickable Professional Bullet Cards */}
                    <div className="space-y-2">
                      {sector.bullets[cvLanguage].map((bullet) => {
                        const checked = selectedBullets.includes(bullet);
                        return (
                          <button
                            key={bullet}
                            type="button"
                            onClick={() => toggleInList(selectedBullets, setSelectedBullets, bullet)}
                            className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-xs leading-relaxed transition-all ${
                              checked
                                ? "border-blue-600 bg-blue-50/75 text-[var(--ink-primary)] ring-1 ring-blue-600/30 dark:bg-blue-950/35"
                                : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                checked
                                  ? "border-blue-600 bg-blue-600 text-white"
                                  : "border-[var(--border-strong)]"
                              }`}
                            >
                              {checked && <Check className="h-3 w-3" />}
                            </span>
                            <span>{bullet}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Optional custom manual mission */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const clean = customBulletDraft.trim();
                        if (!clean) return;
                        if (!selectedBullets.includes(clean)) {
                          setSelectedBullets((prev) => [...prev, clean]);
                        }
                        setCustomBulletDraft("");
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        value={customBulletDraft}
                        onChange={(e) => setCustomBulletDraft(e.target.value)}
                        placeholder="Il manque une mission ? Ajoutez-la manuellement ici…"
                        className={`${INPUT_CLASS} flex-1`}
                      />
                      <button
                        type="submit"
                        className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Ajouter</span>
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs leading-relaxed text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200">
                    Parfait ! CVORA adapte automatiquement la mise en page pour mettre en avant votre <strong>formation</strong>, vos <strong>compétences</strong> et vos <strong>langues</strong> sans inventer de fausse expérience.
                  </div>
                )}
              </div>
            )}

            {/* ==================== STEP 3: SKILLS, EDUCATION, LANGUAGES ==================== */}
            {step === 2 && (
              <div className="space-y-6">
                {/* Skills */}
                <div>
                  <h2 className="font-[family-name:var(--font-jakarta)] text-lg font-bold text-[var(--ink-primary)]">
                    Sélectionnez vos compétences réelles
                  </h2>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {sector.skills[cvLanguage].map((sk) => {
                      const active = selectedSkills.includes(sk);
                      return (
                        <button
                          key={sk}
                          type="button"
                          onClick={() => toggleInList(selectedSkills, setSelectedSkills, sk)}
                          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                            active
                              ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                              : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
                          }`}
                        >
                          {active ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                          <span>{sk}</span>
                        </button>
                      );
                    })}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const clean = customSkillDraft.trim();
                      if (!clean) return;
                      if (!selectedSkills.includes(clean)) {
                        setSelectedSkills((prev) => [...prev, clean]);
                      }
                      setCustomSkillDraft("");
                    }}
                    className="mt-2.5 flex gap-2"
                  >
                    <input
                      type="text"
                      value={customSkillDraft}
                      onChange={(e) => setCustomSkillDraft(e.target.value)}
                      placeholder="Ajouter une autre compétence manuellement…"
                      className={`${INPUT_CLASS} flex-1`}
                    />
                    <button
                      type="submit"
                      className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 text-xs font-semibold text-[var(--ink-primary)]"
                    >
                      +
                    </button>
                  </form>
                </div>

                {/* Education quick chips + optional manual */}
                <div className="border-t border-[var(--border-hairline)] pt-5">
                  <h3 className="text-sm font-bold text-[var(--ink-primary)]">Formation / Diplôme</h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {sector.degrees[cvLanguage].map((deg) => (
                      <button
                        key={deg}
                        type="button"
                        onClick={() => setDegree(deg)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${
                          degree === deg
                            ? "border-blue-600 bg-blue-50 text-blue-800 dark:bg-blue-950/40 dark:text-blue-200"
                            : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)]"
                        }`}
                      >
                        {deg}
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                    <input
                      type="text"
                      value={degree}
                      onChange={(e) => setDegree(e.target.value)}
                      placeholder="Votre diplôme exact"
                      className={`${INPUT_CLASS} sm:col-span-3`}
                    />
                    <input
                      type="text"
                      value={school}
                      onChange={(e) => setSchool(e.target.value)}
                      placeholder="Établissement / École (optionnel)"
                      className={`${INPUT_CLASS} sm:col-span-2`}
                    />
                    <input
                      type="text"
                      value={eduYears}
                      onChange={(e) => setEduYears(e.target.value)}
                      placeholder="Année (ex : 2024)"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                {/* Languages 1-click */}
                <div className="border-t border-[var(--border-hairline)] pt-5">
                  <h3 className="text-sm font-bold text-[var(--ink-primary)]">Langues parlées (1 clic)</h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {QUICK_LANG_CARDS[cvLanguage].map((langName) => {
                      const active = languages.some((l) => l.language === langName);
                      return (
                        <button
                          key={langName}
                          type="button"
                          onClick={() => toggleLanguageCard(langName)}
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                            active
                              ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                              : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)]"
                          }`}
                        >
                          {active ? "✓ " : "+ "}
                          {langName}
                        </button>
                      );
                    })}
                  </div>

                  {languages.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {languages.map((lang) => (
                        <div
                          key={lang.language}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] px-3 py-2"
                        >
                          <span className="text-xs font-bold text-[var(--ink-primary)]">
                            {lang.language}
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {(["native", "C2", "C1", "B2", "B1", "A2", "A1"] as CefrLevel[]).map((lvl) => (
                              <button
                                key={lvl}
                                type="button"
                                onClick={() => updateLanguageLevel(lang.language, lvl)}
                                className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                                  lang.level === lvl
                                    ? "bg-blue-600 text-white"
                                    : "bg-[var(--surface-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)]"
                                }`}
                              >
                                {lvl === "native" ? "Natif" : lvl}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bonus quick toggles + Interests */}
                <div className="border-t border-[var(--border-hairline)] pt-5">
                  <div className="flex flex-wrap gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)]">
                      <input
                        type="checkbox"
                        checked={hasLicenseB}
                        onChange={(e) => setHasLicenseB(e.target.checked)}
                      />
                      <span>Permis B</span>
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)]">
                      <input
                        type="checkbox"
                        checked={immediateAvail}
                        onChange={(e) => setImmediateAvail(e.target.checked)}
                      />
                      <span>Disponible immédiatement</span>
                    </label>
                  </div>

                  <p className="mt-3 text-xs font-semibold text-[var(--ink-muted)]">
                    Centres d&apos;intérêt (optionnel, 1 clic)
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {COMMON_INTEREST_CHIPS[cvLanguage].map((interest) => {
                      const active = selectedInterests.includes(interest);
                      return (
                        <button
                          key={interest}
                          type="button"
                          onClick={() =>
                            toggleInList(selectedInterests, setSelectedInterests, interest)
                          }
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                            active
                              ? "border-blue-600 bg-blue-50 text-blue-800 dark:bg-blue-950/40 dark:text-blue-200"
                              : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)]"
                          }`}
                        >
                          {active ? "✓ " : "+ "}
                          {interest}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ==================== STEP 4: CONTACT, STYLE & GENERATE ==================== */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-[family-name:var(--font-jakarta)] text-xl font-bold text-[var(--ink-primary)]">
                    Vos coordonnées & touche finale
                  </h2>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    Votre CV est prêt ! Renseignez simplement comment les recruteurs peuvent vous contacter.
                  </p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Prénom"
                      className={INPUT_CLASS}
                    />
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Nom"
                      className={INPUT_CLASS}
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="prenom.nom@email.com"
                      className={INPUT_CLASS}
                    />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+352 621 000 000"
                      className={INPUT_CLASS}
                    />
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Ville (ex : Luxembourg)"
                      className={`${INPUT_CLASS} sm:col-span-2`}
                    />
                  </div>
                </div>

                {/* Quick Style Switcher */}
                <div className="border-t border-[var(--border-hairline)] pt-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                      Modèle & Couleur (en un clic)
                    </h3>
                    <div className="flex items-center gap-1.5">
                      {ACCENT_SWATCHES.slice(0, 6).map((sw) => (
                        <button
                          key={sw.hex}
                          type="button"
                          onClick={() => setAccentColor(sw.hex)}
                          className={`h-5 w-5 rounded-full ${
                            accentColor === sw.hex
                              ? "scale-115 ring-2 ring-offset-2 ring-neutral-900 dark:ring-white dark:ring-offset-neutral-900"
                              : ""
                          }`}
                          style={{ backgroundColor: sw.hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-4">
                    {TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          setTemplateId(tpl.id);
                          setAccentColor(tpl.defaultAccent);
                        }}
                        className={`rounded-lg border px-2.5 py-2 text-left text-[11px] font-semibold transition-colors ${
                          templateId === tpl.id
                            ? "border-blue-600 bg-blue-50 text-blue-900 dark:bg-blue-950/40 dark:text-blue-200"
                            : "border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)]"
                        }`}
                      >
                        {tpl.name[uiLocale]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Honest AI Sublimation Card */}
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-[var(--ink-primary)]">
                      <Sparkles className="h-4 w-4 text-blue-600" />
                      <span>Rédaction IA sur mesure</span>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        aiStatus.configured
                          ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
                          : "bg-amber-500/12 text-amber-800 dark:text-amber-300"
                      }`}
                    >
                      {aiStatus.configured ? `Connectée (${aiStatus.model})` : "Composition locale active"}
                    </span>
                  </div>

                  {aiStatus.configured ? (
                    <div className="mt-2.5 space-y-2.5">
                      <p className="text-xs text-[var(--ink-secondary)]">
                        Réécrit automatiquement votre profil et vos missions cochées dans un style sur mesure sans rien inventer.
                      </p>
                      <button
                        type="button"
                        disabled={aiPolishing}
                        onClick={() => void handleRunAiSublimate()}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        {aiPolishing ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Sparkles className="h-4 w-4" />
                        )}
                        <span>Sublimer mon CV avec l&apos;IA connectée</span>
                      </button>
                      {aiMessage && (
                        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                          {aiMessage}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="mt-2 flex items-start gap-2 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                      <span>
                        Votre CV est déjà composé automatiquement par notre moteur rédactionnel métier (gratuit et immédiat). Si vous ajoutez une clé API gratuite Gemini/OpenAI sur Render (`AI_API_KEY`), le bouton de réécriture IA générative s&apos;activera automatiquement ici.
                      </span>
                    </div>
                  )}
                </div>

                {/* Final Action Buttons */}
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setDownloadModalOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-neutral-950 py-3 text-sm font-semibold text-white shadow-sm hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
                  >
                    <Download className="h-4 w-4" />
                    <span>Télécharger mon PDF A4</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSaveAndOpenEditor()}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] py-3 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
                  >
                    <span>Affiner dans l&apos;éditeur complet</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Stepper Navigation */}
          <div className="mt-8 flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] px-4 py-2 text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] disabled:opacity-35"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Retour</span>
            </button>

            <span className="text-xs font-medium text-[var(--ink-muted)]">
              Étape {step + 1} sur 4
            </span>

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(3, s + 1))}
                className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-950 px-5 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
              >
                <span>Continuer</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleSaveAndOpenEditor()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <span>Enregistrer & éditer</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </section>

        {/* RIGHT PANE: LIVE REAL-TIME A4 CV PREVIEW */}
        <aside
          className={`cv-studio-canvas flex-1 flex-col overflow-auto p-5 sm:p-8 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] ${
            mobilePreview ? "flex" : "hidden lg:flex"
          }`}
        >
          <div className="mb-3 flex items-center justify-between text-xs text-[var(--ink-secondary)]">
            <span className="font-semibold">Aperçu instantané — se construit à chaque clic</span>
            <button
              type="button"
              onClick={() => setDownloadModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
            >
              <Download className="h-3.5 w-3.5" />
              <span>PDF A4</span>
            </button>
          </div>
          <div className="mx-auto w-full max-w-[660px]">
            <A4PreviewCanvas cv={composedCv} />
          </div>
        </aside>
      </div>

      <PreviewDownloadModal
        open={downloadModalOpen}
        onClose={() => setDownloadModalOpen(false)}
        cv={composedCv}
      />
    </div>
  );
}
