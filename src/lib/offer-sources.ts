import { normalizePlain } from "@/lib/eligibility";
import { detectSectorTag } from "@/lib/gemini";
import {
  AggregatedOffer,
  MasterProfile,
  OfferLevelTag,
  SectorTag,
} from "@/types";

const DATA_SIGNAL_KEYWORDS = [
  "python",
  "sql",
  "power bi",
  "tableau",
  "pandas",
  "etl",
  "data analyst",
  "data engineer",
  "data scientist",
  "machine learning",
  "bi",
  "analytics",
  "spark",
  "dbt",
  "looker",
  "git",
  "docker",
  "statistique",
  "biostat",
  "ia",
  "ai",
];

const HEALTH_SIGNAL_KEYWORDS = [
  "sante",
  "hopital",
  "chu",
  "clinique",
  "medical",
  "biomedical",
  "dispositif medical",
  "medtech",
  "fhir",
  "hl7",
  "dicom",
  "pmsi",
  "eds",
  "hds",
  "patient",
  "signal",
  "capteur",
];

const SENIOR_TITLE_PATTERNS = [
  "senior",
  "sr.",
  "sr ",
  "lead",
  "principal",
  "staff",
  "head of",
  "director",
  "directeur",
  "directrice",
  "manager",
  "vp ",
  "chief",
  "architect",
  "architecte",
  "confirme",
  "expert",
  "responsable",
  "tech lead",
  "team lead",
];

const SENIOR_EXP_REGEX =
  /\b([4-9]|1[0-9])\s*\+?\s*(ans|years|yrs)\b|\bminimum\s+[4-9]\s*(ans|years)\b|\bau\s+moins\s+[4-9]\s*ans\b/i;

const PACA_CITY_PATTERNS = [
  "toulon",
  "marseille",
  "aix-en-provence",
  "aix en provence",
  "aix",
  "les milles",
  "13100",
  "13290",
  "13090",
  "nice",
  "sophia antipolis",
  "sophia",
  "antibes",
  "cannes",
  "valbonne",
  "mougins",
  "hyeres",
  "la seyne",
  "aubagne",
  "marignane",
  "rousset",
  "la ciotat",
  "avignon",
  "paca",
  "provence",
  "var",
  "bouches-du-rhone",
  "alpes-maritimes",
];

export function classifyOfferLevel(
  title: string,
  description: string,
  contractType = ""
): { isSenior: boolean; levelTag: OfferLevelTag } {
  const normTitle = normalizePlain(title);
  const normDesc = normalizePlain(description);
  const normContract = normalizePlain(contractType);
  const combined = `${normTitle} ${normContract} ${normDesc}`;

  const isStage =
    /\b(stage|stagiaire|intern|internship|pfe|fin d'etudes|fin detudes)\b/.test(
      `${normTitle} ${normContract}`
    );
  const isAlternance =
    /\b(alternance|alternant|apprentissage|apprenti|apprentice|contrat pro)\b/.test(
      `${normTitle} ${normContract}`
    );

  const isSeniorTitle = SENIOR_TITLE_PATTERNS.some((pat) =>
    normTitle.includes(pat)
  );
  const isSeniorExp =
    !isStage && !isAlternance && SENIOR_EXP_REGEX.test(normDesc);

  const isSenior = isSeniorTitle || isSeniorExp;

  let levelTag: OfferLevelTag = "autre";
  if (isStage) levelTag = "stage";
  else if (isAlternance) levelTag = "alternance";
  else if (
    !isSenior &&
    /\b(junior|debutant|graduate|entry level|0-2 ans|1-2 ans|jeune diplome)\b/.test(
      combined
    )
  ) {
    levelTag = "junior";
  }

  return { isSenior, levelTag };
}

