import { NextRequest, NextResponse } from "next/server";
import { buildAtsResumePdf, sanitizePdfText } from "@/lib/pdf";
import { MasterProfile } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const profile = body?.profile as MasterProfile | undefined;

    if (!profile || !profile.fullName) {
      return NextResponse.json(
        { error: "Profil Maître manquant pour générer le CV PDF." },
        { status: 400 }
      );
    }

    const pdfBytes = await buildAtsResumePdf({
      profile,
      adaptedSummary: body?.adaptedSummary
        ? String(body.adaptedSummary)
        : undefined,
      adaptedBullets: Array.isArray(body?.adaptedBullets)
        ? body.adaptedBullets.map(String)
        : undefined,
      targetRole: body?.targetRole ? String(body.targetRole) : undefined,
      targetCompany: body?.targetCompany
        ? String(body.targetCompany)
        : undefined,
    });

    const slugCompany = sanitizePdfText(String(body?.targetCompany || "Base"))
      .replace(/[^a-zA-Z0-9]+/g, "_")
      .replace(/^_|_$/g, "");
    const fileName = `CV_Data_${slugCompany || "PACA"}.pdf`;

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Erreur lors de la génération du PDF",
      },
      { status: 500 }
    );
  }
}
