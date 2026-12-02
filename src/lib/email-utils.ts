import { ContactAuthority, ParsedKasprContact } from "@/types";

export function normalizeSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function normalizePlain(value: string): string {
  return (value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function cleanCompanyForSearch(company: string): string {
  let clean = (company || "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\s+\/\s+.*/g, " ")
    .replace(/\s+-\s+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (clean.toUpperCase().startsWith("CHITS")) {
    clean = "Hôpital Sainte-Musse";
  }
  return clean || company.trim();
}

export function generateEmailPatterns(
  firstName: string,
  lastName: string,
  domain: string
): string[] {
  const f = normalizeSlug(firstName);
  const l = normalizeSlug(lastName);
  const cleanDomain = domain
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0];

  if (!f || !l || !cleanDomain || !cleanDomain.includes(".")) return [];

  const candidates = [
    `${f}.${l}@${cleanDomain}`,
    `${f[0]}.${l}@${cleanDomain}`,
    `${f}${l}@${cleanDomain}`,
    `${f[0]}${l}@${cleanDomain}`,
    `${l}.${f}@${cleanDomain}`,
    `${f}@${cleanDomain}`,
  ];
  return Array.from(new Set(candidates));
}

export function buildGmailComposeUrl(params: {
  to?: string;
  subject: string;
  body: string;
}): string {
  const url = new URL("https://mail.google.com/mail/");
  url.searchParams.set("view", "cm");
  url.searchParams.set("fs", "1");
  if (params.to) url.searchParams.set("to", params.to);
  url.searchParams.set("su", params.subject);
  url.searchParams.set("body", params.body);
  return url.toString();
}

const XRAY_EXCLUSIONS =
  "-stagiaire -stage -intern -internship -alternant -alternante -alternance -apprenti -etudiant -student -doctorant -phd -interne";

export function buildLinkedinXrayUrl(
  company: string,
  mode: "data" | "sante" | "rh"
): string {
  const cleanCompany = cleanCompanyForSearch(company);
  const roleQueries: Record<typeof mode, string> = {
    data: '("Directeur des Systèmes d\'Information" OR "DSI" OR "Head of Data" OR "Directeur Data" OR "Responsable Data" OR "Data Manager" OR "Lead Data" OR "Chief Data Officer" OR "CTO" OR "Responsable Informatique" OR "Directeur Technique")',
    sante: '("Directeur des Systèmes d\'Information" OR "DSI" OR "Directeur de la Recherche" OR "Responsable R&D" OR "Responsable Recherche" OR "Chef de service" OR "Médecin DIM" OR "Responsable DIM" OR "Responsable Entrepôt de Données" OR "Directeur Innovation" OR "Responsable Informatique")',
    rh: '("DRH" OR "Directeur des Ressources Humaines" OR "Directrice des Ressources Humaines" OR "Responsable Recrutement" OR "Talent Acquisition Manager" OR "Head of Talent" OR "Campus Manager" OR "Responsable Relations Écoles" OR "Chargé de recrutement" OR "Chargée de recrutement")',
  };
  const q = `site:linkedin.com/in "${cleanCompany}" ${roleQueries[mode]} ${XRAY_EXCLUSIONS}`;
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}

export function buildLinkedinPeopleUrl(
  company: string,
  mode: "data" | "sante" | "rh"
): string {
  const cleanCompany = cleanCompanyForSearch(company);
  const kwByMode: Record<typeof mode, string> = {
    data: `${cleanCompany} (DSI OR "Head of Data" OR "Responsable Data" OR "Directeur Informatique" OR CTO)`,
    sante: `${cleanCompany} (DSI OR "Responsable R&D" OR "Directeur Recherche" OR "Médecin DIM" OR "Responsable Informatique")`,
    rh: `${cleanCompany} (DRH OR "Responsable Recrutement" OR "Campus Manager" OR "Relations Écoles")`,
  };
  return `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(
    kwByMode[mode]
  )}&origin=GLOBAL_SEARCH_HEADER`;
}

const DECIDER_PATTERNS = [
  "directeur",
  "directrice",
  "responsable",
  "head of",
  "dsi",
  "cto",
  "cdo",
  "cio",
  "ceo",
  "vp ",
  "chief",
  "manager",
  "lead",
  "chef de service",
  "chef de pole",
  "chef de projet",
  "drh",
  "talent acquisition",
  "recrutement",
  "campus",
  "relations ecoles",
  "fondateur",
  "founder",
  "medecin dim",
];

const NON_DECIDER_PATTERNS = [
  "stagiaire",
  "stage",
  "intern",
  "alternant",
  "alternante",
  "alternance",
  "apprenti",
  "etudiant",
  "student",
  "doctorant",
  "phd",
  "these",
  "interne",
  "bachelier",
  "eleve",
  "assistant recherche",
];

export function classifyContactAuthority(jobTitle: string): ContactAuthority {
  const norm = normalizePlain(jobTitle);
  if (!norm.trim()) return "operationnel";

  const hasDecider = DECIDER_PATTERNS.some((p) => {
    if (p.length <= 4) {
      return new RegExp(`(^|[^a-z0-9])${p.trim()}([^a-z0-9]|$)`).test(norm);
    }
    return norm.includes(p);
  });

  const hasNonDecider = NON_DECIDER_PATTERNS.some((p) =>
    new RegExp(`(^|[^a-z0-9])${p}([^a-z0-9]|$)`).test(norm)
  );

  if (hasNonDecider && !hasDecider) return "non_decideur";
  if (hasDecider) return "decideur";
  return "operationnel";
}

function splitCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseKasprCsv(csvText: string): ParsedKasprContact[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const firstLine = lines[0];
  const delimiter =
    (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0)
      ? ";"
      : ",";

  const headers = splitCsvLine(firstLine, delimiter).map((h) =>
    h.toLowerCase().replace(/[^a-z0-9]/g, "")
  );

  const findIdx = (candidates: string[]) =>
    headers.findIndex((h) => candidates.some((c) => h.includes(c)));

  const idxFirst = findIdx(["firstname", "prenom", "first"]);
  const idxLast = findIdx(["lastname", "nom", "last"]);
  const idxFull = findIdx(["fullname", "name"]);
  const idxTitle = findIdx(["jobtitle", "title", "poste", "role", "position"]);
  const idxCompany = findIdx(["company", "entreprise", "organization"]);
  const idxEmail = findIdx(["workemail", "professionalemail", "email", "mail"]);
  const idxLinkedin = findIdx(["linkedin"]);

  const contacts: ParsedKasprContact[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i], delimiter);
    const firstName = idxFirst >= 0 ? cols[idxFirst] || "" : "";
    const lastName = idxLast >= 0 ? cols[idxLast] || "" : "";
    const rawFull = idxFull >= 0 ? cols[idxFull] || "" : "";
    const fullName =
      [firstName, lastName].filter(Boolean).join(" ").trim() || rawFull;

    const email = idxEmail >= 0 ? cols[idxEmail] || "" : "";
    const jobTitle = idxTitle >= 0 ? cols[idxTitle] || "" : "";
    const company = idxCompany >= 0 ? cols[idxCompany] || "" : "";
    const linkedinUrl = idxLinkedin >= 0 ? cols[idxLinkedin] || "" : "";

    if (!fullName && !email && !company) continue;

    contacts.push({
      firstName: firstName || fullName.split(" ")[0] || "",
      lastName: lastName || fullName.split(" ").slice(1).join(" ") || "",
      fullName: fullName || "Contact Kaspr",
      jobTitle,
      company: company || "Entreprise à préciser",
      email,
      linkedinUrl,
      authority: classifyContactAuthority(jobTitle),
    });
  }

  return contacts;
}

export function parseKasprSmartPaste(rawText: string): ParsedKasprContact {
  const emailMatch = rawText.match(
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/
  );
  const linkedinMatch = rawText.match(
    /https?:\/\/(?:[a-z]+\.)?linkedin\.com\/in\/[^\s,;]+/i
  );

  const cleanedLines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(
      (l) =>
        l &&
        !l.includes("@") &&
        !l.toLowerCase().includes("linkedin.com") &&
        !/^\+?\d[\d\s.-]{7,}$/.test(l)
    );

  const fullName = cleanedLines[0] || "Contact LinkedIn";
  const parts = fullName.split(/\s+/);
  const jobTitle = cleanedLines[1] || "";
  const company = cleanedLines[2] || "";

  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" "),
    fullName,
    jobTitle,
    company,
    email: emailMatch ? emailMatch[0] : "",
    linkedinUrl: linkedinMatch ? linkedinMatch[0] : "",
    authority: classifyContactAuthority(jobTitle),
  };
}
