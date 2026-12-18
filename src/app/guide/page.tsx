"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  GraduationCap,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useApp } from "@/components/providers/AppProviders";
import {
  createEmptyCv,
  createId,
  type CefrLevel,
  type SupportedLocale,
} from "@/types/cv";

type SituationKey = "student" | "graduate" | "first-job" | "career-change" | "first-cv";

const SITUATIONS: {
  id: SituationKey;
  label: Record<SupportedLocale, string>;
  sub: Record<SupportedLocale, string>;
}[] = [
  {
    id: "student",
    label: { fr: "Étudiant(e)", en: "Student", de: "Studierende(r)", lb: "Student(in)" },
    sub: {
      fr: "Stage, alternance ou job étudiant",
      en: "Internship, work-study or part-time",
      de: "Praktikum, Werkstudent oder Nebenjob",
      lb: "Stage, Alternance oder Studentenaarbecht",
    },
  },
  {
    id: "graduate",
    label: { fr: "Jeune diplômé(e)", en: "Recent graduate", de: "Absolvent(in)", lb: "Jonk diploméiert" },
    sub: {
      fr: "Première prise de poste après les études",
      en: "Entering the workforce after graduation",
      de: "Berufseinstieg nach dem Abschluss",
      lb: "Éischte Posten nom Diplom",
    },
  },
  {
    id: "first-job",
    label: { fr: "Premier emploi", en: "First job", de: "Erster Job", lb: "Éischten Job" },
    sub: {
      fr: "Sans expérience salariée formelle",
      en: "No formal salaried job yet",
      de: "Noch ohne formelle Berufserfahrung",
      lb: "Ouni fréier Beruffserfahrung",
    },
  },
  {
    id: "career-change",
    label: { fr: "Reconversion professionnelle", en: "Career change", de: "Quereinstieg", lb: "Rekonversioun" },
    sub: {
      fr: "Valoriser ses compétences transférables",
      en: "Highlight transferable strengths",
      de: "Übertragbare Stärken betonen",
      lb: "Transferabel Kompetenze weisen",
    },
  },
  {
    id: "first-cv",
    label: { fr: "Je n'ai jamais créé de CV", en: "Never created a resume", de: "Mein allererster Lebenslauf", lb: "Mäin alleréischte CV" },
    sub: {
      fr: "Accompagnement pas à pas en douceur",
      en: "Gentle step-by-step guidance",
      de: "Schrittweise, einfache Anleitung",
      lb: "Einfach Schrëtt fir Schrëtt begleet",
    },
  },
];

const QUALITY_CARDS: Record<SupportedLocale, string[]> = {
  fr: [
    "Sens de l'accueil",
    "Esprit d'équipe",
    "Ponctualité & fiabilité",
    "Organisation",
    "Écoute active",
    "Apprentissage rapide",
    "Autonomie",
    "Rigueur",
    "Adaptabilité",
    "Créativité",
    "Résolution de problèmes",
    "Aisance relationnelle",
  ],
  en: [
    "Customer focus",
    "Teamwork",
    "Punctuality & reliability",
    "Organization",
    "Active listening",
    "Fast learner",
    "Self-starter",
    "Attention to detail",
    "Adaptability",
    "Creativity",
    "Problem solving",
    "Clear communication",
  ],
  de: [
    "Kundenorientierung",
    "Teamfähigkeit",
    "Zuverlässigkeit",
    "Organisationstalent",
    "Kommunikationsstärke",
    "Schnelle Auffassungsgabe",
    "Eigeninitiative",
    "Sorgfalt",
    "Flexibilität",
    "Kreativität",
    "Problemlösung",
    "Lernbereitschaft",
  ],
  lb: [
    "Clientsorientéierung",
    "Teamgeescht",
    "Zouverlässegkeet",
    "Organisatioun",
    "Gutt Kommunikatioun",
    "Séiert Léieren",
    "Autonomie",
    "Genauegkeet",
    "Flexibilitéit",
    "Kreativitéit",
    "Problemléisung",
    "Motivatioun",
  ],
};

const TOOL_SUGGESTIONS = [
  "Microsoft Word",
  "Microsoft Excel",
  "PowerPoint",
  "Google Workspace",
  "Canva",
  "Réseaux sociaux",
  "HTML / CSS",
  "Python",
  "Figma",
  "Service en salle / Caisse",
];

const INPUT_CLASS =
  "w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] outline-none focus:border-blue-600 focus:bg-[var(--surface-card)]";

