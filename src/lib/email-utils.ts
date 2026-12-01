import { ParsedKasprContact } from "@/types";

export function normalizeSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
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

export function buildLinkedinXrayUrl(
  company: string,
  mode: "data" | "sante" | "rh"
): string {
  const roleQueries: Record<typeof mode, string> = {
    data: '("Head of Data" OR "Lead Data" OR "Data Manager" OR "Data Scientist" OR "Data Engineer" OR "CTO")',
    sante: '("DIM" OR "DSI" OR "e-sante" OR "donnees de sante" OR "recherche clinique" OR "Data" OR "Biomedical")',
    rh: '("Campus Manager" OR "Talent Acquisition" OR "Stage" OR "Alternance" OR "Ressources Humaines" OR "RH")',
  };
  const q = `site:linkedin.com/in "${company}" ${roleQueries[mode]}`;
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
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
    });
  }

  return contacts;
}

export function parseKasprSmartPaste(rawText: string): ParsedKasprContact {
  const emailMatch = rawText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const linkedinMatch = rawText.match(/https?:\/\/(?:[a-z]+\.)?linkedin\.com\/in\/[^\s,;]+/i);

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
  };
}