export function matchesDataDomain(
  title: string,
  description: string,
  query = ""
): boolean {
  const normTitle = normalizePlain(title);
  const normDesc = normalizePlain(description);
  const normQuery = normalizePlain(query);

  const coreTitlePatterns = [
    "data",
    "analyt",
    "bi ",
    " bi",
    "business intelligence",
    "machine learning",
    "ml ",
    "ai ",
    " ia",
    "intelligence artificielle",
    "biostat",
    "statisti",
    "python",
    "sql",
    "etl",
    "tableau",
    "power bi",
    "looker",
    "dbt",
    "sante",
    "medical",
    "biomedical",
  ];

  if (coreTitlePatterns.some((p) => normTitle.includes(p))) {
    return true;
  }

  const queryWords = normQuery
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !["stage", "alternance"].includes(w));
  if (queryWords.some((w) => normTitle.includes(w))) {
    return true;
  }

  const descHits = DATA_SIGNAL_KEYWORDS.filter((kw) =>
    normDesc.includes(kw)
  ).length;
  return descHits >= 2;
}

export function isPacaLocation(location: string, description = ""): boolean {
  const normLoc = normalizePlain(`${location} ${description.slice(0, 300)}`);
  if (/\b(83|13|06)\d{3}\b/.test(normLoc)) return true;
  return PACA_CITY_PATTERNS.some((city) => normLoc.includes(city));
}

export function matchesGeoScope(
  location: string,
  description: string,
  dept: string,
  geoScope: "paca_plus_remote" | "paca_strict" | "france_all"
): boolean {
  const normLoc = normalizePlain(location);
  const isPaca = isPacaLocation(location, description);

  const matchesSelectedDept = () => {
    if (dept === "83,13,06" || !dept) return true;
    if (dept === "aix") {
      return (
        normLoc.includes("aix") ||
        normLoc.includes("les milles") ||
        normLoc.includes("rousset") ||
        normLoc.includes("13100") ||
        normLoc.includes("13290") ||
        normLoc.includes("13090")
      );
    }
    if (dept === "83") {
      return (
        normLoc.includes("toulon") ||
        normLoc.includes("83") ||
        normLoc.includes("var") ||
        normLoc.includes("hyeres")
      );
    }
    if (dept === "13") {
      return (
        normLoc.includes("marseille") ||
        normLoc.includes("aix") ||
        normLoc.includes("les milles") ||
        normLoc.includes("13")
      );
    }
    if (dept === "06") {
      return (
        normLoc.includes("nice") ||
        normLoc.includes("sophia") ||
        normLoc.includes("06") ||
        normLoc.includes("antibes") ||
        normLoc.includes("mougins")
      );
    }
    return true;
  };

  if (geoScope === "paca_strict") {
    return isPaca && matchesSelectedDept();
  }

  if (geoScope === "paca_plus_remote") {
    if (isPaca && matchesSelectedDept()) return true;
    // Egalite stricte entre Data General et Data Sante : on accepte aussi Remote, France, et grands poles tech/data FR
    const isRemoteOrFranceTech =
      normLoc.includes("remote") ||
      normLoc.includes("teletravail") ||
      normLoc.includes("france") ||
      normLoc.includes("hybrid") ||
      normLoc.includes("paris") ||
      normLoc.includes("lyon") ||
      normLoc.includes("montpellier") ||
      normLoc.includes("bordeaux") ||
      normLoc.includes("toulouse") ||
      normLoc.includes("nantes");
    return isRemoteOrFranceTech;
  }

  return true;
}

