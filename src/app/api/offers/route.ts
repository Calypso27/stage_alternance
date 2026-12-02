import { NextRequest, NextResponse } from "next/server";
import {
  detectOfferRestriction,
  isCompanyRestricted,
} from "@/lib/eligibility";
import {
  classifyOfferLevel,
  deduplicateOffers,
  matchesDataDomain,
  matchesGeoScope,
  scoreOfferQuick,
} from "@/lib/offer-sources";
import {
  enrichSmartRecruitersOffer,
  fetchPublicAtsOffers,
  PublicAtsOffer,
} from "@/lib/public-ats";
import {
  AggregatedOffer,
  JobAggregatorKeys,
  MasterProfile,
  OfferCompanyInfo,
  SectorTag,
} from "@/types";

interface RawOfferCandidate {
  id: string;
  source: "ats_public" | "adzuna" | "france_travail" | "la_bonne_alternance";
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

function mapDeptToWhere(dept: string): string {
  if (dept === "83") return "Toulon";
  if (dept === "aix") return "Aix-en-Provence";
  if (dept === "13") return "Marseille";
  if (dept === "06") return "Nice";
  return "Provence-Alpes-Côte d'Azur";
}

function extractDeptFromText(loc: string, fallbackDept: string): string {
  const m = loc.match(/\b(83|13|06)\d{3}\b|\((83|13|06)\)/);
  if (m) return m[1] || m[2];
  const lower = loc.toLowerCase();
  if (lower.includes("toulon") || lower.includes("var") || lower.includes("hyeres"))
    return "83";
  if (lower.includes("marseille") || lower.includes("aix")) return "13";
  if (lower.includes("nice") || lower.includes("sophia") || lower.includes("antibes"))
    return "06";
  return fallbackDept.includes(",") ? "83" : fallbackDept;
}

async function fetchAdzunaOffers(params: {
  appId: string;
  appKey: string;
  query: string;
  dept: string;
  maxDaysOld: number;
}): Promise<RawOfferCandidate[]> {
  const url = new URL("https://api.adzuna.com/v1/api/jobs/fr/search/1");
  url.searchParams.set("app_id", params.appId);
  url.searchParams.set("app_key", params.appKey);
  url.searchParams.set("what", params.query);
  url.searchParams.set("where", mapDeptToWhere(params.dept));
  url.searchParams.set("results_per_page", "25");
  url.searchParams.set("max_days_old", String(params.maxDaysOld));
  url.searchParams.set("content-type", "application/json");

  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Adzuna HTTP ${res.status}`);
  }
  const data = await res.json();
  const list = Array.isArray(data?.results) ? data.results : [];

  return list.map((item: Record<string, unknown>, i: number) => {
    const title = String(item.title || "Offre Data").replace(/<[^>]+>/g, "");
    const companyObj = item.company as Record<string, unknown> | undefined;
    const locObj = item.location as Record<string, unknown> | undefined;
    const company = String(companyObj?.display_name || "Entreprise confidentielle");
    const location = String(locObj?.display_name || mapDeptToWhere(params.dept));
    const description = String(item.description || "").replace(/<[^>]+>/g, "");
    const contractType = String(item.contract_time || item.contract_type || "Stage / Alternance");

    return {
      id: `adz-${String(item.id || i)}`,
      source: "adzuna" as const,
      title,
      company,
      location,
      department: extractDeptFromText(location, params.dept),
      contractType,
      publishedAt: String(item.created || new Date().toISOString()),
      description,
      url: String(item.redirect_url || ""),
    };
  });
}

async function fetchFranceTravailOffers(params: {
  clientId: string;
  clientSecret: string;
  query: string;
  dept: string;
}): Promise<RawOfferCandidate[]> {
  const tokenRes = await fetch(
    "https://entreprise.francetravail.fr/connexion/oauth2/access_token?realm=/partenaire",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: params.clientId,
        client_secret: params.clientSecret,
        scope: "api_offresdemploiv2 o2dsoffre",
      }).toString(),
      cache: "no-store",
    }
  );

  if (!tokenRes.ok) {
    throw new Error(`France Travail Auth HTTP ${tokenRes.status}`);
  }
  const tokenData = await tokenRes.json();
  const accessToken = String(tokenData?.access_token || "");
  if (!accessToken) {
    throw new Error("France Travail access_token manquant");
  }

  const searchUrl = new URL(
    "https://api.francetravail.io/partenaire/offresdemploi/v2/offres/search"
  );
  searchUrl.searchParams.set("motsCles", params.query);
  searchUrl.searchParams.set(
    "departement",
    params.dept === "aix" ? "13" : params.dept || "83,13,06"
  );
  searchUrl.searchParams.set("range", "0-24");

  const res = await fetch(searchUrl.toString(), {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!res.ok && res.status !== 206) {
    throw new Error(`France Travail Search HTTP ${res.status}`);
  }

  const data = await res.json();
  const list = Array.isArray(data?.resultats) ? data.resultats : [];

  return list.map((item: Record<string, unknown>, i: number) => {
    const ent = item.entreprise as Record<string, unknown> | undefined;
    const lieu = item.lieuTravail as Record<string, unknown> | undefined;
    const orig = item.origineOffre as Record<string, unknown> | undefined;
    const location = String(lieu?.libelle || "PACA");

    return {
      id: `ft-${String(item.id || i)}`,
      source: "france_travail" as const,
      title: String(item.intitule || "Offre Data"),
      company: String(ent?.nom || "Entreprise via France Travail"),
      location,
      department: extractDeptFromText(location, params.dept),
      contractType: String(item.typeContratLibelle || item.typeContrat || ""),
      publishedAt: String(item.dateCreation || new Date().toISOString()),
      description: String(item.description || ""),
      url: String(orig?.urlOrigine || ""),
    };
  });
}

async function fetchLaBonneAlternanceOffers(params: {
  apiKey: string;
  dept: string;
}): Promise<RawOfferCandidate[]> {
  const coordsByDept: Record<string, { lat: string; lon: string }> = {
    "83": { lat: "43.1242", lon: "5.928" },
    aix: { lat: "43.5297", lon: "5.4474" },
    "13": { lat: "43.2965", lon: "5.3698" },
    "06": { lat: "43.7102", lon: "7.262" },
  };
  const firstDept = params.dept.split(",")[0] || "83";
  const coords = coordsByDept[firstDept] || coordsByDept["83"];

  const url = new URL("https://api.apprentissage.beta.gouv.fr/api/job/v1/search");
  url.searchParams.set("romes", "M1805,M1811,M1403");
  url.searchParams.set("latitude", coords.lat);
  url.searchParams.set("longitude", coords.lon);
  url.searchParams.set("radius", "100");
  url.searchParams.set("caller", "copilot-stage-data-paca");

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${params.apiKey}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`La Bonne Alternance HTTP ${res.status}`);
  }
  const data = await res.json();

  const rawBuckets = [
    ...(Array.isArray(data?.peJobs?.results) ? data.peJobs.results : []),
    ...(Array.isArray(data?.matchas?.results) ? data.matchas.results : []),
    ...(Array.isArray(data?.jobs) ? data.jobs : []),
  ];

  return rawBuckets.slice(0, 20).map((item: Record<string, unknown>, i: number) => {
    const companyObj = item.company as Record<string, unknown> | undefined;
    const placeObj = item.place as Record<string, unknown> | undefined;
    const jobObj = item.job as Record<string, unknown> | undefined;

    const title = String(item.title || jobObj?.title || "Offre Alternance Data");
    const company = String(companyObj?.name || item.companyName || "Entreprise PACA");
    const location = String(
      placeObj?.city || placeObj?.fullAddress || "PACA"
    );

    return {
      id: `lba-${String(item.id || i)}`,
      source: "la_bonne_alternance" as const,
      title,
      company,
      location,
      department: extractDeptFromText(location, params.dept),
      contractType: String(jobObj?.contractType || "Alternance"),
      publishedAt: String(jobObj?.creationDate || new Date().toISOString()),
      description: String(jobObj?.description || item.title || ""),
      url: String(item.url || "https://labonnealternance.apprentissage.beta.gouv.fr/"),
    };
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const query = String(body?.query || "stage data").trim();
    const dept = String(body?.dept || "83,13,06").trim();
    const maxDaysOld = Math.min(60, Math.max(1, Number(body?.maxDaysOld || 30)));
    const levelMode = (body?.levelMode || "no_senior") as
      | "no_senior"
      | "stage_alternance"
      | "all";
    const geoScope = (body?.geoScope || "paca_plus_remote") as
      | "paca_plus_remote"
      | "paca_strict"
      | "france_all";
    const sectorFilter = (body?.sectorFilter || "all") as
      | "all"
      | SectorTag;
    const profile = body?.profile as MasterProfile | undefined;
    const clientKeys = (body?.keys || {}) as Partial<JobAggregatorKeys>;
    const excludeRestricted =
      typeof body?.excludeRestricted === "boolean"
        ? body.excludeRestricted
        : true;
    const excludedKeywords = Array.isArray(body?.excludedKeywords)
      ? body.excludedKeywords.map(String)
      : [];

    const adzunaAppId = (
      clientKeys.adzunaAppId ||
      process.env.ADZUNA_APP_ID ||
      ""
    ).trim();
    const adzunaAppKey = (
      clientKeys.adzunaAppKey ||
      process.env.ADZUNA_APP_KEY ||
      ""
    ).trim();
    const ftClientId = (
      clientKeys.ftClientId ||
      process.env.FT_CLIENT_ID ||
      ""
    ).trim();
    const ftClientSecret = (
      clientKeys.ftClientSecret ||
      process.env.FT_CLIENT_SECRET ||
      ""
    ).trim();
    const lbaApiKey = (
      clientKeys.lbaApiKey ||
      process.env.LBA_API_KEY ||
      ""
    ).trim();

    const tasks: Promise<RawOfferCandidate[]>[] = [fetchPublicAtsOffers(query)];
    const configuredSources: string[] = [
      "ATS Direct Entreprises (Data & e-Santé)",
    ];
    const warnings: string[] = [];

    if (adzunaAppId && adzunaAppKey) {
      configuredSources.push("Adzuna France");
      tasks.push(
        fetchAdzunaOffers({
          appId: adzunaAppId,
          appKey: adzunaAppKey,
          query,
          dept,
          maxDaysOld,
        })
      );
    }

    if (ftClientId && ftClientSecret) {
      configuredSources.push("France Travail v2");
      tasks.push(
        fetchFranceTravailOffers({
          clientId: ftClientId,
          clientSecret: ftClientSecret,
          query,
          dept,
        })
      );
    }

    if (lbaApiKey) {
      configuredSources.push("La Bonne Alternance");
      tasks.push(fetchLaBonneAlternanceOffers({ apiKey: lbaApiKey, dept }));
    }

    const settled = await Promise.allSettled(tasks);
    const rawCombined: RawOfferCandidate[] = [];

    settled.forEach((res, index) => {
      if (res.status === "fulfilled") {
        rawCombined.push(...res.value);
      } else {
        warnings.push(
          `${configuredSources[index] || "Source"} : ${
            res.reason instanceof Error ? res.reason.message : "Erreur API"
          }`
        );
      }
    });

    // 1. Filtrage silencieux arriere-plan (structures a habilitation / ZRR / mots-cles exclus)
    // 2. Filtre domaine Data / Data Analyst / e-Sante Data
    // 3. Filtre Anti-Senior / Niveau
    // 4. Filtre geographique
    const filtered = rawCombined.filter((item) => {
      if (
        isCompanyRestricted(
          item.company,
          "",
          excludedKeywords,
          excludeRestricted
        )
      ) {
        return false;
      }
      if (
        detectOfferRestriction(
          `${item.title} ${item.company} ${item.description}`,
          excludedKeywords,
          excludeRestricted
        )
      ) {
        return false;
      }

      if (!matchesDataDomain(item.title, item.description, query)) {
        return false;
      }

      const { isSenior, levelTag } = classifyOfferLevel(
        item.title,
        item.description,
        item.contractType
      );
      if (levelMode === "no_senior" && isSenior) {
        return false;
      }
      if (
        levelMode === "stage_alternance" &&
        levelTag !== "stage" &&
        levelTag !== "alternance"
      ) {
        return false;
      }

      if (!matchesGeoScope(item.location, item.description, dept, geoScope)) {
        return false;
      }

      return true;
    });

    // Hydratation des details structures SmartRecruiters pour les top offres retenues (max 12)
    const srTargets = filtered.filter((i) => i.srMeta).slice(0, 12);
    const enrichedMap = new Map<string, PublicAtsOffer>();
    if (srTargets.length > 0) {
      const enrichedResults = await Promise.allSettled(
        srTargets.map((item) => enrichSmartRecruitersOffer(item as PublicAtsOffer))
      );
      for (const r of enrichedResults) {
        if (r.status === "fulfilled") {
          enrichedMap.set(r.value.id, r.value);
        }
      }
    }

    const scored: AggregatedOffer[] = filtered
      .map((rawItem) => {
        const enriched = enrichedMap.get(rawItem.id);
        const item = enriched || rawItem;
        const { sectorTag, levelTag, preScore, matchedKeywords } =
          scoreOfferQuick(item, profile);
        return {
          id: item.id,
          source: item.source,
          title: item.title,
          company: item.company,
          location: item.location,
          department: item.department,
          contractType: item.contractType,
          publishedAt: item.publishedAt,
          description: item.description,
          url: item.url,
          companyInfo: item.companyInfo,
          sectorTag,
          levelTag,
          preScore,
          matchedKeywords,
        };
      })
      .filter(
        (o) => sectorFilter === "all" || o.sectorTag === sectorFilter
      );

    const deduped = deduplicateOffers(scored).sort(
      (a, b) => b.preScore - a.preScore
    );

    // En mode "all", on interleave Data General et Sante pour equilibrer la pile de tri
    let offers: AggregatedOffer[] = deduped;
    if (sectorFilter === "all") {
      const dataOnly = deduped.filter((o) => o.sectorTag === "data_general");
      const healthOnly = deduped.filter((o) => o.sectorTag === "sante_medtech");
      const interleaved: AggregatedOffer[] = [];
      const maxLen = Math.max(dataOnly.length, healthOnly.length);
      for (let i = 0; i < maxLen; i++) {
        if (i < dataOnly.length) interleaved.push(dataOnly[i]);
        if (i < healthOnly.length) interleaved.push(healthOnly[i]);
      }
      offers = interleaved;
    }

    return NextResponse.json({
      offers,
      configuredSources,
      warnings,
      totalBeforeFilters: rawCombined.length,
    });
  } catch (error) {
    return NextResponse.json(
      {
        offers: [],
        configuredSources: [],
        warnings: [
          error instanceof Error ? error.message : "Erreur serveur /api/offers",
        ],
      },
      { status: 500 }
    );
  }
}
