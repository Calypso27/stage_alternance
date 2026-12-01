import { promises as dns } from "node:dns";
import { NextRequest, NextResponse } from "next/server";

function detectMailProvider(exchanges: string[]): string {
  const joined = exchanges.join(" ").toLowerCase();
  if (joined.includes("google") || joined.includes("aspmx.l.google")) {
    return "Google Workspace";
  }
  if (joined.includes("outlook") || joined.includes("protection.outlook")) {
    return "Microsoft 365 / Exchange Online";
  }
  if (joined.includes("ovh")) return "OVHcloud Mail";
  if (joined.includes("ionos") || joined.includes("kundenserver")) {
    return "IONOS";
  }
  if (joined.includes("mimecast") || joined.includes("proofpoint") || joined.includes("barracuda")) {
    return "Passerelle Sécurité Entreprise (Proofpoint / Mimecast)";
  }
  return "Serveur Mail dédié / Institutionnel (Santé / Grand compte)";
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawDomain = String(body?.domain || "")
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .split("/")[0];

    if (!rawDomain || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(rawDomain)) {
      return NextResponse.json(
        {
          domain: rawDomain,
          valid: false,
          provider: "Domaine invalide",
          records: [],
          error: "Format de domaine invalide (ex: ch-toulon.fr)",
        },
        { status: 400 }
      );
    }

    const records = await dns.resolveMx(rawDomain);
    const sorted = [...records].sort((a, b) => a.priority - b.priority);

    return NextResponse.json({
      domain: rawDomain,
      valid: sorted.length > 0,
      provider:
        sorted.length > 0
          ? detectMailProvider(sorted.map((r) => r.exchange))
          : "Aucun enregistrement MX",
      records: sorted,
    });
  } catch (error) {
    return NextResponse.json({
      domain: "",
      valid: false,
      provider: "Aucun MX trouvé ou domaine inexistant",
      records: [],
      error: error instanceof Error ? error.message : "DNS MX lookup failed",
    });
  }
}