export default function BeginnerGuidePage() {
  const router = useRouter();
  const { uiLocale, t, saveCv } = useApp();
  const [step, setStep] = useState(0);
  const totalSteps = 7;

  // Step 1
  const [situation, setSituation] = useState<SituationKey>("first-job");
  const [targetRole, setTargetRole] = useState("");
  const [cvLanguage, setCvLanguage] = useState<SupportedLocale>(uiLocale);

  // Step 2: Studies
  const [degree, setDegree] = useState("");
  const [school, setSchool] = useState("");
  const [studyYearStart, setStudyYearStart] = useState("");
  const [studyYearEnd, setStudyYearEnd] = useState("");
  const [studyDetails, setStudyDetails] = useState("");

  // Step 3: Projects
  const [projects, setProjects] = useState<{ name: string; description: string }[]>([
    { name: "", description: "" },
  ]);

  // Step 4: Associative / Volunteering / Internships
  const [activities, setActivities] = useState<
    { role: string; organization: string; description: string }[]
  >([{ role: "", organization: "", description: "" }]);

  // Step 5: Languages
  const [languages, setLanguages] = useState<{ language: string; level: CefrLevel }[]>([
    {
      language:
        uiLocale === "en"
          ? "English"
          : uiLocale === "de"
            ? "Deutsch"
            : uiLocale === "lb"
              ? "Lëtzebuergesch"
              : "Français",
      level: "native",
    },
  ]);

  // Step 6: Qualities & tools
  const [selectedQualities, setSelectedQualities] = useState<string[]>([]);
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [customSkill, setCustomSkill] = useState("");
  const [hasDrivingLicense, setHasDrivingLicense] = useState(false);

  // Step 7: Contact
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");

  const toggleItem = (list: string[], setter: (v: string[]) => void, value: string) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const buildHonestSummary = (): string => {
    const lang = cvLanguage;
    const roleText = targetRole.trim();
    const degText = degree.trim();
    const topQualities = selectedQualities.slice(0, 3).join(", ").toLowerCase();

    if (lang === "en") {
      const intro = degText
        ? `Motivated candidate with a background in ${degText}`
        : situation === "career-change"
          ? "Motivated professional transitioning into a new field"
          : "Motivated and dependable entry-level candidate";
      const qual = topQualities ? `, recognized for ${topQualities}.` : ".";
      const goal = roleText
        ? ` Seeking an opportunity as ${roleText} to contribute reliably and continue growing.`
        : " Ready to contribute reliably and learn quickly within a collaborative team.";
      return `${intro}${qual}${goal}`;
    }

    if (lang === "de") {
      const intro = degText
        ? `Motivierter Bewerber mit Abschluss / Studium in ${degText}`
        : situation === "career-change"
          ? "Engagierter Quereinsteiger mit hoher Lernbereitschaft"
          : "Motivierter Berufseinsteiger";
      const qual = topQualities ? `, geprägt durch ${topQualities}.` : ".";
      const goal = roleText
        ? ` Auf der Suche nach einer Position im Bereich ${roleText}, um mich zuverlässig einzubringen.`
        : " Bereit, mich zuverlässig und engagiert in ein neues Team einzubringen.";
      return `${intro}${qual}${goal}`;
    }

    if (lang === "lb") {
      const intro = degText
        ? `Motivéierte Kandidat mat enger Ausbildung am Beräich ${degText}`
        : situation === "career-change"
          ? "Motivéiert Persoun an der berufflecher Rekonversioun"
          : "Motivéierten an zouverlässege Kandidat";
      const qual = topQualities ? `, mat Stäerkten an ${topQualities}.` : ".";
      const goal = roleText
        ? ` Op der Sich no enger Plaz als ${roleText} fir mech engagéiert an enger Ekipp anzebréngen.`
        : " Bereet mech zouverlässeg anzebréngen a séier nei Aufgaben ze léieren.";
      return `${intro}${qual}${goal}`;
    }

    // French default
    const intro = degText
      ? `Profil sérieux et motivé, formé en ${degText}`
      : situation === "career-change"
        ? "Professionnel motivé en reconversion, déterminé à mobiliser mes compétences transférables"
        : "Candidat motivé, fiable et prêt à m'investir pleinement";
    const qual = topQualities ? `, reconnu pour mon ${topQualities}.` : ".";
    const goal = roleText
      ? ` Je recherche un poste de ${roleText} afin d'apporter mon énergie et de progresser au sein d'une équipe.`
      : " Disponible et impliqué, je souhaite contribuer concrètement aux missions qui me seront confiées.";
    return `${intro}${qual}${goal}`;
  };

  const handleFinish = async () => {
    const templateId = situation === "student" ? "student" : "first-job";
    const titleBase =
      firstName.trim() || lastName.trim()
        ? `CV ${firstName.trim()} ${lastName.trim()}`.trim()
        : targetRole.trim()
          ? `CV ${targetRole.trim()}`
          : "Mon premier CV";

    const doc = createEmptyCv({
      title: titleBase,
      language: cvLanguage,
      templateId,
      accentColor: templateId === "student" ? "#2563eb" : "#0d9488",
    });

    doc.personal.firstName = firstName.trim();
    doc.personal.lastName = lastName.trim();
    doc.personal.jobTitle = targetRole.trim();
    doc.personal.email = email.trim();
    doc.personal.phone = phone.trim();
    doc.personal.city = city.trim();
    if (hasDrivingLicense) {
      doc.personal.drivingLicense =
        cvLanguage === "en"
          ? "Driver's License B"
          : cvLanguage === "de"
            ? "Führerschein B"
            : cvLanguage === "lb"
              ? "Fürerschäin B"
              : "Permis B";
    }

    doc.summary = buildHonestSummary();

    if (degree.trim() || school.trim()) {
      doc.education.push({
        id: createId("edu"),
        degree: degree.trim() || "Formation",
        school: school.trim(),
        location: city.trim(),
        startDate: studyYearStart.trim(),
        endDate: studyYearEnd.trim(),
        current: !studyYearEnd.trim() && Boolean(studyYearStart.trim()),
        details: studyDetails.trim(),
      });
    }

    for (const p of projects) {
      if (p.name.trim() || p.description.trim()) {
        doc.projects.push({
          id: createId("proj"),
          name: p.name.trim() || "Projet personnel",
          role: "",
          url: "",
          startDate: "",
          endDate: "",
          description: p.description.trim(),
          technologies: "",
        });
      }
    }

    for (const act of activities) {
      if (act.role.trim() || act.organization.trim() || act.description.trim()) {
        doc.experience.push({
          id: createId("exp"),
          role: act.role.trim() || "Engagement associatif / Stage",
          company: act.organization.trim(),
          location: "",
          startDate: "",
          endDate: "",
          current: false,
          description: act.description.trim(),
        });
      }
    }

    for (const lang of languages) {
      if (lang.language.trim()) {
        doc.languages.push({
          id: createId("lang"),
          language: lang.language.trim(),
          level: lang.level,
          details: "",
        });
      }
    }

    const allSkills = [
      ...selectedTools.map((name) => ({ name, category: "Outils", level: 4 as const })),
      ...selectedQualities.map((name) => ({ name, category: "Qualités", level: 5 as const })),
    ];
    if (customSkill.trim()) {
      for (const s of customSkill.split(",").map((x) => x.trim()).filter(Boolean)) {
        allSkills.push({ name: s, category: "", level: 4 });
      }
    }
    doc.skills = allSkills.map((sk) => ({ id: createId("sk"), ...sk }));

    await saveCv(doc);
    router.push(`/editor/${doc.id}`);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600/10 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-blue-400">
            <GraduationCap className="h-3.5 w-3.5" />
            <span>{t.guide.badge}</span>
          </span>
          <h1 className="mt-3 font-[family-name:var(--font-jakarta)] text-3xl font-bold tracking-tight text-[var(--ink-primary)]">
            {t.guide.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
            {t.guide.subtitle}
          </p>

          {/* Progress Bar */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink-muted)]">
              <span>
                {t.guide.stepOf} {step + 1} / {totalSteps}
              </span>
              <span>{Math.round(((step + 1) / totalSteps) * 100)}%</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
              <div
                className="h-full rounded-full bg-neutral-950 transition-all dark:bg-white"
                style={{ width: `${((step + 1) / totalSteps) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Step Card */}
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 shadow-xs sm:p-8">
          {/* STEP 1: Situation & Target Role */}
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[var(--ink-primary)]">
                  Quelle est votre situation actuelle ?
                </h2>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {SITUATIONS.map((sit) => (
                    <button
                      key={sit.id}
                      type="button"
                      onClick={() => setSituation(sit.id)}
                      className={`rounded-xl border p-3.5 text-left transition-all ${
                        situation === sit.id
                          ? "border-blue-600 bg-blue-50/70 ring-1 ring-blue-600 dark:bg-blue-950/35"
                          : "border-[var(--border-hairline)] bg-[var(--surface-bg)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="text-sm font-bold text-[var(--ink-primary)]">
                        {sit.label[uiLocale]}
                      </div>
                      <div className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                        {sit.sub[uiLocale]}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]">
                  Quels types de métiers ou postes recherchez-vous ?
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="Ex : Conseiller de vente, Assistant administratif, Stage marketing, Développeur junior…"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)]">
                  Langue souhaitée pour votre CV
                </label>
                <div className="flex flex-wrap gap-2">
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
                      onClick={() => setCvLanguage(l.id)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        cvLanguage === l.id
                          ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                          : "border-[var(--border-hairline)] text-[var(--ink-secondary)]"
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Education */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[var(--ink-primary)]">
                Quelles études ou formations avez-vous suivies ?
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Lycée, diplôme professionnel, BTS, Bachelor, Master, formation courte ou cours en ligne certifiés.
              </p>
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    Diplôme ou domaine d&apos;études
                  </label>
                  <input
                    type="text"
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    placeholder="Ex : Baccalauréat économique / Bachelor en Informatique / Formation secrétariat"
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    École, lycée ou université
                  </label>
                  <input
                    type="text"
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                    placeholder="Ex : Université du Luxembourg / Lycée Technique"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    Année de début
                  </label>
                  <input
                    type="text"
                    value={studyYearStart}
                    onChange={(e) => setStudyYearStart(e.target.value)}
                    placeholder="2023"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    Année de fin (laisser vide si en cours)
                  </label>
                  <input
                    type="text"
                    value={studyYearEnd}
                    onChange={(e) => setStudyYearEnd(e.target.value)}
                    placeholder="2026"
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    Matières fortes, spécialité ou mention (optionnel)
                  </label>
                  <input
                    type="text"
                    value={studyDetails}
                    onChange={(e) => setStudyDetails(e.target.value)}
                    placeholder="Ex : Option langues étrangères, projet de fin d'études en comptabilité…"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Personal & Academic Projects */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[var(--ink-primary)]">
                Avez-vous réalisé des projets personnels ou scolaires ?
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Un travail de groupe, un mémoire, un site web, un tournoi sportif organisé, une chaîne ou un projet créatif : tout ce qui montre votre capacité à agir compte !
              </p>

              <div className="space-y-3">
                {projects.map((p, idx) => (
                  <div key={idx} className="space-y-2.5 rounded-xl border border-[var(--border-hairline)] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={p.name}
                        onChange={(e) =>
                          setProjects((prev) =>
                            prev.map((it, i) => (i === idx ? { ...it, name: e.target.value } : it))
                          )
                        }
                        placeholder="Nom du projet (ex : Organisation du gala étudiant, Site vitrine d'une boulangerie…)"
                        className={INPUT_CLASS}
                      />
                      {projects.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setProjects((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-2 text-[var(--ink-muted)] hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <textarea
                      rows={2}
                      value={p.description}
                      onChange={(e) =>
                        setProjects((prev) =>
                          prev.map((it, i) =>
                            i === idx ? { ...it, description: e.target.value } : it
                          )
                        )
                      }
                      placeholder="Qu'avez-vous fait concrètement ?"
                      className={INPUT_CLASS}
                    />
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => setProjects((prev) => [...prev, { name: "", description: "" }])}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Ajouter un autre projet</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Volunteering, Clubs, Internships */}
          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[var(--ink-primary)]">
                Activités associatives, bénévolat, stages ou petits jobs ?
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Aider un club sportif, du soutien scolaire, un stage d&apos;observation ou un job d&apos;été démontre déjà votre fiabilité. Vous pouvez aussi passer cette étape si rien ne s&apos;applique.
              </p>

              <div className="space-y-3">
                {activities.map((a, idx) => (
                  <div key={idx} className="space-y-2.5 rounded-xl border border-[var(--border-hairline)] p-3.5">
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <input
                        type="text"
                        value={a.role}
                        onChange={(e) =>
                          setActivities((prev) =>
                            prev.map((it, i) => (i === idx ? { ...it, role: e.target.value } : it))
                          )
                        }
                        placeholder="Votre rôle (ex : Bénévole accueil, Stagiaire, Baby-sitting)"
                        className={INPUT_CLASS}
                      />
                      <input
                        type="text"
                        value={a.organization}
                        onChange={(e) =>
                          setActivities((prev) =>
                            prev.map((it, i) =>
                              i === idx ? { ...it, organization: e.target.value } : it
                            )
                          )
                        }
                        placeholder="Association / Club / Entreprise"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={a.description}
                      onChange={(e) =>
                        setActivities((prev) =>
                          prev.map((it, i) =>
                            i === idx ? { ...it, description: e.target.value } : it
                          )
                        )
                      }
                      placeholder="Ce que vous avez fait (ex : Accueil des participants, encadrement d'enfants, gestion de la buvette…)"
                      className={INPUT_CLASS}
                    />
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    setActivities((prev) => [...prev, { role: "", organization: "", description: "" }])
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Ajouter une autre activité</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: Languages */}
          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[var(--ink-primary)]">
                Quelles langues parlez-vous ?
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Même un niveau intermédiaire est un vrai atout, notamment au Luxembourg et en Europe.
              </p>

              <div className="space-y-2.5">
                {languages.map((l, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={l.language}
                      onChange={(e) =>
                        setLanguages((prev) =>
                          prev.map((it, i) => (i === idx ? { ...it, language: e.target.value } : it))
                        )
                      }
                      placeholder="Langue (ex : Français, Anglais, Allemand, Luxembourgeois)"
                      className={INPUT_CLASS}
                    />
                    <select
                      value={l.level}
                      onChange={(e) =>
                        setLanguages((prev) =>
                          prev.map((it, i) =>
                            i === idx ? { ...it, level: e.target.value as CefrLevel } : it
                          )
                        )
                      }
                      className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-3 py-2.5 text-sm text-[var(--ink-primary)] outline-none"
                    >
                      <option value="native">Langue maternelle</option>
                      <option value="C2">C2 — Maîtrise</option>
                      <option value="C1">C1 — Avancé</option>
                      <option value="B2">B2 — Courant</option>
                      <option value="B1">B1 — Intermédiaire</option>
                      <option value="A2">A2 — Élémentaire</option>
                      <option value="A1">A1 — Débutant</option>
                    </select>
                    {languages.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setLanguages((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-2 text-[var(--ink-muted)] hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    setLanguages((prev) => [...prev, { language: "", level: "B1" }])
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Ajouter une langue</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 6: Qualities & Tools */}
          {step === 5 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[var(--ink-primary)]">
                  Quelles sont vos vraies qualités et les outils que vous connaissez ?
                </h2>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  Sélectionnez 3 à 6 points forts authentiques qui vous correspondent vraiment.
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  {QUALITY_CARDS[uiLocale].map((q) => {
                    const active = selectedQualities.includes(q);
                    return (
                      <button
                        key={q}
                        type="button"
                        onClick={() => toggleItem(selectedQualities, setSelectedQualities, q)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                            : "border-[var(--border-hairline)] bg-[var(--surface-bg)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        {active && <Check className="h-3 w-3" />}
                        <span>{q}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  Outils pratiques & informatique
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {TOOL_SUGGESTIONS.map((tool) => {
                    const active = selectedTools.includes(tool);
                    return (
                      <button
                        key={tool}
                        type="button"
                        onClick={() => toggleItem(selectedTools, setSelectedTools, tool)}
                        className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium ${
                          active
                            ? "border-blue-600 bg-blue-50 text-blue-800 dark:bg-blue-950/40 dark:text-blue-200"
                            : "border-[var(--border-hairline)] bg-[var(--surface-bg)] text-[var(--ink-secondary)]"
                        }`}
                      >
                        {active ? "✓" : "+"} {tool}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    Autres compétences (séparées par des virgules)
                  </label>
                  <input
                    type="text"
                    value={customSkill}
                    onChange={(e) => setCustomSkill(e.target.value)}
                    placeholder="Ex : Premiers secours, Montage vidéo, Permis cariste"
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[var(--ink-primary)]">
                    <input
                      type="checkbox"
                      checked={hasDrivingLicense}
                      onChange={(e) => setHasDrivingLicense(e.target.checked)}
                    />
                    <span>J&apos;ai le permis de conduire (Permis B)</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* STEP 7: Contact details */}
          {step === 6 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[var(--ink-primary)]">
                Dernière étape : vos coordonnées
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Vous pourrez tout ajuster librement dans l&apos;éditeur juste après.
              </p>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    {t.editor.fields.firstName}
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Prénom"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    {t.editor.fields.lastName}
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Nom"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    {t.editor.fields.email}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="prenom.nom@email.com"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    {t.editor.fields.phone}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+352 621 000 000"
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    {t.editor.fields.city}
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Luxembourg / Metz / Bruxelles"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="mt-8 flex items-center justify-between border-t border-[var(--border-hairline)] pt-5">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] px-4 py-2.5 text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] disabled:opacity-35"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t.guide.back}</span>
            </button>

            {step < totalSteps - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(totalSteps - 1, s + 1))}
                className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
              >
                <span>{t.guide.next}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleFinish()}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
              >
                <Sparkles className="h-4 w-4" />
                <span>{t.guide.generateBtn}</span>
              </button>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