export function scoreOfferQuick(
  offer: {
    title: string;
    company: string;
    description: string;
    contractType?: string;
    location?: string;
  },
  profile?: MasterProfile
): {
  sectorTag: SectorTag;
  levelTag: OfferLevelTag;
  preScore: number;
  matchedKeywords: string[];
} {
  const combined = normalizePlain(
    `${offer.title} ${offer.company} ${offer.description} ${offer.contractType || ""}`
  );
  const sectorTag = detectSectorTag(
    `${offer.title} ${offer.company} ${offer.description}`
  );
  const { isSenior, levelTag } = classifyOfferLevel(
    offer.title,
    offer.description,
    offer.contractType
  );

  const matchedData = DATA_SIGNAL_KEYWORDS.filter((kw) =>
    combined.includes(kw)
  );
  const matchedHealth = HEALTH_SIGNAL_KEYWORDS.filter((kw) =>
    combined.includes(kw)
  );

  const profileTokens = profile
    ? [...profile.skillsData, ...profile.skillsHealth]
        .flatMap((s) =>
          normalizePlain(s)
            .split(/[^a-z0-9]+/)
            .filter((t) => t.length >= 3)
        )
        .filter((v, i, a) => a.indexOf(v) === i)
    : [];

  const matchedProfile = profileTokens.filter((t) => combined.includes(t));

  let score = 44;
  score += Math.min(matchedData.length * 5, 22);
  score += Math.min(matchedProfile.length * 2, 10);
  if (sectorTag === "sante_medtech") score += 3;
  if (levelTag === "stage" || levelTag === "alternance") score += 12;
  else if (levelTag === "junior") score += 6;
  if (isPacaLocation(offer.location || "", offer.description)) score += 22;
  const normLoc = normalizePlain(offer.location || "");
  if (normLoc.includes("aix") || normLoc.includes("toulon")) score += 4;
  if (isSenior) score -= 35;

  const preScore = Math.min(99, Math.max(15, score));
  const matchedKeywords = Array.from(
    new Set([...matchedData, ...matchedHealth])
  ).slice(0, 6);

  return { sectorTag, levelTag, preScore, matchedKeywords };
}

export function deduplicateOffers(
  offers: AggregatedOffer[]
): AggregatedOffer[] {
  const seen = new Set<string>();
  const result: AggregatedOffer[] = [];

  for (const offer of offers) {
    const key = `${normalizePlain(offer.company).replace(/[^a-z0-9]/g, "")}::${normalizePlain(
      offer.title
    ).replace(/[^a-z0-9]/g, "")}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(offer);
  }
  return result;
}

export function buildJobBoardSearchLinks(
  query: string,
  cityLabel: string
): { name: string; url: string; note: string }[] {
  const q = query.trim() || "stage data";
  const loc = cityLabel.trim() || "Toulon";

  return [
    {
      name: "LinkedIn Jobs",
      url: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(
        q
      )}&location=${encodeURIComponent(loc + ", Provence-Alpes-Côte d'Azur, France")}&f_TPR=r604800`,
      note: "7 derniers jours",
    },
    {
      name: "Welcome to the Jungle",
      url: `https://www.welcometothejungle.com/fr/jobs?query=${encodeURIComponent(
        q
      )}&aroundQuery=${encodeURIComponent(loc)}`,
      note: "Startups & MedTech",
    },
    {
      name: "HelloWork",
      url: `https://www.hellowork.com/fr-fr/emploi/recherche.html?k=${encodeURIComponent(
        q
      )}&l=${encodeURIComponent(loc)}`,
      note: "PME & ETI PACA",
    },
    {
      name: "Indeed France",
      url: `https://fr.indeed.com/jobs?q=${encodeURIComponent(
        q
      )}&l=${encodeURIComponent(loc)}&fromage=7`,
      note: "7 derniers jours",
    },
    {
      name: "Find My Job / France Travail",
      url: `https://candidat.francetravail.fr/offres/recherche?motsCles=${encodeURIComponent(
        q
      )}&lieux=${encodeURIComponent("83137,13055,06088")}`,
      note: "Toulon / Marseille / Nice",
    },
  ];
}

export function buildBookmarkletCode(appOrigin: string): string {
  const cleanOrigin = (
    appOrigin || "https://stage-alternance.vercel.app"
  ).replace(/\/+$/, "");
  return `javascript:(function(){var t=document.title||'';var s=(window.getSelection?window.getSelection().toString():'').trim();var b=(s||document.body.innerText||'').replace(/\\s+/g,' ').slice(0,1200);var u='${cleanOrigin}/?capture_title='+encodeURIComponent(t)+'&capture_url='+encodeURIComponent(location.href)+'&capture_text='+encodeURIComponent(b);window.open(u,'_blank');})();`;
}
