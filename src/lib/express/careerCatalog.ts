import type { SupportedLocale, TemplateId } from "@/types/cv";

export type ExperienceLevel = "beginner" | "junior" | "mid" | "senior";
export type SummaryTone = "balanced" | "dynamic" | "executive";

export interface CareerSector {
  id: string;
  defaultTemplate: TemplateId;
  defaultAccent: string;
  matchKeywords: string[];
  name: Record<SupportedLocale, string>;
  roles: Record<SupportedLocale, string[]>;
  bullets: Record<SupportedLocale, string[]>;
  skills: Record<SupportedLocale, string[]>;
  degrees: Record<SupportedLocale, string[]>;
}

export const CAREER_SECTORS: CareerSector[] = [
  {
    id: "retail",
    defaultTemplate: "modern",
    defaultAccent: "#1d4ed8",
    matchKeywords: [
      "vente", "vendeur", "vendeuse", "supermarché", "magasin", "caisse", "caissier", "rayon",
      "commerce", "commercial", "boutique", "retail", "sales", "store", "cashier", "verkauf",
      "einzelhandel", "verkaf", "geschäft",
    ],
    name: {
      fr: "Commerce, Vente & Distribution",
      en: "Retail, Sales & Merchandising",
      de: "Handel, Verkauf & Vertrieb",
      lb: "Handel, Verkaf & Distributioun",
    },
    roles: {
      fr: ["Conseiller de vente", "Employé polyvalent / Supermarché", "Hôte de caisse", "Responsable de rayon", "Commercial B2B"],
      en: ["Sales Advisor", "Retail Store Associate", "Cashier & Customer Associate", "Department Supervisor", "B2B Sales Representative"],
      de: ["Verkaufsberater", "Einzelhandelskaufmann", "Kassierer / Kundenbetreuer", "Abteilungsleiter", "Vertriebsmitarbeiter B2B"],
      lb: ["Verkafsberoder", "Mataarbechter am Handel", "Caissier / Clientsaccueil", "Responsabel vum Rayon", "Commercial B2B"],
    },
    bullets: {
      fr: [
        "Accueil chaleureux, orientation et conseil personnalisé auprès de la clientèle au quotidien.",
        "Tenue fiable de la caisse, gestion des encaissements et clôture rigoureuse en fin de journée.",
        "Mise en rayon, réassort régulier, étiquetage des prix et contrôle des dates de fraîcheur.",
        "Écoute active et résolution calme des demandes, échanges et réclamations clients.",
        "Réception des livraisons, vérification des quantités et organisation ordonnée de la réserve.",
        "Présentation soignée des produits et maintien de la propreté de l'espace de vente.",
        "Fidélisation de la clientèle grâce à la connaissance précise des gammes et promotions.",
        "Travail fluide en équipe lors des périodes de forte affluence et d'inventaires.",
      ],
      en: [
        "Welcomed customers warmly, identified their needs, and recommended tailored products.",
        "Operated point-of-sale checkout accurately, handling cash, cards, and end-of-day balancing.",
        "Maintained well-stocked shelves, accurate pricing labels, and fresh product rotation.",
        "Resolved customer inquiries, returns, and exchanges calmly to preserve satisfaction.",
        "Received incoming deliveries, verified stock counts, and kept backroom inventory organized.",
        "Kept store displays tidy, visually appealing, and aligned with merchandising standards.",
        "Supported teammates smoothly during peak shopping hours and seasonal inventories.",
      ],
      de: [
        "Freundliche Begrüßung, aktive Bedarfsanalyse und individuelle Kundenberatung im Tagesgeschäft.",
        "Zuverlässige Kassenführung, sichere Zahlungsabwicklung und sorgfältiger Tagesabschluss.",
        "Warenverräumung, Preisauszeichnung, Frischekontrolle und ansprechende Warenpräsentation.",
        "Lösungsorientierter Umgang mit Kundenfragen, Umtauschen und Reklamationen.",
        "Warenannahme, Bestandskontrolle und strukturierte Organisation im Lager.",
        "Engagierte Teamarbeit in Stoßzeiten sowie sorgfältige Unterstützung bei Inventuren.",
      ],
      lb: [
        "Frëndlechen Empfang, Orientéierung a perséinlech Berodung vun de Clienten am Alldag.",
        "Zouverlässeg Féierung vun der Kees, Encaissementer a korrekt Ofschlosskontrollen.",
        "Opfëlle vun de Rayonen, Präis-Etikettéierung a Kontroll vun der Frëschheet.",
        "Roueg a léisungsorientéiert Behandlung vu Clientsufroen an Ëmtosch.",
        "Empfang vu Liwwerungen, Kontroll vum Stock an Uerdnung am Lager.",
        "Gutt Zesummenaarbecht an der Ekipp während Spëtzenzäiten an Inventairen.",
      ],
    },
    skills: {
      fr: ["Accueil & conseil client", "Tenue de caisse", "Mise en rayon & stocks", "Merchandising", "Négociation commerciale", "Gestion des réclamations", "Esprit d'équipe", "Sens du service"],
      en: ["Customer Service", "POS & Cash Handling", "Inventory & Restocking", "Visual Merchandising", "Consultative Selling", "Conflict Resolution", "Teamwork", "Time Management"],
      de: ["Kundenberatung", "Kassenführung", "Warenwirtschaft", "Warenpräsentation", "Verkaufsgespräche", "Reklamationsmanagement", "Teamfähigkeit", "Serviceorientierung"],
      lb: ["Clientsberodung", "Keeseféierung", "Stockmanagement", "Merchandising", "Verkaf", "Teamgeescht", "Serviceorientéierung", "Organisatioun"],
    },
    degrees: {
      fr: ["Baccalauréat professionnel Commerce", "BTS Management Commercial Opérationnel", "DAP Agent commercial / Vente", "Licence Commerce & Distribution"],
      en: ["High School Diploma", "Associate Degree in Retail & Sales", "B.A. in Business & Commerce", "Vocational Retail Certificate"],
      de: ["Ausbildung Kaufmann im Einzelhandel", "Abitur / Fachabitur Wirtschaft", "Bachelor Betriebswirtschaftslehre"],
      lb: ["DAP Agent commercial", "Diplôme de fin d'études secondaires", "BTS Commerce & Gestion"],
    },
  },
  {
    id: "tech",
    defaultTemplate: "minimalist",
    defaultAccent: "#18181b",
    matchKeywords: [
      "développeur", "developer", "dev", "web", "software", "informatique", "it", "support",
      "data", "analyst", "programmeur", "ingénieur", "devops", "cloud", "react", "python",
      "cyber", "ux", "ui", "tech", "digital", "entwickler", "informatik",
    ],
    name: {
      fr: "Informatique, Tech & Digital",
      en: "IT, Software & Digital",
      de: "IT, Software & Digital",
      lb: "Informatik, Tech & Digital",
    },
    roles: {
      fr: ["Développeur Web Full-Stack", "Technicien Support IT", "Data Analyst", "Chef de projet digital", "Designer UI/UX"],
      en: ["Full-Stack Web Developer", "IT Support Technician", "Data Analyst", "Digital Project Manager", "UI/UX Designer"],
      de: ["Full-Stack Webentwickler", "IT-Support-Spezialist", "Data Analyst", "Digitaler Projektmanager", "UI/UX Designer"],
      lb: ["Full-Stack Web-Entwéckler", "IT-Support Techniker", "Data Analyst", "Digital Projetmanager", "UI/UX Designer"],
    },
    bullets: {
      fr: [
        "Conception et développement d'interfaces web responsives, accessibles et performantes.",
        "Maintenance évolutive, correction d'anomalies et amélioration continue de la qualité du code.",
        "Diagnostic et résolution efficace des incidents techniques utilisateurs (matériel et logiciel).",
        "Conception de requêtes SQL et tableaux de bord clairs pour guider les décisions métier.",
        "Collaboration étroite avec les équipes produit, design et métier en méthodologie Agile.",
        "Rédaction de documentation technique claire pour faciliter la prise en main par l'équipe.",
        "Automatisation de tâches répétitives permettant de fiabiliser les livraisons.",
        "Veille technologique active et respect strict des bonnes pratiques de sécurité et RGPD.",
      ],
      en: [
        "Designed and developed responsive, accessible, and high-performance web applications.",
        "Debugged production issues, refactored legacy modules, and improved code maintainability.",
        "Diagnosed and resolved user hardware, software, and network support tickets promptly.",
        "Built clean SQL queries and analytical dashboards to support business decision-making.",
        "Collaborated across product, design, and engineering squads using Agile/Scrum practices.",
        "Authored clear technical documentation and onboarding guides for team members.",
        "Automated recurring workflows and testing steps to ensure reliable deployments.",
      ],
      de: [
        "Entwicklung responsiver, barrierefreier und performanter Webanwendungen.",
        "Analyse und Behebung technischer Fehler sowie nachhaltige Verbesserung der Codequalität.",
        "Strukturierte Bearbeitung von IT-Support-Anfragen (Hard-, Software und Netzwerk).",
        "Erstellung aussagekräftiger SQL-Abfragen und Dashboards zur datengestützten Steuerung.",
        "Enge Zusammenarbeit mit Produkt-, Design- und Fachteams in agilen Sprints.",
        "Erstellung verständlicher technischer Dokumentationen und Anwenderhilfen.",
      ],
      lb: [
        "Konzeptioun an Entwécklung vu responsiven, séieren an zougängleche Webapplikatiounen.",
        "Analyse a Korrektur vu Feeler souwéi kontinuéierlech Verbesserung vun der Codequalitéit.",
        "Effikass Léisung vun IT-Support-Ufroen (Hardware, Software a Reseau).",
        "Erstellung vu kloeren SQL-Ufroen an Dashboards fir Geschäftsentwécklungen.",
        "Enk Zesummenaarbecht mat Produkt- an Designekippen an enger agiler Struktur.",
      ],
    },
    skills: {
      fr: ["JavaScript / TypeScript", "React / Next.js", "Python", "SQL", "Git / GitHub", "HTML / CSS", "Support IT & Réseau", "Figma", "Agile / Scrum", "Résolution de problèmes"],
      en: ["JavaScript / TypeScript", "React / Next.js", "Python", "SQL", "Git / GitHub", "HTML / CSS", "IT Support & Networking", "Figma", "Agile / Scrum", "Problem Solving"],
      de: ["JavaScript / TypeScript", "React / Next.js", "Python", "SQL", "Git / GitHub", "HTML / CSS", "IT-Support & Netzwerk", "Figma", "Agile / Scrum", "Problemlösung"],
      lb: ["JavaScript / TypeScript", "React / Next.js", "Python", "SQL", "Git / GitHub", "HTML / CSS", "IT-Support & Reseau", "Figma", "Agile / Scrum", "Problemléisung"],
    },
    degrees: {
      fr: ["Bachelor en Informatique", "Master Informatique / Génie logiciel", "BTS Informatique / Systèmes numériques", "Formation Développeur Web"],
      en: ["B.Sc. in Computer Science", "M.Sc. in Software Engineering", "IT Systems Diploma", "Full-Stack Web Development Certificate"],
      de: ["B.Sc. Informatik", "M.Sc. Wirtschaftsinformatik", "Ausbildung Fachinformatiker"],
      lb: ["Bachelor an der Informatik", "Master Informatik", "BTS Informatique", "DT Informatique"],
    },
  },
  {
    id: "admin",
    defaultTemplate: "professional",
    defaultAccent: "#1e3a5f",
    matchKeywords: [
      "administratif", "administration", "secrétaire", "secrétariat", "assistant", "assistante",
      "office", "accueil", "réception", "rh", "ressources humaines", "hr", "bureau",
      "sachbearbeiter", "büro", "personal", "sekretariat",
    ],
    name: {
      fr: "Administration, Secrétariat & RH",
      en: "Administration, Office & HR",
      de: "Verwaltung, Büro & Personal",
      lb: "Administratioun, Sekretariat & HR",
    },
    roles: {
      fr: ["Assistant administratif", "Office Manager", "Chargé des ressources humaines", "Agent d'accueil / Réceptionniste", "Secrétaire de direction"],
      en: ["Administrative Assistant", "Office Manager", "Human Resources Coordinator", "Front Desk Receptionist", "Executive Assistant"],
      de: ["Bürokaufmann / Assistenz", "Office Manager", "HR-Koordinator / Personalreferent", "Empfangsmitarbeiter", "Assistenz der Geschäftsführung"],
      lb: ["Administrativen Assistent", "Office Manager", "HR-Koordinator", "Empfang / Réceptioun", "Sekretär(in)"],
    },
    bullets: {
      fr: [
        "Gestion quotidienne de l'accueil physique et téléphonique dans un environnement multilingue.",
        "Rédaction, mise en forme et suivi rigoureux des courriers, comptes rendus et dossiers administratifs.",
        "Organisation des agendas, planification des réunions et coordination des déplacements.",
        "Classement, numérisation et mise à jour fiable des bases de données internes et factures.",
        "Suivi administratif du personnel : contrats, congés, intégration des nouveaux collaborateurs.",
        "Préparation de tableaux de suivi et synthèses mensuelles sous Microsoft Excel.",
        "Interface efficace entre la direction, les équipes internes, les clients et les prestataires.",
      ],
      en: [
        "Managed front-desk reception, phone inquiries, and visitor coordination in multilingual settings.",
        "Prepared, formatted, and tracked correspondence, meeting minutes, and administrative files.",
        "Coordinated calendars, scheduled meetings, and arranged logistics smoothly.",
        "Maintained accurate digital records, databases, and invoice tracking logs.",
        "Supported HR administration including onboarding, leave tracking, and employee documentation.",
        "Compiled clear monthly reports and operational spreadsheets in Microsoft Excel.",
      ],
      de: [
        "Professioneller Empfang von Gästen sowie zuverlässige telefonische und schriftliche Korrespondenz.",
        "Strukturierte Erstellung, Pflege und Ablage von Dokumenten, Protokollen und Verträgen.",
        "Souveräne Termin-, Reise- und Besprechungsorganisation für Teams und Führungskräfte.",
        "Pflege interner Datenbanken, Rechnungsprüfung und vorbereitende Buchhaltung.",
        "Unterstützung im Personalwesen bei Onboarding, Zeiterfassung und Bewerberkoordination.",
      ],
      lb: [
        "Professionellen Empfang um Telefon an op der Plaz an engem méisproochege Kader.",
        "Schreiwen, Strukturéieren a Suivi vu Bréiwer, Protokoller an administrativen Dossieren.",
        "Organisatioun vun Agendaen, Reuniounen a Koordinatioun mat Partner.",
        "Suergfälteg Klasséierung, Digitaliséierung an Aktualiséierung vun internen Datebanken.",
        "Ënnerstëtzung am HR-Beräich (Kontrakter, Congéen, Onboarding).",
      ],
    },
    skills: {
      fr: ["Gestion administrative", "Microsoft Excel & Word", "Organisation & planning", "Rédaction professionnelle", "Gestion d'agenda", "Accueil multilingue", "Confidentialité & RGPD", "Suivi RH"],
      en: ["Office Administration", "Microsoft Excel & Word", "Scheduling & Coordination", "Business Writing", "Document Management", "HR Support", "Confidentiality", "Multitasking"],
      de: ["Büroorganisation", "MS Office (Excel, Word)", "Terminplanung", "Korrespondenz", "Dokumentenmanagement", "Personaladministration", "Diskretion", "Zuverlässigkeit"],
      lb: ["Administratioun", "MS Office (Excel, Word)", "Organisatioun & Planning", "Korrespondenz", "Clientsaccueil", "HR-Support", "Diskretioun", "Zouverlässegkeet"],
    },
    degrees: {
      fr: ["BTS Support à l'Action Managériale", "Licence Administration / RH", "Baccalauréat STMG / Secrétariat", "DAP Agent administratif et commercial"],
      en: ["B.A. in Business Administration", "Associate Degree in Office Management", "HR Administration Diploma", "High School Diploma"],
      de: ["Ausbildung Kaufmann für Büromanagement", "Bachelor Betriebswirtschaft / HR", "Abitur"],
      lb: ["DAP Agent administratif et commercial", "BTS Assistant de direction", "Bachelor Management / HR"],
    },
  },
  {
    id: "finance",
    defaultTemplate: "corporate",
    defaultAccent: "#0f172a",
    matchKeywords: [
      "finance", "financier", "banque", "bancaire", "comptable", "comptabilité", "audit",
      "kyc", "aml", "compliance", "contrôle", "gestion", "assurance", "accounting", "bank",
      "auditor", "buchhaltung", "finanzen", "steuer",
    ],
    name: {
      fr: "Finance, Banque & Comptabilité",
      en: "Finance, Banking & Accounting",
      de: "Finanzen, Bank & Buchhaltung",
      lb: "Finanzen, Bank & Comptabilitéit",
    },
    roles: {
      fr: ["Comptable", "Analyste financier", "Chargé Compliance / KYC", "Conseiller bancaire", "Auditeur financier"],
      en: ["Accountant", "Financial Analyst", "Compliance / KYC Officer", "Banking Advisor", "Financial Auditor"],
      de: ["Buchhalter / Bilanzbuchhalter", "Finanzanalyst", "Compliance / KYC Spezialist", "Bankberater", "Wirtschaftsprüfer / Auditor"],
      lb: ["Comptable", "Finanzanalyst", "Compliance / KYC Officer", "Bankberoder", "Auditeur financier"],
    },
    bullets: {
      fr: [
        "Saisie, contrôle et lettrage des écritures comptables fournisseurs, clients et bancaires.",
        "Préparation des clôtures mensuelles, déclarations fiscales (TVA) et états financiers.",
        "Analyse des dossiers KYC / AML et vérification rigoureuse de la conformité réglementaire.",
        "Suivi budgétaire, analyse des écarts et élaboration de reportings financiers fiables.",
        "Accompagnement et conseil personnalisé d'un portefeuille de clients particuliers ou entreprises.",
        "Fiabilisation et automatisation des tableaux d'analyse sous Excel et outils ERP.",
      ],
      en: [
        "Processed and reconciled accounts payable, accounts receivable, and bank statements accurately.",
        "Assisted in monthly closings, VAT filings, and statutory financial reporting.",
        "Performed KYC/AML due diligence reviews and ensured strict regulatory compliance.",
        "Prepared budget variance analyses and clear KPI reports for senior stakeholders.",
        "Advised retail and corporate banking clients on tailored financial solutions.",
      ],
      de: [
        "Sorgfältige Kontierung, Buchung und Abstimmung von Kreditoren-, Debitoren- und Bankkonten.",
        "Mitwirkung bei Monats- und Jahresabschlüssen sowie Umsatzsteuervoranmeldungen.",
        "Durchführung von KYC-/AML-Prüfungen und Sicherstellung regulatorischer Compliance.",
        "Erstellung von Budgetvergleichen, Abweichungsanalysen und aussagekräftigen Reportings.",
      ],
      lb: [
        "Suergfälteg Erfaassung a Kontroll vu Fournisseurs-, Clients- a Bankbuchungen.",
        "Virbereedung vu Mount- an Joresofschlëss souwéi TVA-Deklaratiounen.",
        "Analyse vu KYC/AML-Dossieren an Iwwerpréiwung vun der Konformitéit.",
        "Budget-Suivi a kloer finanziell Reportingen ënnert Excel an ERP-Systemer.",
      ],
    },
    skills: {
      fr: ["Comptabilité générale", "Microsoft Excel avancé", "Reporting financier", "KYC / AML & Compliance", "Analyse budgétaire", "ERP / SAP / BOB", "Rigueur analytique", "Fiscalité & TVA"],
      en: ["General Accounting", "Advanced Microsoft Excel", "Financial Reporting", "KYC / AML Compliance", "Budgeting & Forecasting", "ERP / SAP", "Analytical Rigor", "Audit Preparation"],
      de: ["Finanzbuchhaltung", "Excel (Fortgeschritten)", "Finanzreporting", "KYC / AML Compliance", "Budgetplanung", "SAP / DATEV", "Analytische Stärke"],
      lb: ["Comptabilitéit", "Excel avancéiert", "Finanzreporting", "KYC / AML Compliance", "Budgetanalyse", "ERP / SAP / BOB", "Genauegkeet"],
    },
    degrees: {
      fr: ["Master Finance / Audit / Comptabilité", "Bachelor / Licence Comptabilité & Gestion", "BTS Comptabilité et Gestion", "Certification AML / KYC"],
      en: ["M.Sc. in Finance & Accounting", "B.Sc. in Economics & Finance", "Accounting & Tax Diploma", "AML / Compliance Certificate"],
      de: ["Master Finance & Accounting", "Bachelor Betriebswirtschaft / Finanzen", "Ausbildung Bankkaufmann / Steuerfachangestellter"],
      lb: ["Master Finance / Audit", "Bachelor Gestion & Comptabilitéit", "BTS Comptabilitéit"],
    },
  },
  {
    id: "hospitality",
    defaultTemplate: "elegant",
    defaultAccent: "#9f1239",
    matchKeywords: [
      "restauration", "restaurant", "serveur", "serveuse", "cuisine", "cuisinier", "chef",
      "hôtel", "hôtellerie", "bar", "barista", "réceptionniste", "tourisme", "waiter",
      "hospitality", "cook", "hotel", "gastronomie", "kellner", "koch",
    ],
    name: {
      fr: "Restauration, Hôtellerie & Tourisme",
      en: "Hospitality, Food & Tourism",
      de: "Gastronomie, Hotellerie & Tourismus",
      lb: "Gastronomie, Hotellerie & Tourismus",
    },
    roles: {
      fr: ["Serveur / Chef de rang", "Cuisinier / Commis de cuisine", "Réceptionniste d'hôtel", "Barista / Barman", "Employé polyvalent restauration"],
      en: ["Server / Waiter", "Cook / Kitchen Assistant", "Hotel Receptionist", "Barista / Bartender", "Hospitality Team Member"],
      de: ["Servicekraft / Kellner", "Koch / Küchenhilfe", "Hotelrezeptionist", "Barista / Barkeeper", "Mitarbeiter Gastronomie"],
      lb: ["Serveur / Chef de rang", "Kach / Commis", "Hotel-Réceptionniste", "Barista / Barman", "Mataarbechter Gastronomie"],
    },
    bullets: {
      fr: [
        "Accueil souriant des clients, prise de commandes rapide et service attentif en salle.",
        "Conseil sur la carte, les accords mets-boissons et les éventuels allergènes.",
        "Mise en place soignée de la salle ou du poste de travail avant chaque service.",
        "Respect rigoureux des règles d'hygiène et de sécurité alimentaire (normes HACCP).",
        "Gestion fluide des encaissements et coordination constante entre la salle et la cuisine.",
        "Accueil multilingue des voyageurs (check-in / check-out) et gestion des réservations.",
        "Maintien du calme et de la qualité de service lors des coups de feu.",
      ],
      en: [
        "Greeted guests warmly, took accurate orders, and delivered attentive table service.",
        "Advised guests on menu options, daily specials, and dietary requirements.",
        "Prepared dining area or kitchen station efficiently prior to each shift.",
        "Strictly followed food safety, cleanliness, and HACCP hygiene standards.",
        "Handled guest check-in/check-out, bookings, and billing smoothly in multiple languages.",
        "Maintained composure and speed during busy peak dining hours.",
      ],
      de: [
        "Herzlicher Empfang der Gäste, strukturierte Bestellaufnahme und aufmerksamer Tischservice.",
        "Kompetente Beratung zu Speisen, Getränken und Allergenen.",
        "Sorgfältige Vorbereitung von Gastraum oder Küchenposten vor Servicebeginn.",
        "Konsequente Einhaltung aller Hygiene- und HACCP-Standards.",
        "Mehrsprachige Gästebetreuung am Empfang inkl. Check-in, Check-out und Reservierungen.",
      ],
      lb: [
        "Frëndlechen Empfang vun de Gäscht, séier Bestellung an opmierksame Service.",
        "Berodung zu der Kaart, Gedrénks an Allergenen.",
        "Suergfälteg Virbereedung vum Sall oder der Kichen virum Service.",
        "Strikt Anhale vun den Hygiène- an HACCP-Reegelen.",
        "Méisproochege Check-in/Check-out a Gestioun vu Reservatiounen.",
      ],
    },
    skills: {
      fr: ["Service en salle", "Accueil client multilingue", "Normes HACCP & hygiène", "Gestion du stress", "Encaissement", "Esprit d'équipe", "Préparation culinaire", "Sens du détail"],
      en: ["Table & Guest Service", "Multilingual Hospitality", "Food Safety / HACCP", "Composure Under Pressure", "POS Billing", "Teamwork", "Front Desk Operations", "Attention to Detail"],
      de: ["Gästeservice", "Mehrsprachiger Empfang", "HACCP & Hygiene", "Belastbarkeit", "Kassensystem", "Teamgeist", "Reservierungssysteme"],
      lb: ["Service am Sall", "Méisproochegen Accueil", "HACCP & Hygiène", "Stressresistenz", "Kees", "Teamgeescht"],
    },
    degrees: {
      fr: ["CAP / DAP Hôtellerie-Restauration", "Bac Pro Commercialisation et Services", "BTS Management Hôtellerie-Restauration", "Formation Hygiène HACCP"],
      en: ["Hospitality & Catering Diploma", "Culinary Arts Certificate", "Food Safety & HACCP Certificate"],
      de: ["Ausbildung Hotelfachmann / Restaurantfachmann", "Ausbildung Koch", "HACCP-Zertifikat"],
      lb: ["DAP Hôtellerie / Restauratioun", "DT Gestion hôtelière", "HACCP-Zertifikat"],
    },
  },
  {
    id: "logistics",
    defaultTemplate: "ats",
    defaultAccent: "#1e3a5f",
    matchKeywords: [
      "logistique", "transport", "entrepôt", "magasinier", "cariste", "chauffeur", "livreur",
      "commande", "préparateur", "supply", "stock", "industrie", "production", "opérateur",
      "warehouse", "driver", "logistics", "lager", "fahrer", "logistik",
    ],
    name: {
      fr: "Logistique, Transport & Industrie",
      en: "Logistics, Supply Chain & Operations",
      de: "Logistik, Transport & Produktion",
      lb: "Logistik, Transport & Industrie",
    },
    roles: {
      fr: ["Préparateur de commandes", "Magasinier / Cariste", "Chauffeur-livreur", "Coordinateur logistique", "Opérateur de production"],
      en: ["Order Picker / Warehouse Associate", "Forklift Operator / Storekeeper", "Delivery Driver", "Logistics Coordinator", "Production Operator"],
      de: ["Kommissionierer / Lagermitarbeiter", "Gabelstaplerfahrer", "Auslieferungsfahrer", "Logistikkoordinator", "Produktionsmitarbeiter"],
      lb: ["Commandë-Virbereeder", "Magasinier / Cariste", "Chauffeur-Liwwerant", "Logistik-Koordinator", "Produktiouns-Operateur"],
    },
    bullets: {
      fr: [
        "Préparation, contrôle qualité et conditionnement précis des commandes dans le respect des délais.",
        "Réception, déchargement, vérification des bons de livraison et rangement sécurisé des palettes.",
        "Suivi informatique des stocks et inventaires réguliers via scanner et logiciel WMS.",
        "Planification optimisée des tournées de livraison et relation professionnelle avec les destinataires.",
        "Application stricte des consignes de sécurité, gestes et postures en entrepôt ou atelier.",
        "Coordination quotidienne entre les équipes d'expédition, transporteurs et service client.",
      ],
      en: [
        "Picked, quality-checked, and packed outgoing orders accurately to meet daily dispatch deadlines.",
        "Received incoming freight, verified delivery notes, and stored stock safely.",
        "Tracked inventory levels and cycle counts using handheld scanners and WMS software.",
        "Completed timely multi-stop delivery routes while ensuring safe vehicle operation.",
        "Followed workplace safety protocols and warehouse cleanliness standards strictly.",
      ],
      de: [
        "Sorgfältige Kommissionierung, Qualitätskontrolle und termingerechte Verpackung von Aufträgen.",
        "Warenannahme, Prüfung der Lieferpapiere und sichere Einlagerung mittels Flurförderzeugen.",
        "Bestandsführung und Inventuren mit Handscanner und Warenwirtschaftssystem (WMS).",
        "Zuverlässige Tourenplanung und pünktliche Auslieferung beim Kunden.",
        "Konsequente Einhaltung aller Arbeitssicherheits- und Qualitätsvorschriften.",
      ],
      lb: [
        "Präzis Virbereedung, Kontroll a Verpakung vu Commanden an der Zäit.",
        "Empfang, Kontroll vu Liwwerschäiner a séchert Araumë vu Paletten.",
        "Stock-Suivi an Inventairen mat Scanner a WMS-Software.",
        "Zouverlässeg Liwwerungen an Anhale vun alle Sécherheetsreegelen.",
      ],
    },
    skills: {
      fr: ["Préparation de commandes", "Gestion des stocks / WMS", "Contrôle qualité", "Sécurité en entrepôt", "CACES / Conduite chariot", "Planification transport", "Ponctualité & fiabilité"],
      en: ["Order Fulfillment", "Inventory & WMS", "Quality Inspection", "Warehouse Safety", "Forklift Operation", "Route Planning", "Reliability"],
      de: ["Kommissionierung", "Lagerverwaltung / WMS", "Qualitätskontrolle", "Arbeitssicherheit", "Staplerschein", "Tourenplanung", "Zuverlässigkeit"],
      lb: ["Commande-Virbereedung", "Stock & WMS", "Qualitéitskontroll", "Sécherheet", "Cariste", "Pünktlechkeet"],
    },
    degrees: {
      fr: ["CAP / Bac Pro Logistique", "BTS Gestion des Transports et Logistique", "Certificat Cariste / CACES", "Permis B / C / CE"],
      en: ["Logistics & Supply Chain Diploma", "Forklift Safety Certification", "Driver's License"],
      de: ["Ausbildung Fachkraft für Lagerlogistik", "Gabelstaplerschein", "Führerschein Klasse B / C"],
      lb: ["DAP Logisticien", "BTS Logistik & Transport", "Cariste-Zertifikat"],
    },
  },
  {
    id: "health",
    defaultTemplate: "europass",
    defaultAccent: "#0f766e",
    matchKeywords: [
      "santé", "infirmier", "infirmière", "aide-soignant", "médical", "soin", "social",
      "éducateur", "crèche", "enfant", "pharmacie", "nurse", "healthcare", "care",
      "pflege", "gesundheit", "erzieher", "krankenpfleger",
    ],
    name: {
      fr: "Santé, Social & Petite enfance",
      en: "Healthcare, Care & Social Work",
      de: "Gesundheit, Pflege & Soziales",
      lb: "Gesondheet, Soziales & Kannerbetreiung",
    },
    roles: {
      fr: ["Infirmier / Infirmière", "Aide-soignant(e)", "Assistant médical / Secrétaire médicale", "Éducateur / Auxiliaire petite enfance", "Aide à domicile"],
      en: ["Registered Nurse", "Care Assistant", "Medical Assistant", "Early Childhood Educator", "Social Support Worker"],
      de: ["Pflegefachkraft", "Pflegehelfer", "Medizinische Fachangestellte", "Erzieher / Pädagogische Fachkraft", "Sozialbetreuer"],
      lb: ["Infirmier / Infirmière", "Aide-soignant(e)", "Medizinesch Sekretärin", "Educateur / Kannerbetreier", "Sozialbegleeder"],
    },
    bullets: {
      fr: [
        "Accompagnement bienveillant des patients ou bénéficiaires dans les actes essentiels du quotidien.",
        "Suivi attentif de l'état de santé, transmissions écrites précises et travail en équipe pluridisciplinaire.",
        "Respect strict des protocoles d'hygiène, de sécurité et du secret professionnel.",
        "Accueil rassurant des familles, écoute active et orientation adaptée.",
        "Animation d'activités éducatives, ludiques et d'éveil adaptées à chaque tranche d'âge.",
        "Gestion rigoureuse des rendez-vous, dossiers patients et coordination avec les praticiens.",
      ],
      en: [
        "Provided compassionate daily care and support while preserving patient dignity and comfort.",
        "Monitored well-being closely, maintained accurate clinical notes, and coordinated with care teams.",
        "Adhered strictly to hygiene protocols, safety guidelines, and patient confidentiality.",
        "Communicated warmly with families and supported tailored educational or daily activities.",
      ],
      de: [
        "Einfühlsame Betreuung und Unterstützung von Patienten oder Kindern im Alltag.",
        "Sorgfältige Dokumentation, Beobachtung und enge Zusammenarbeit im multiprofessionellen Team.",
        "Konsequente Einhaltung von Hygiene-, Sicherheits- und Datenschutzstandards.",
        "Vertrauensvolle Kommunikation mit Angehörigen sowie Gestaltung fördernder Aktivitäten.",
      ],
      lb: [
        "Empathesch Begleedung a Betreiung vu Patienten oder Kanner am Alldag.",
        "Genaue Suivi, kloer Dokumentatioun an Zesummenaarbecht an enger multidisziplinärer Ekipp.",
        "Strikt Anhale vun Hygiène-, Sécherheets- a Vertraulechkeetsreegelen.",
        "Opmierksame Kontakt mat Familljen an Organisatioun vu pedagogeschen Aktivitéiten.",
      ],
    },
    skills: {
      fr: ["Accompagnement & écoute", "Protocoles d'hygiène & soins", "Secret professionnel", "Travail pluridisciplinaire", "Patience & empathie", "Gestes de premiers secours", "Gestion de dossiers patients"],
      en: ["Patient & Daily Care", "Hygiene & Safety Protocols", "Confidentiality", "Interdisciplinary Teamwork", "Empathy & Patience", "First Aid", "Care Documentation"],
      de: ["Pflege & Betreuung", "Hygiene- & Sicherheitsstandards", "Schweigepflicht", "Teamarbeit", "Empathie & Geduld", "Erste Hilfe", "Dokumentation"],
      lb: ["Betreiung & Fleeg", "Hygiène & Sécherheet", "Beruffsgeheimnis", "Ekippenaarbecht", "Empathie", "Éischt Hëllef"],
    },
    degrees: {
      fr: ["Diplôme d'État Infirmier / Aide-soignant", "Diplôme d'Éducateur gradué / DAP Éducateur", "Formation Premiers Secours", "Secrétariat Médical"],
      en: ["B.Sc. in Nursing / Care Diploma", "Early Childhood Education Diploma", "First Aid & CPR Certification"],
      de: ["Ausbildung Pflegefachmann / MFA", "Studium Soziale Arbeit / Pädagogik", "Erste-Hilfe-Zertifikat"],
      lb: ["Bachelor Infirmière / Éducateur", "DAP Aide-soignant / Éducateur", "Éischt-Hëllef-Zertifikat"],
    },
  },
  {
    id: "marketing",
    defaultTemplate: "creative",
    defaultAccent: "#0f766e",
    matchKeywords: [
      "marketing", "communication", "community", "social media", "graphiste", "design",
      "créatif", "contenu", "content", "seo", "produit", "brand", "publicité", "événementiel",
    ],
    name: {
      fr: "Marketing, Communication & Création",
      en: "Marketing, Communications & Design",
      de: "Marketing, Kommunikation & Design",
      lb: "Marketing, Kommunikatioun & Design",
    },
    roles: {
      fr: ["Chargé de marketing & communication", "Community Manager", "Graphiste / Designer", "Chef de produit", "Chargé événementiel"],
      en: ["Marketing & Communications Specialist", "Social Media Manager", "Graphic Designer", "Product Manager", "Events Coordinator"],
      de: ["Marketing- & Kommunikationsmanager", "Social Media Manager", "Grafikdesigner", "Produktmanager", "Eventmanager"],
      lb: ["Marketing- & Kommunikatiounsmanager", "Community Manager", "Graphiste / Designer", "Produktmanager", "Event-Koordinator"],
    },
    bullets: {
      fr: [
        "Création de contenus éditoriaux et visuels engageants pour le web, les réseaux sociaux et les newsletters.",
        "Planification et pilotage de campagnes digitales avec suivi régulier des indicateurs de performance (KPI).",
        "Conception de supports de communication clairs et cohérents avec l'identité de marque.",
        "Animation quotidienne des communautés en ligne et réponses attentives aux audiences.",
        "Coordination de prestataires créatifs et organisation d'événements clients ou internes.",
        "Veille concurrentielle et analyse des tendances pour proposer des idées nouvelles et mesurables.",
      ],
      en: [
        "Created compelling visual and written content across social media, web, and email newsletters.",
        "Planned and executed digital campaigns while tracking reach, engagement, and conversion KPIs.",
        "Designed brand-consistent marketing assets using Figma, Canva, and Adobe tools.",
        "Managed online communities daily and partnered with cross-functional teams on launches.",
      ],
      de: [
        "Erstellung zielgruppengerechter Inhalte und Visuals für Web, Social Media und Newsletter.",
        "Planung, Umsetzung und KPI-Auswertung digitaler Marketingkampagnen.",
        "Gestaltung markenkonformer Kommunikationsmittel mit Figma, Canva und Adobe Creative Cloud.",
        "Aktives Community-Management sowie Organisation von Kunden- und Team-Events.",
      ],
      lb: [
        "Erstellung vu kreativen Texter a Visueller fir Web, Social Media an Newsletteren.",
        "Planung a Suivi vun digitale Campagnen inklusiv KPI-Analyse.",
        "Gestaltung vu Kommunikatiounsmaterial no der Markenidentitéit.",
        "Gestioun vun Online-Communautéiten an Organisatioun vun Eventer.",
      ],
    },
    skills: {
      fr: ["Stratégie digitale", "Rédaction & copywriting", "Canva / Figma / Adobe", "Réseaux sociaux", "SEO & Analytics", "Gestion de campagne", "Créativité", "Gestion de projet"],
      en: ["Digital Strategy", "Copywriting", "Figma / Canva / Adobe", "Social Media", "SEO & Analytics", "Campaign Management", "Brand Design", "Project Coordination"],
      de: ["Digitales Marketing", "Text & Konzeption", "Figma / Canva / Adobe", "Social Media", "SEO & Analytics", "Kampagnensteuerung", "Kreativität"],
      lb: ["Digital Marketing", "Redaktioun", "Figma / Canva / Adobe", "Social Media", "SEO & Analytics", "Kreativitéit", "Projetmanagement"],
    },
    degrees: {
      fr: ["Master Marketing & Communication", "Bachelor Communication Digitale", "BTS Communication", "Diplôme Design Graphique"],
      en: ["M.A. in Marketing & Communications", "B.A. in Digital Media / Design", "Digital Marketing Certificate"],
      de: ["Master Marketing & Kommunikation", "Bachelor Medien- & Kommunikationsdesign"],
      lb: ["Master Marketing & Kommunikatioun", "Bachelor Digital Media", "BTS Communication"],
    },
  },
  {
    id: "student",
    defaultTemplate: "first-job",
    defaultAccent: "#0d9488",
    matchKeywords: [
      "étudiant", "stage", "stagiaire", "alternance", "premier emploi", "junior", "student",
      "intern", "internship", "graduate", "praktikum", "werkstudent", "schüler", "lycée",
    ],
    name: {
      fr: "Étudiant, Stage & Premier emploi",
      en: "Student, Internship & First Job",
      de: "Studium, Praktikum & Berufseinstieg",
      lb: "Student, Stage & Éischten Job",
    },
    roles: {
      fr: ["Stagiaire / Alternant", "Candidat premier emploi polyvalent", "Job étudiant / Saison", "Jeune diplômé", "Assistant junior"],
      en: ["Intern / Work-Study Student", "Entry-Level Candidate", "Part-Time / Seasonal Associate", "Recent Graduate", "Junior Assistant"],
      de: ["Praktikant / Werkstudent", "Berufseinsteiger", "Studierende Aushilfe / Ferienjob", "Absolvent", "Junior Assistent"],
      lb: ["Stagiaire / Alternant", "Éischten Job (Polyvalent)", "Studentenjob / Summerjob", "Jonk diploméiert", "Junior Assistent"],
    },
    bullets: {
      fr: [
        "Conduite de projets d'équipe académiques de la recherche initiale jusqu'à la présentation orale.",
        "Apprentissage rapide de nouveaux outils numériques et adaptation fluide aux consignes.",
        "Participation active à la vie associative ou sportive (organisation, accueil, logistique).",
        "Sens des responsabilités, ponctualité constante et envie sincère de contribuer dès le premier jour.",
        "Capacité à synthétiser des informations et à rédiger des documents clairs et structurés.",
      ],
      en: [
        "Collaborated on academic team projects from initial research through final presentation.",
        "Picked up new digital tools quickly and followed operational guidelines reliably.",
        "Contributed to student associations, sports clubs, or community events.",
        "Demonstrated punctuality, dependability, and eagerness to learn in fast-paced environments.",
      ],
      de: [
        "Erfolgreiche Umsetzung von Gruppenprojekten im Studium von der Recherche bis zur Präsentation.",
        "Schnelle Einarbeitung in neue Programme und zuverlässige Umsetzung von Aufgaben.",
        "Engagement im Verein, Ehrenamt oder bei der Organisation von Veranstaltungen.",
        "Hohe Zuverlässigkeit, Pünktlichkeit und starke Lernbereitschaft.",
      ],
      lb: [
        "Ëmsetzung vu Schoul- an Universitéitsprojeten an der Ekipp vun der Recherche bis bei d'Presentatioun.",
        "Séiert Léieren vun neien digitalen Tools a zouverlässeg Ëmsetzung vun Aufgaben.",
        "Engagement am Veräinsliewen, Sportclub oder Bénévolat.",
        "Pünktlechkeet, Motivatioun a staarke Wëlle fir sech direkt anzebréngen.",
      ],
    },
    skills: {
      fr: ["Microsoft Office / Google Docs", "Travail en équipe", "Ponctualité & sérieux", "Apprentissage rapide", "Organisation", "Communication claire", "Autonomie", "Sens du service"],
      en: ["Microsoft Office / Google Workspace", "Teamwork", "Punctuality & Reliability", "Fast Learner", "Organization", "Clear Communication", "Adaptability"],
      de: ["MS Office / Google Workspace", "Teamfähigkeit", "Zuverlässigkeit", "Schnelle Auffassungsgabe", "Organisation", "Kommunikation"],
      lb: ["MS Office / Google Workspace", "Teamgeescht", "Zouverlässegkeet", "Séiert Léieren", "Organisatioun", "Kommunikatioun"],
    },
    degrees: {
      fr: ["Diplôme de fin d'études secondaires / Baccalauréat", "Bachelor / Licence (en cours ou obtenu)", "BTS / BUT", "Master (en cours ou obtenu)"],
      en: ["High School Diploma", "Bachelor's Degree (ongoing or completed)", "Master's Degree", "Vocational Certificate"],
      de: ["Abitur / Fachabitur", "Bachelor-Studium", "Master-Studium", "Berufsausbildung"],
      lb: ["Diplôme de fin d'études secondaires", "Bachelor (am Gaang oder ofgeschloss)", "BTS", "Master"],
    },
  },
  {
    id: "trades",
    defaultTemplate: "professional",
    defaultAccent: "#b45309",
    matchKeywords: [
      "bâtiment", "électricité", "électricien", "mécanicien", "maintenance", "technicien",
      "chantier", "artisan", "plombier", "menuisier", "peintre", "technician", "mechanic",
      "electrician", "handwerk", "techniker", "elektriker",
    ],
    name: {
      fr: "Technique, Maintenance & Bâtiment",
      en: "Technical, Maintenance & Trades",
      de: "Technik, Wartung & Handwerk",
      lb: "Technik, Maintenance & Handwierk",
    },
    roles: {
      fr: ["Technicien de maintenance", "Électricien", "Mécanicien", "Ouvrier qualifié bâtiment", "Conducteur de travaux"],
      en: ["Maintenance Technician", "Electrician", "Mechanic", "Skilled Tradesperson", "Site Supervisor"],
      de: ["Wartungstechniker / Mechatroniker", "Elektriker", "Mechaniker", "Facharbeiter Handwerk", "Bauleiter"],
      lb: ["Maintenance-Techniker", "Elektriker", "Mecanicien", "Handwierker / Bau", "Chantiersleeder"],
    },
    bullets: {
      fr: [
        "Diagnostic de pannes, maintenance préventive et réparations fiables d'équipements techniques.",
        "Lecture précise de plans, schémas techniques et notices constructeur.",
        "Installation soignée conforme aux normes techniques et de sécurité en vigueur.",
        "Gestion ordonnée de l'outillage, des pièces détachées et de la propreté du chantier.",
        "Relation directe et transparente avec les clients lors des interventions sur site.",
      ],
      en: [
        "Diagnosed faults and performed preventive and corrective maintenance on technical systems.",
        "Interpreted blueprints, wiring diagrams, and manufacturer specifications accurately.",
        "Completed installations cleanly in full compliance with safety regulations.",
        "Maintained tools, spare parts inventory, and tidy work sites.",
      ],
      de: [
        "Fehlersuche sowie vorbeugende Wartung und fachgerechte Instandsetzung technischer Anlagen.",
        "Sicheres Lesen von technischen Zeichnungen, Schaltplänen und Montageanleitungen.",
        "Saubere Ausführung nach geltenden Sicherheits- und Qualitätsnormen.",
        "Kundenorientiertes Auftreten bei Vor-Ort-Einsätzen und saubere Arbeitsplatzübergabe.",
      ],
      lb: [
        "Diagnos vu Pannen, preventiv Maintenance a zouverlässeg Reparaturen.",
        "Kloert Liese vu Pläng, technesche Schemaen an Instruktiounen.",
        "Propper Installatioun no alle Sécherheets- a Qualitéitsnormen.",
        "Direkte a professionelle Kontakt mat de Clienten op der Plaz.",
      ],
    },
    skills: {
      fr: ["Maintenance préventive & curative", "Lecture de plans & schémas", "Diagnostic technique", "Sécurité chantier", "Outillage & installations", "Autonomie", "Relation client terrain"],
      en: ["Preventive Maintenance", "Blueprint Reading", "Troubleshooting", "Site Safety", "Installations", "Self-Reliance"],
      de: ["Wartung & Instandhaltung", "Schaltpläne & Zeichnungen", "Fehlersuche", "Arbeitssicherheit", "Montage", "Selbstständigkeit"],
      lb: ["Maintenance", "Pläng liesen", "Diagnos", "Sécherheet", "Installatioun", "Autonomie"],
    },
    degrees: {
      fr: ["CAP / DAP Technique / Électricité / Mécanique", "Bac Pro Maintenance / Électrotechnique", "BTS Maintenance des Systèmes", "Brevet de maîtrise"],
      en: ["Technical Trade Diploma", "Electrical / Mechanical Certificate", "Safety & OSHA Training"],
      de: ["Gesellenbrief / Ausbildung Handwerk", "Meisterbrief", "Staatlich geprüfter Techniker"],
      lb: ["DAP / CCP Technik", "DT Elektrotechnik / Mechanik", "Meeschterbréif"],
    },
  },
  {
    id: "management",
    defaultTemplate: "executive",
    defaultAccent: "#334155",
    matchKeywords: [
      "directeur", "direction", "manager", "management", "responsable", "chef de projet",
      "consultant", "stratégie", "opérations", "executive", "director", "lead", "head of",
      "leitung", "geschäftsführer", "projektleiter",
    ],
    name: {
      fr: "Management, Projet & Direction",
      en: "Management, Operations & Leadership",
      de: "Management, Projektleitung & Führung",
      lb: "Management, Projet & Direktioun",
    },
    roles: {
      fr: ["Chef de projet", "Responsable d'équipe", "Responsable opérationnel", "Consultant en organisation", "Directeur / Manager"],
      en: ["Project Manager", "Team Lead", "Operations Manager", "Management Consultant", "Director"],
      de: ["Projektleiter", "Teamleiter", "Operations Manager", "Unternehmensberater", "Abteilungsleiter / Direktor"],
      lb: ["Projetmanager", "Ekippenleeder", "Responsabel Operatiounen", "Consultant", "Direkter / Manager"],
    },
    bullets: {
      fr: [
        "Encadrement, accompagnement et montée en compétences d'équipes pluridisciplinaires.",
        "Pilotage de projets stratégiques de bout en bout : cadrage, budget, jalons et qualité.",
        "Optimisation des processus opérationnels et suivi régulier d'indicateurs de performance (KPI).",
        "Animation de comités de pilotage et alignement fluide des parties prenantes internes et externes.",
        "Gestion proactive des risques, arbitrages prioritaires et accompagnement du changement.",
      ],
      en: [
        "Led, mentored, and developed cross-functional teams toward shared quarterly goals.",
        "Delivered complex end-to-end projects on schedule, within budget, and to high quality standards.",
        "Streamlined operational workflows and monitored KPIs to drive measurable improvements.",
        "Aligned senior stakeholders, partners, and delivery teams through clear governance.",
      ],
      de: [
        "Führung, Förderung und Weiterentwicklung interdisziplinärer Teams.",
        "Ganzheitliche Steuerung strategischer Projekte hinsichtlich Zeit, Budget und Qualität.",
        "Optimierung betrieblicher Prozesse anhand klar definierter Kennzahlen (KPIs).",
        "Transparente Kommunikation und Abstimmung mit Geschäftsleitung, Kunden und Partnern.",
      ],
      lb: [
        "Leedung, Begleedung an Entwécklung vu multidisziplinären Ekippen.",
        "Steierung vu Projete vu Start bis Ofschloss (Budget, Zäitplang, Qualitéit).",
        "Optiméierung vun operationelle Prozesser mat kloeren KPIen.",
        "Kloer Kommunikatioun an Ofstëmmung mat Direktioun, Clienten a Partner.",
      ],
    },
    skills: {
      fr: ["Leadership & management", "Gestion de projet", "Pilotage budgétaire", "Amélioration continue", "Communication exécutive", "Négociation", "KPI & Reporting", "Conduite du changement"],
      en: ["Team Leadership", "Project Management", "Budget Ownership", "Process Improvement", "Executive Communication", "Stakeholder Alignment", "KPI Governance"],
      de: ["Mitarbeiterführung", "Projektmanagement", "Budgetverantwortung", "Prozessoptimierung", "Stakeholder-Management", "Strategische Planung"],
      lb: ["Leadership & Management", "Projetmanagement", "Budgetsteierung", "Prozessoptiméierung", "Kommunikatioun", "KPI & Reporting"],
    },
    degrees: {
      fr: ["Master Management / Stratégie / MBA", "École de commerce / Ingénieur", "Certification PMP / Prince2 / Scrum"],
      en: ["MBA / M.Sc. in Management", "B.A. in Business Administration", "PMP / Prince2 / Agile Certification"],
      de: ["Master Management / MBA", "Bachelor Betriebswirtschaft", "PMP / PRINCE2 Zertifizierung"],
      lb: ["Master Management / MBA", "Bachelor Gestion", "PMP / Prince2 Zertifikat"],
    },
  },
];

