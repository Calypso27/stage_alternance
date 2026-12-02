import { OfferCompanyInfo } from "@/types";

export interface PublicAtsOffer {
  id: string;
  source: "ats_public";
  title: string;
  company: string;
  location: string;
  department: string;
  contractType: string;
  publishedAt: string;
  description: string;
  url: string;
  companyInfo?: OfferCompanyInfo;
  srMeta?: { slug: string; postingId: string };
}

export const COMPANY_METADATA: Record<string, OfferCompanyInfo> = {
  Talan: {
    sector: "Conseil Data, IA & Transformation Digitale",
    size: "5 000+ collaborateurs",
    pacaPresence: "Agences actives à Aix-en-Provence, Marseille & Sophia Antipolis",
    website: "https://talan.com",
    about:
      "Cabinet de conseil spécialisé en Data Engineering, Data Analytics, Cloud et IA avec une forte implantation en région Sud (Aix-Marseille, Nice).",
  },
  Devoteam: {
    sector: "Conseil Tech, Cloud & Data (ESN)",
    size: "10 000+ collaborateurs",
    pacaPresence: "Bureaux à Aix-en-Provence, Marseille & Sophia Antipolis",
    website: "https://www.devoteam.com",
    about:
      "Acteur majeur du conseil IT et Data (BI, Snowflake, Databricks, Cloud AWS/Azure/GCP) recrutant régulièrement des stagiaires et alternants.",
  },
  ALTEN: {
    sector: "Ingénierie, Data Industrielle & Systèmes",
    size: "50 000+ collaborateurs",
    pacaPresence: "Pôle majeur à Aix-en-Provence (Les Milles), Toulon & Sophia",
    website: "https://www.alten.fr",
    about:
      "Leader du conseil en ingénierie et IT très présent autour d'Aix-en-Provence et Toulon (projets industrie, énergie, IT, télécoms).",
  },
  Eurofins: {
    sector: "Bio-analyse, Laboratoires & Data Santé",
    size: "60 000+ collaborateurs",
    pacaPresence: "Laboratoires & sites en PACA (Aix, Marseille, Nice) et France",
    website: "https://www.eurofins.fr",
    about:
      "Groupe international d'analyses biologiques, médicales et environnementales avec d'importants besoins en data qualité, LIMS et BI.",
  },
  "Bosch France": {
    sector: "Industrie, Capteurs, IoT & Data Analytics",
    size: "20 000+ en France",
    pacaPresence: "France entière (projets capteurs / industrie connectée)",
    website: "https://www.bosch.fr",
    about:
      "Équipementier technologique majeur travaillant sur les capteurs connectés, l'IoT industriel et l'analyse de données.",
  },
  "Doctolib (e-Santé)": {
    sector: "e-Santé & Plateforme Médicale SaaS",
    size: "2 800+ collaborateurs",
    pacaPresence: "Paris / Nantes / Télétravail hybride France",
    website: "https://www.doctolib.fr",
    about:
      "Leader européen de la e-santé : équipes Data Analyst, Data Engineering et IA dédiées aux parcours de soins et aux soignants.",
  },
  "Alan (Assurance & e-Santé)": {
    sector: "AssurTech & e-Santé Préventive",
    size: "600+ collaborateurs",
    pacaPresence: "Full-remote possible en France",
    website: "https://alan.com",
    about:
      "Entreprise de santé numérique connue pour sa culture full-remote en France et ses équipes Data/Produit très structurées.",
  },
  "Owkin (IA Santé & Biomédical)": {
    sector: "IA Biomédicale & Recherche Clinique",
    size: "300+ collaborateurs",
    pacaPresence: "Paris / Lyon / Collaborations CHU (Marseille, Nice)",
    website: "https://www.owkin.com",
    about:
      "Licorne française appliquant le Machine Learning et le Federated Learning aux données hospitalières et à l'imagerie médicale.",
  },
  "Lifen (e-Santé Hôpitaux)": {
    sector: "Interopérabilité Santé & Flux Hospitaliers (FHIR/HL7)",
    size: "180+ collaborateurs",
    pacaPresence: "Paris / Déploiement dans de nombreux hôpitaux français",
    website: "https://www.lifen.fr",
    about:
      "Plateforme d'e-santé connectant les hôpitaux, médecins et éditeurs via les standards d'interopérabilité médicale (FHIR, HL7, DMP).",
  },
  Qonto: {
    sector: "FinTech B2B & Data Analytics",
    size: "1 400+ collaborateurs",
    pacaPresence: "Paris / Télétravail hybride France",
    website: "https://qonto.com",
    about:
      "Licorne FinTech européenne très orientée Data-driven (Product Analytics, Risk Data, BI, dbt/Snowflake).",
  },
  Pennylane: {
    sector: "FinTech / SaaS Comptable & IA",
    size: "500+ collaborateurs",
    pacaPresence: "Paris / Remote France possible",
    website: "https://www.pennylane.com",
    about:
      "Plateforme financière et comptable SaaS exploitant l'IA et l'automatisation de flux de données pour les PME.",
  },
  "Back Market": {
    sector: "Marketplace Tech & Data Science",
    size: "700+ collaborateurs",
    pacaPresence: "Paris / Bordeaux / Hybride France",
    website: "https://www.backmarket.fr",
    about:
      "Place de marché du reconditionné avec de fortes équipes Data Analytics, Pricing et Data Engineering.",
  },
  Voodoo: {
    sector: "Mobile Tech, Consumer Apps & Analytics",
    size: "700+ collaborateurs",
    pacaPresence: "Paris / Remote partiel",
    website: "https://www.voodoo.io",
    about:
      "Éditeur tech mondial fortement piloté par la donnée utilisateur, l'A/B testing et la Data Science.",
  },
  "Ekimetrics (Data Science)": {
    sector: "Cabinet Pure-Player Data Science & IA",
    size: "400+ collaborateurs",
    pacaPresence: "Paris / Projets grands comptes France",
    website: "https://ekimetrics.com",
    about:
      "Cabinet de conseil spécialisé à 100 % en Data Science, modélisation économétrique et IA appliquée.",
  },
  Swile: {
    sector: "WorkTech / FinTech",
    size: "900+ collaborateurs",
    pacaPresence: "Montpellier / Paris / Hybride Sud de la France",
    website: "https://www.swile.co",
    about:
      "Scale-up française basée dans le Sud (Montpellier) et Paris, très active sur les métiers Data Analyst et BI.",
  },
  Pigment: {
    sector: "SaaS Business Planning & Analytics",
    size: "450+ collaborateurs",
    pacaPresence: "Paris / Hybride France",
    website: "https://www.pigment.com",
    about:
      "Licorne SaaS française spécialisée dans la modélisation financière et l'analytique d'entreprise.",
  },
  Malt: {
    sector: "Marketplace Freelance Tech & Data",
    size: "600+ collaborateurs",
    pacaPresence: "Paris / Lyon / Hybride France",
    website: "https://www.malt.fr",
    about:
      "Plateforme européenne de freelances avec des équipes Data Analyst, Search & Matching.",
  },
  Mirakl: {
    sector: "SaaS E-Commerce B2B & Data",
    size: "750+ collaborateurs",
    pacaPresence: "Paris / Bordeaux / France",
    website: "https://www.mirakl.com",
    about:
      "Éditeur SaaS leader des marketplaces avec un programme structuré d'alternances et de stages Data.",
  },
  Datadog: {
    sector: "Observabilité Cloud, Big Data & IA",
    size: "5 500+ collaborateurs",
    pacaPresence: "Centre R&D majeur à Paris / Hybride",
    website: "https://www.datadoghq.com",
    about:
      "Plateforme cloud de monitoring et d'analyse de données massives en temps réel.",
  },
  Dataiku: {
    sector: "Plateforme Data Science & IA d'Entreprise",
    size: "1 000+ collaborateurs",
    pacaPresence: "Centre R&D historique en France / Hybride",
    website: "https://www.dataiku.com",
    about:
      "Licorne franco-américaine éditrice de la plateforme Dataiku DSS utilisée par les équipes Data du monde entier.",
  },
  Algolia: {
    sector: "Moteur de Recherche IA & Analytics",
    size: "700+ collaborateurs",
    pacaPresence: "Paris / Remote France",
    website: "https://www.algolia.com",
    about:
      "Entreprise franco-américaine spécialisée dans la recherche IA temps réel et la donnée comportementale.",
  },
};

