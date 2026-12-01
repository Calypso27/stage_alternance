import { normalizePlain } from "@/lib/eligibility";
import { detectSectorTag } from "@/lib/gemini";
import { AggregatedOffer, MasterProfile, SectorTag } from "@/types";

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
  preScore: number;
  matchedKeywords: string[];
} {
  const combined = normalizePlain(
    `${offer.title} ${offer.company} ${offer.description} ${offer.contractType || ""}`
  );
  const sectorTag = detectSectorTag(`${offer.title} ${offer.company} ${offer.description}`);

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

  let score = 48;
  score += Math.min(matchedData.length * 6, 26);
  score += Math.min(matchedProfile.length * 2, 12);
  if (sectorTag === "sante_medtech") score += 10;
  if (combined.includes("stage")) score += 6;
  if (combined.includes("alternance")) score += 4;
  if (combined.includes("cdi") && !combined.includes("stage") && !combined.includes("alternance")) {
    score -= 12;
  }

  const preScore = Math.min(98, Math.max(25, score));
  const matchedKeywords = Array.from(
    new Set([...matchedData, ...matchedHealth])
  ).slice(0, 6);

  return { sectorTag, preScore, matchedKeywords };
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
  const cleanOrigin = (appOrigin || "https://stage-alternance.vercel.app").replace(
    /\/+$/,
    ""
  );
  return `javascript:(function(){var t=document.title||'';var s=(window.getSelection?window.getSelection().toString():'').trim();var b=(s||document.body.innerText||'').replace(/\\s+/g,' ').slice(0,1200);var u='${cleanOrigin}/?capture_title='+encodeURIComponent(t)+'&capture_url='+encodeURIComponent(location.href)+'&capture_text='+encodeURIComponent(b);window.open(u,'_blank');})();`;
}