export const COMMON_INTEREST_CHIPS: Record<SupportedLocale, string[]> = {
  fr: ["Sport & course", "Voyages & cultures", "Bénévolat", "Informatique & tech", "Lecture", "Photographie", "Cuisine", "Musique", "Cinéma", "Nature & randonnée"],
  en: ["Running & fitness", "Travel & cultures", "Volunteering", "Technology", "Reading", "Photography", "Cooking", "Music", "Cinema", "Hiking & outdoors"],
  de: ["Sport & Laufen", "Reisen & Kulturen", "Ehrenamt", "Technologie", "Lesen", "Fotografie", "Kochen", "Musik", "Wandern & Natur"],
  lb: ["Sport & Laafen", "Reesen & Kulturen", "Bénévolat", "Technologie", "Liesen", "Fotografie", "Kachen", "Musek", "Wanderën"],
};

export function findMatchingSectorForRole(roleText: string): CareerSector | null {
  const norm = (roleText || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (!norm.trim()) return null;
  for (const sector of CAREER_SECTORS) {
    for (const kw of sector.matchKeywords) {
      const kNorm = kw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      if (norm.includes(kNorm)) return sector;
    }
  }
  return null;
}

export function composeSmartSummary(params: {
  locale: SupportedLocale;
  role: string;
  level: ExperienceLevel;
  degree?: string;
  skills: string[];
  languages: string[];
  tone?: SummaryTone;
}): string {
  const { locale, role, level, degree, skills, languages, tone = "balanced" } = params;
  const cleanRole = role.trim();
  const cleanDeg = (degree || "").trim();
  const topSkills = skills.slice(0, 3).join(", ");
  const multiLang = languages.length >= 3;

  if (locale === "en") {
    const opener =
      level === "senior"
        ? `Experienced ${cleanRole || "professional"} with a proven track record in delivering reliable results`
        : level === "mid"
          ? `${cleanRole || "Dedicated professional"} combining practical operational experience with strong execution`
          : level === "junior"
            ? `Motivated ${cleanRole || "junior professional"} with solid foundational skills`
            : cleanDeg
              ? `Motivated candidate trained in ${cleanDeg}, ready to contribute in a ${cleanRole || "first-job"} role`
              : `Motivated and dependable candidate seeking a ${cleanRole || "first-job"} opportunity`;
    const skillPart = topSkills ? ` Strengths include ${topSkills.toLowerCase()}.` : ".";
    const langPart = multiLang ? ` Comfortable working across multilingual environments (${languages.slice(0, 3).join(", ")}).` : "";
    const close =
      tone === "executive"
        ? " Focused on clarity, team alignment, and measurable impact."
        : tone === "dynamic"
          ? " Ready to bring energy, reliability, and fast learning to your team."
          : " Committed to quality work, teamwork, and continuous improvement.";
    return `${opener}${skillPart}${langPart}${close}`.replace(/\.\./g, ".");
  }

  if (locale === "de") {
    const opener =
      level === "senior"
        ? `Erfahrener ${cleanRole || "Spezialist"} mit nachweislicher Stärke in strukturierter Umsetzung`
        : level === "mid"
          ? `Engagierter ${cleanRole || "Mitarbeiter"} mit fundierter Praxiserfahrung und hoher Verlässlichkeit`
          : level === "junior"
            ? `Motivierter ${cleanRole || "Junior-Mitarbeiter"} mit soliden Fachkenntnissen`
            : cleanDeg
              ? `Motivierter Bewerber mit Hintergrund in ${cleanDeg} auf der Suche nach einer Position als ${cleanRole || "Berufseinsteiger"}`
              : `Zuverlässiger und lernbereiter Berufseinsteiger für eine Position als ${cleanRole || "Mitarbeiter"}`;
    const skillPart = topSkills ? ` Kernstärken: ${topSkills}.` : ".";
    const langPart = multiLang ? ` Sicher im mehrsprachigen Umfeld (${languages.slice(0, 3).join(", ")}).` : "";
    const close =
      tone === "executive"
        ? " Fokus auf klare Steuerung, Qualität und nachhaltige Ergebnisse."
        : " Bereit, mich engagiert und lösungsorientiert in Ihr Team einzubringen.";
    return `${opener}${skillPart}${langPart}${close}`.replace(/\.\./g, ".");
  }

  if (locale === "lb") {
    const opener =
      level === "senior"
        ? `Erfuerene ${cleanRole || "Spezialist"} mat staarker Struktur a Verlässegkeet`
        : level === "mid"
          ? `Engagéierte ${cleanRole || "Mataarbechter"} mat konkreter Praxiserfahrung`
          : level === "junior"
            ? `Motivéierte ${cleanRole || "Junior-Kandidat"} mat solider Basis`
            : cleanDeg
              ? `Motivéierte Kandidat mat enger Ausbildung am Beräich ${cleanDeg}, bereet fir eng Plaz als ${cleanRole || "Ufänger"}`
              : `Zouverlässegen a motivéierte Kandidat op der Sich no enger Plaz als ${cleanRole || "Mataarbechter"}`;
    const skillPart = topSkills ? ` Stäerkten: ${topSkills}.` : ".";
    const langPart = multiLang ? ` Mésproocheg gewinnt (${languages.slice(0, 3).join(", ")}).` : "";
    const close = " Bereet mech engagéiert a mat Professionalitéit an Ärer Ekipp anzebréngen.";
    return `${opener}${skillPart}${langPart}${close}`.replace(/\.\./g, ".");
  }

  // French default
  const opener =
    level === "senior"
      ? `${cleanRole || "Professionnel confirmé"} disposant d'une solide expérience terrain et d'un sens aigu des résultats`
      : level === "mid"
        ? `${cleanRole || "Professionnel rigoureux"} alliant maîtrise opérationnelle, fiabilité et sens du collectif`
        : level === "junior"
          ? `${cleanRole || "Profil junior"} motivé, structuré et déjà opérationnel sur les fondamentaux du métier`
          : cleanDeg
            ? `Candidat sérieux et impliqué, formé en ${cleanDeg}, souhaitant m'investir pleinement en tant que ${cleanRole || "collaborateur"}`
            : `Candidat motivé, fiable et polyvalent recherchant une opportunité en tant que ${cleanRole || "collaborateur"}`;
  const skillPart = topSkills ? `. Compétences clés : ${topSkills}.` : ".";
  const langPart = multiLang
    ? ` Habitué aux environnements multilingues (${languages.slice(0, 3).join(", ")}).`
    : "";
  const close =
    tone === "executive"
      ? " Orienté qualité d'exécution, coordination d'équipe et impact concret."
      : tone === "dynamic"
        ? " Prêt à m'intégrer rapidement et à contribuer avec énergie au quotidien de votre équipe."
        : " Attaché au travail bien fait, à l'écoute et à la satisfaction des équipes comme des clients.";
  return `${opener}${skillPart}${langPart}${close}`.replace(/\.\./g, ".");
}
