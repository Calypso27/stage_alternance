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
}

function stripHtml(html: string): string {
  return (html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&rsquo;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function detectDeptFromLocation(loc: string): string {
  const l = loc.toLowerCase();
  if (l.includes("toulon") || l.includes("83") || l.includes("var")) return "83";
  if (l.includes("marseille") || l.includes("aix") || l.includes("13"))
    return "13";
  if (
    l.includes("nice") ||
    l.includes("sophia") ||
    l.includes("antibes") ||
    l.includes("06")
  )
    return "06";
  return "FR";
}

function isFranceOrRemoteLocation(loc: string): boolean {
  const l = loc.toLowerCase();
  return (
    l.includes("france") ||
    l.includes("paris") ||
    l.includes("marseille") ||
    l.includes("aix") ||
    l.includes("toulon") ||
    l.includes("nice") ||
    l.includes("sophia") ||
    l.includes("lyon") ||
    l.includes("nantes") ||
    l.includes("bordeaux") ||
    l.includes("toulouse") ||
    l.includes("lille") ||
    l.includes("remote") ||
    l.includes("teletravail")
  );
}

const SMARTRECRUITERS_COMPANIES = [
  { slug: "Talan", label: "Talan" },
  { slug: "Devoteam", label: "Devoteam" },
  { slug: "Alten", label: "ALTEN" },
  { slug: "Eurofins", label: "Eurofins" },
  { slug: "BoschGroup", label: "Bosch France" },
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
];

async function fetchSmartRecruitersCompany(
  slug: string,
  label: string,
  query: string
): Promise<PublicAtsOffer[]> {
  const q = encodeURIComponent(query.split(" ").pop() || "data");
  const res = await fetch(
    `https://api.smartrecruiters.com/v1/companies/${slug}/postings?country=fr&q=${q}&limit=20`,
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

    return {
      id: `sr-${slug}-${String(item.id || idx)}`,
      source: "ats_public" as const,
      title: String(item.name || "Offre Data"),
      company: label,
      location,
      department: detectDeptFromLocation(location),
      contractType: String(typeOfEmployment?.label || ""),
      publishedAt: String(item.releasedDate || new Date().toISOString()),
      description: `${String(item.name || "")} - ${label} (${location})`,
      url: `https://jobs.smartrecruiters.com/${slug}/${String(item.id || "")}`,
    };
  });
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
        description: stripHtml(rawDesc).slice(0, 1200),
        url: String(j.jobUrl || `https://jobs.ashbyhq.com/${slug}`),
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
        description: stripHtml(rawDesc).slice(0, 1200),
        url: String(j.hostedUrl || ""),
      };
    });
}

async function fetchGreenhouseCompany(
  slug: string,
  label: string
): Promise<PublicAtsOffer[]> {
  const res = await fetch(
    `https://boards-api.greenhouse.io/v1/boards/${slug}/jobs`,
    { signal: AbortSignal.timeout(4500), cache: "no-store" }
  );
  if (!res.ok) return [];
  const data = await res.json();
  const jobs = Array.isArray(data?.jobs) ? data.jobs : [];

  return jobs
    .filter((j: Record<string, unknown>) => {
      const locObj = j.location as Record<string, unknown> | undefined;
      return isFranceOrRemoteLocation(String(locObj?.name || ""));
    })
    .map((j: Record<string, unknown>, idx: number) => {
      const locObj = j.location as Record<string, unknown> | undefined;
      const location = String(locObj?.name || "France");
      return {
        id: `gh-${slug}-${String(j.id || idx)}`,
        source: "ats_public" as const,
        title: String(j.title || "Offre Data"),
        company: label,
        location,
        department: detectDeptFromLocation(location),
        contractType: "",
        publishedAt: String(j.updated_at || new Date().toISOString()),
        description: `${String(j.title || "")} - ${label} (${location})`,
        url: String(j.absolute_url || ""),
      };
    });
}

export async function fetchPublicAtsOffers(
  query: string
): Promise<PublicAtsOffer[]> {
  const tasks: Promise<PublicAtsOffer[]>[] = [
    ...SMARTRECRUITERS_COMPANIES.map((c) =>
      fetchSmartRecruitersCompany(c.slug, c.label, query)
    ),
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
