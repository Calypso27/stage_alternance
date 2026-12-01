import { PDFDocument, StandardFonts, rgb, PDFFont, PDFPage } from "pdf-lib";
import { MasterProfile } from "@/types";

/**
 * pdf-lib StandardFonts (Helvetica) n'accepte que l'encodage WinAnsi (Latin-1 + quelques symboles).
 * On normalise tout texte pour eviter toute erreur de generation sur Vercel.
 */
export function sanitizePdfText(input: string): string {
  if (!input) return "";
  return input
    .replace(/[\u2018\u2019\u201A\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201E\u2033]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u2192/g, "->")
    .replace(/[\u2022\u25CF\u25AA]/g, "-")
    .replace(/[\u00A0\u202F\u2009]/g, " ")
    .replace(/\u20AC/g, "EUR")
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, " ")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function wrapLines(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const clean = sanitizePdfText(text);
  if (!clean) return [];
  const paragraphs = clean.split(/\r?\n/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(" ").filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

export async function buildAtsResumePdf(params: {
  profile: MasterProfile;
  adaptedSummary?: string;
  adaptedBullets?: string[];
  targetRole?: string;
  targetCompany?: string;
}): Promise<Uint8Array> {
  const { profile, adaptedSummary, adaptedBullets, targetRole, targetCompany } =
    params;

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(
    sanitizePdfText(
      `CV - ${profile.fullName}${targetCompany ? ` - ${targetCompany}` : ""}`
    )
  );
  pdfDoc.setCreator("Copilote Stage Data PACA");

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const PAGE_W = 595.28;
  const PAGE_H = 841.89;
  const MARGIN_X = 44;
  const MARGIN_TOP = 44;
  const MARGIN_BOTTOM = 42;
  const CONTENT_W = PAGE_W - MARGIN_X * 2;

  const colorDark = rgb(0.09, 0.12, 0.18);
  const colorMuted = rgb(0.32, 0.37, 0.45);
  const colorAccent = rgb(0.04, 0.42, 0.48);
  const colorLine = rgb(0.82, 0.85, 0.89);

  let page: PDFPage = pdfDoc.addPage([PAGE_W, PAGE_H]);
  let y = PAGE_H - MARGIN_TOP;

  const ensureSpace = (neededHeight: number) => {
    if (y - neededHeight < MARGIN_BOTTOM) {
      page = pdfDoc.addPage([PAGE_W, PAGE_H]);
      y = PAGE_H - MARGIN_TOP;
    }
  };

  const drawTextLines = (
    text: string,
    opts: {
      font: PDFFont;
      size: number;
      color?: ReturnType<typeof rgb>;
      indent?: number;
      lineGap?: number;
    }
  ) => {
    const indent = opts.indent ?? 0;
    const lineGap = opts.lineGap ?? opts.size * 1.35;
    const lines = wrapLines(text, opts.font, opts.size, CONTENT_W - indent);
    for (const line of lines) {
      ensureSpace(lineGap + 2);
      if (line) {
        page.drawText(line, {
          x: MARGIN_X + indent,
          y,
          size: opts.size,
          font: opts.font,
          color: opts.color ?? colorDark,
        });
      }
      y -= lineGap;
    }
  };

  const drawSectionHeader = (title: string) => {
    ensureSpace(28);
    y -= 6;
    page.drawText(sanitizePdfText(title.toUpperCase()), {
      x: MARGIN_X,
      y,
      size: 10.5,
      font: fontBold,
      color: colorAccent,
    });
    y -= 5;
    page.drawLine({
      start: { x: MARGIN_X, y },
      end: { x: PAGE_W - MARGIN_X, y },
      thickness: 0.8,
      color: colorLine,
    });
    y -= 13;
  };

  // Header identite (mono-colonne 100% ATS-safe)
  drawTextLines(profile.fullName, {
    font: fontBold,
    size: 18,
    color: colorDark,
    lineGap: 22,
  });

  const headlineLine = targetRole
    ? `${targetRole} | ${profile.headline}`
    : profile.headline;
  drawTextLines(headlineLine, {
    font: fontBold,
    size: 10.5,
    color: colorAccent,
    lineGap: 14,
  });

  const contactParts = [
    profile.city,
    profile.email,
    profile.phone,
    profile.linkedinUrl,
    profile.githubUrl,
  ]
    .map((p) => sanitizePdfText(p))
    .filter(Boolean);
  drawTextLines(contactParts.join("  |  "), {
    font: fontRegular,
    size: 8.8,
    color: colorMuted,
    lineGap: 12,
  });

  drawTextLines(`Disponibilite : ${profile.targetAvailability}`, {
    font: fontBold,
    size: 9.2,
    color: colorDark,
    lineGap: 14,
  });

  // Profil / Resume
  drawSectionHeader("Profil & Objectif");
  drawTextLines(adaptedSummary || profile.summary, {
    font: fontRegular,
    size: 9.6,
    color: colorDark,
    lineGap: 13.5,
  });

  // Points cles adaptes a l'offre si presents
  if (adaptedBullets && adaptedBullets.length > 0) {
    drawSectionHeader(
      targetCompany
        ? `Atouts cibles pour ${targetCompany}`
        : "Points cles d'adequation"
    );
    for (const bullet of adaptedBullets) {
      drawTextLines(`- ${bullet}`, {
        font: fontRegular,
        size: 9.4,
        color: colorDark,
        indent: 6,
        lineGap: 13,
      });
    }
  }

  // Competences Data & Sante
  drawSectionHeader("Competences Techniques (Data & e-Sante)");
  if (profile.skillsData.length > 0) {
    drawTextLines(`Data & Ingenierie : ${profile.skillsData.join(", ")}`, {
      font: fontRegular,
      size: 9.4,
      color: colorDark,
      lineGap: 13,
    });
  }
  if (profile.skillsHealth.length > 0) {
    drawTextLines(
      `e-Sante & Dispositifs Medicaux : ${profile.skillsHealth.join(", ")}`,
      {
        font: fontRegular,
        size: 9.4,
        color: colorDark,
        lineGap: 13,
      }
    );
  }

  // Projets & Experiences
  if (profile.experiences.length > 0) {
    drawSectionHeader("Experiences & Projets Techniques");
    for (const exp of profile.experiences) {
      ensureSpace(34);
      drawTextLines(`${exp.title} - ${exp.organization} (${exp.period})`, {
        font: fontBold,
        size: 9.8,
        color: colorDark,
        lineGap: 13,
      });
      for (const b of exp.bullets) {
        drawTextLines(`- ${b}`, {
          font: fontRegular,
          size: 9.2,
          color: colorDark,
          indent: 8,
          lineGap: 12.5,
        });
      }
      y -= 4;
    }
  }

  // Formation
  if (profile.education.length > 0) {
    drawSectionHeader("Formation");
    for (const edu of profile.education) {
      ensureSpace(28);
      drawTextLines(`${edu.degree} - ${edu.school} (${edu.period})`, {
        font: fontBold,
        size: 9.8,
        color: colorDark,
        lineGap: 13,
      });
      if (edu.details) {
        drawTextLines(edu.details, {
          font: fontRegular,
          size: 9.1,
          color: colorMuted,
          indent: 8,
          lineGap: 12.5,
        });
      }
      y -= 3;
    }
  }

  return await pdfDoc.save();
}
