import { NextRequest, NextResponse } from "next/server";
import { generateApplicationKit } from "@/lib/gemini";
import { EmailTone, MasterProfile, OptimizationLevel, SectorTag } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const profile = body?.profile as MasterProfile | undefined;
    if (!profile || !profile.fullName) {
      return NextResponse.json(
        { error: "Profil Maître manquant dans la requête." },
        { status: 400 }
      );
    }

    const offerText = String(body?.offerText || "");
    const companyName = String(body?.companyName || "");
    const roleTitle = String(
      body?.roleTitle || "Stage Data (juin - septembre + option alternance)"
    );
    const contactName = body?.contactName ? String(body.contactName) : undefined;
    const contactRole = body?.contactRole ? String(body.contactRole) : undefined;
    const sectorHint =
      body?.sectorHint === "sante_medtech" || body?.sectorHint === "data_general"
        ? (body.sectorHint as SectorTag)
        : undefined;
    const level: OptimizationLevel =
      body?.level === "fidele" ||
      body?.level === "optimise" ||
      body?.level === "maximal"
        ? body.level
        : "optimise";
    const tone: EmailTone =
      body?.tone === "humain_engage" ||
      body?.tone === "coup_de_coeur" ||
      body?.tone === "direct_tech"
        ? body.tone
        : "humain_engage";
    const personalHook = body?.personalHook
      ? String(body.personalHook)
      : undefined;
    const apiKey = body?.apiKey ? String(body.apiKey) : undefined;
    const excludeRestricted =
      typeof body?.excludeRestricted === "boolean"
        ? body.excludeRestricted
        : true;
    const excludedKeywords = Array.isArray(body?.excludedKeywords)
      ? body.excludedKeywords.map(String)
      : [];

    const result = await generateApplicationKit({
      profile,
      offerText,
      companyName,
      roleTitle,
      contactName,
      contactRole,
      sectorHint,
      level,
      tone,
      personalHook,
      apiKey,
      excludeRestricted,
      excludedKeywords,
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Erreur serveur lors de la génération IA",
      },
      { status: 500 }
    );
  }
}