function stripHtml(html: string): string {
  return (html || "")
    .replace(/<\/(p|li|div|h[1-6]|br)\s*>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&rsquo;/gi, "'")
    .replace(/&eacute;/gi, "é")
    .replace(/&egrave;/gi, "è")
    .replace(/&ecirc;/gi, "ê")
    .replace(/&agrave;/gi, "à")
    .replace(/&ccedil;/gi, "ç")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function detectDeptFromLocation(loc: string): string {
  const l = loc.toLowerCase();
  if (l.includes("toulon") || l.includes("83") || l.includes("var")) return "83";
  if (
    l.includes("marseille") ||
    l.includes("aix") ||
    l.includes("les milles") ||
    l.includes("13")
  ) {
    return "13";
  }
  if (
    l.includes("nice") ||
    l.includes("sophia") ||
    l.includes("antibes") ||
    l.includes("06")
  ) {
    return "06";
  }
  return "FR";
}

function isFranceOrRemoteLocation(loc: string): boolean {
  const l = loc.toLowerCase();
  return (
    l.includes("france") ||
    l.includes("paris") ||
    l.includes("marseille") ||
    l.includes("aix") ||
    l.includes("les milles") ||
    l.includes("toulon") ||
    l.includes("nice") ||
    l.includes("sophia") ||
    l.includes("lyon") ||
    l.includes("nantes") ||
    l.includes("bordeaux") ||
    l.includes("toulouse") ||
    l.includes("montpellier") ||
    l.includes("lille") ||
    l.includes("remote") ||
    l.includes("teletravail")
  );
}

const SMARTRECRUITERS_COMPANIES = [
  { slug: "Talan", label: "Talan", pacaQueries: ["data", "Aix", "Marseille", "Nice"] },
  { slug: "Devoteam", label: "Devoteam", pacaQueries: ["data", "Aix", "Marseille"] },
  { slug: "Alten", label: "ALTEN", pacaQueries: ["data", "Aix", "Toulon", "Nice"] },
  { slug: "Eurofins", label: "Eurofins", pacaQueries: ["data"] },
  { slug: "BoschGroup", label: "Bosch France", pacaQueries: ["data"] },
];

const ASHBY_COMPANIES = [
  { slug: "doctolib", label: "Doctolib (e-Santé)" },
  { slug: "alan", label: "Alan (Assurance & e-Santé)" },
  { slug: "owkin", label: "Owkin (IA Santé & Biomédical)" },
  { slug: "lifen", label: "Lifen (e-Santé Hôpitaux)" },
  { slug: "qonto", label: "Qonto" },
  { slug: "pennylane", label: "Pennylane" },
  { slug: "backmarket", label: "Back Market" },
  { slug: "voodoo", label: "Voodoo" },
];

const LEVER_COMPANIES = [
  { slug: "ekimetrics", label: "Ekimetrics (Data Science)" },
  { slug: "swile", label: "Swile" },
  { slug: "pigment", label: "Pigment" },
  { slug: "malt", label: "Malt" },
];

const GREENHOUSE_COMPANIES = [
  { slug: "mirakl", label: "Mirakl" },
  { slug: "datadog", label: "Datadog" },
  { slug: "dataiku", label: "Dataiku" },
  { slug: "algolia", label: "Algolia" },
];

async function fetchSmartRecruitersQuery(
  slug: string,
  label: string,
  qParam: string
): Promise<PublicAtsOffer[]> {
  const res = await fetch(
    `https://api.smartrecruiters.com/v1/companies/${slug}/postings?country=fr&q=${encodeURIComponent(
      qParam
    )}&limit=15`,
    { signal: AbortSignal.timeout(4500), cache: "no-store" }
  );
  if (!res.ok) return [];
  const data = await res.json();
  const list = Array.isArray(data?.content) ? data.content : [];

  return list.map((item: Record<string, unknown>, idx: number) => {
    const locObj = item.location as Record<string, unknown> | undefined;
    const city = String(locObj?.city || "France");
    const country = String(locObj?.country || "fr").toUpperCase();
    const location = `${city}, ${country}`;
    const typeOfEmployment = item.typeOfEmployment as
      | Record<string, unknown>
      | undefined;
    const postingId = String(item.id || idx);
    const meta = COMPANY_METADATA[label];

    return {
      id: `sr-${slug}-${postingId}`,
      source: "ats_public" as const,
      title: String(item.name || "Offre Data"),
      company: label,
      location,
      department: detectDeptFromLocation(location),
      contractType: String(typeOfEmployment?.label || ""),
      publishedAt: String(item.releasedDate || new Date().toISOString()),
      description: `${String(item.name || "")} chez ${label} (${location}).`,
      url: `https://jobs.smartrecruiters.com/${slug}/${postingId}`,
      companyInfo: meta,
      srMeta: { slug, postingId },
    };
  });
}

export async function enrichSmartRecruitersOffer(
  offer: PublicAtsOffer
): Promise<PublicAtsOffer> {
  if (!offer.srMeta) return offer;
  try {
    const res = await fetch(
      `https://api.smartrecruiters.com/v1/companies/${offer.srMeta.slug}/postings/${offer.srMeta.postingId}`,
      { signal: AbortSignal.timeout(3500), cache: "no-store" }
    );
    if (!res.ok) return offer;
    const det = await res.json();
    const sections = det?.jobAd?.sections;
    if (!sections) return offer;

    const compAbout = stripHtml(String(sections.companyDescription?.text || ""));
    const jobDesc = stripHtml(String(sections.jobDescription?.text || ""));
    const qualifs = stripHtml(String(sections.qualifications?.text || ""));

    const parts: string[] = [];
    if (jobDesc) parts.push(`MISSIONS :\n${jobDesc.slice(0, 750)}`);
    if (qualifs) parts.push(`PROFIL RECHERCHÉ :\n${qualifs.slice(0, 500)}`);

    return {
      ...offer,
      description: parts.join("\n\n") || offer.description,
      companyInfo: offer.companyInfo
        ? {
            ...offer.companyInfo,
            about: compAbout
              ? compAbout.slice(0, 320)
              : offer.companyInfo.about,
          }
        : undefined,
    };
  } catch {
    return offer;
  }
}

async function fetchAshbyCompany(
  slug: string,
  label: string
): Promise<PublicAtsOffer[]> {
  const res = await fetch(
    `https://api.ashbyhq.com/posting-api/job-board/${slug}`,
    { signal: AbortSignal.timeout(4500), cache: "no-store" }
  );
  if (!res.ok) return [];
  const data = await res.json();
  const jobs = Array.isArray(data?.jobs) ? data.jobs : [];
  const meta = COMPANY_METADATA[label];

  return jobs
    .filter((j: Record<string, unknown>) =>
      isFranceOrRemoteLocation(String(j.location || ""))
    )
    .map((j: Record<string, unknown>, idx: number) => {
      const location = String(j.location || "France");
      const rawDesc = String(j.descriptionPlain || j.descriptionHtml || "");
      return {
        id: `ash-${slug}-${String(j.id || idx)}`,
        source: "ats_public" as const,
        title: String(j.title || "Offre Data"),
        company: label,
        location,
        department: detectDeptFromLocation(location),
        contractType: String(j.employmentType || ""),
        publishedAt: String(j.publishedAt || new Date().toISOString()),
        description: stripHtml(rawDesc).slice(0, 1400),
        url: String(j.jobUrl || `https://jobs.ashbyhq.com/${slug}`),
        companyInfo: meta,
      };
    });
}

async function fetchLeverCompany(
  slug: string,
  label: string
): Promise<PublicAtsOffer[]> {
  const res = await fetch(
    `https://api.lever.co/v0/postings/${slug}?mode=json`,
    { signal: AbortSignal.timeout(4500), cache: "no-store" }
  );
  if (!res.ok) return [];
  const jobs = await res.json();
  if (!Array.isArray(jobs)) return [];
  const meta = COMPANY_METADATA[label];

  return jobs
    .filter((j: Record<string, unknown>) => {
      const cats = j.categories as Record<string, unknown> | undefined;
      return isFranceOrRemoteLocation(String(cats?.location || ""));
    })
    .map((j: Record<string, unknown>, idx: number) => {
      const cats = j.categories as Record<string, unknown> | undefined;
      const location = String(cats?.location || "France");
      const rawDesc = String(j.descriptionPlain || j.description || "");
      return {
        id: `lev-${slug}-${String(j.id || idx)}`,
        source: "ats_public" as const,
        title: String(j.text || "Offre Data"),
        company: label,
        location,
        department: detectDeptFromLocation(location),
        contractType: String(cats?.commitment || ""),
        publishedAt: j.createdAt
          ? new Date(Number(j.createdAt)).toISOString()
          : new Date().toISOString(),
        description: stripHtml(rawDesc).slice(0, 1400),
        url: String(j.hostedUrl || ""),
        companyInfo: meta,
      };
    });
}

async function fetchGreenhouseCompany(
  slug: string,
  label: string
): Promise<PublicAtsOffer[]> {
  const res = await fetch(
    `https://boards-api.greenhouse.io/v1/boards/${slug}/jobs?content=true`,
    { signal: AbortSignal.timeout(4500), cache: "no-store" }
  );
  if (!res.ok) return [];
  const data = await res.json();
  const jobs = Array.isArray(data?.jobs) ? data.jobs : [];
  const meta = COMPANY_METADATA[label];

  return jobs
    .filter((j: Record<string, unknown>) => {
      const locObj = j.location as Record<string, unknown> | undefined;
      return isFranceOrRemoteLocation(String(locObj?.name || ""));
    })
    .map((j: Record<string, unknown>, idx: number) => {
      const locObj = j.location as Record<string, unknown> | undefined;
      const location = String(locObj?.name || "France");
      const content = stripHtml(String(j.content || ""));
      return {
        id: `gh-${slug}-${String(j.id || idx)}`,
        source: "ats_public" as const,
        title: String(j.title || "Offre Data"),
        company: label,
        location,
        department: detectDeptFromLocation(location),
        contractType: "",
        publishedAt: String(j.updated_at || new Date().toISOString()),
        description:
          content.slice(0, 1400) ||
          `${String(j.title || "")} - ${label} (${location})`,
        url: String(j.absolute_url || ""),
        companyInfo: meta,
      };
    });
}

export async function fetchPublicAtsOffers(
  query: string
): Promise<PublicAtsOffer[]> {
  const qWord = (query || "data").split(/\s+/).pop() || "data";

  const srTasks: Promise<PublicAtsOffer[]>[] = [];
  for (const c of SMARTRECRUITERS_COMPANIES) {
    const queries = Array.from(new Set([qWord, ...c.pacaQueries]));
    for (const q of queries) {
      srTasks.push(fetchSmartRecruitersQuery(c.slug, c.label, q));
    }
  }

  const tasks: Promise<PublicAtsOffer[]>[] = [
    ...srTasks,
    ...ASHBY_COMPANIES.map((c) => fetchAshbyCompany(c.slug, c.label)),
    ...LEVER_COMPANIES.map((c) => fetchLeverCompany(c.slug, c.label)),
    ...GREENHOUSE_COMPANIES.map((c) =>
      fetchGreenhouseCompany(c.slug, c.label)
    ),
  ];

  const settled = await Promise.allSettled(tasks);
  const all: PublicAtsOffer[] = [];
  for (const r of settled) {
    if (r.status === "fulfilled") {
      all.push(...r.value);
    }
  }
  return all;
}
