const RESTRICTED_NAF_CODES = ["25.40Z", "30.11Z", "30.40Z", "84.22Z"];

const RESTRICTED_ORG_PATTERNS = [
  "naval group",
  "dcns",
  "hia ",
  "hopital d'instruction des armees",
  "hopital instruction armees",
  "ministere des armees",
  "dga",
  "mbda",
  "dassault aviation",
  "cea ",
  "commissariat a l'energie atomique",
  "knds",
  "nexter",
  "arianegroup",
  "thales defence",
  "thales defense",
  "thales underwater",
  "thales dms",
  "airbus defence",
  "airbus helicopters",
  "safran electronics",
  "safran aircraft",
  "safran helicopter",
];

const RESTRICTED_OFFER_PATTERNS = [
  "secret defense",
  "confidentiel defense",
  "habilitation",
  "habilitable",
  "zrr",
  "zone a regime restrictif",
  "nationalite francaise",
  "ressortissant ue",
  "citoyennete francaise",
  "itar",
  "ministere des armees",
  "dga",
  "naval group",
];

export function normalizePlain(input: string): string {
  return (input || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function matchesPattern(normalizedText: string, pattern: string): boolean {
  const normPat = normalizePlain(pattern).trim();
  if (!normPat) return false;
  if (normPat.length <= 4 && !normPat.includes(" ")) {
    const escaped = normPat.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`).test(
      normalizedText
    );
  }
  return normalizedText.includes(normPat);
}

export function isCompanyRestricted(
  name: string,
  nafCode: string,
  extraKeywords: string[] = [],
  excludeRestrictedSectors = true
): boolean {
  const normName = normalizePlain(name);
  const normNaf = (nafCode || "").trim().toUpperCase();

  if (
    extraKeywords.some((kw) => kw.trim() && matchesPattern(normName, kw))
  ) {
    return true;
  }

  if (!excludeRestrictedSectors) return false;

  if (RESTRICTED_NAF_CODES.includes(normNaf)) {
    return true;
  }

  return RESTRICTED_ORG_PATTERNS.some((p) => matchesPattern(normName, p));
}

export function detectOfferRestriction(
  text: string,
  extraKeywords: string[] = [],
  excludeRestrictedSectors = true
): boolean {
  const normText = normalizePlain(text);

  if (
    extraKeywords.some((kw) => kw.trim() && matchesPattern(normText, kw))
  ) {
    return true;
  }

  if (!excludeRestrictedSectors) return false;

  return RESTRICTED_OFFER_PATTERNS.some((p) => matchesPattern(normText, p));
}
