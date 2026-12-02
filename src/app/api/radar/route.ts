import { NextRequest, NextResponse } from "next/server";
import { NAF_GROUPS } from "@/data/defaults";
import { isCompanyRestricted } from "@/lib/eligibility";
import { detectSectorTag } from "@/lib/gemini";
import { RadarCompany } from "@/types";

interface ApiGouvCompany {
  siren?: string;
  nom_complet?: string;
  nom_raison_sociale?: string;
  activite_principale?: string;
  tranche_effectif_salarie?: string;
  siege?: {
    commune?: string;
    libelle_commune?: string;
    code_postal?: string;
    departement?: string;
  };
}

const EFFECTIF_LABELS: Record<string, string> = {
  "00": "0 salarié",
  "01": "1-2 salariés",
  "02": "3-5 salariés",
  "03": "6-9 salariés",
  "11": "10-19 salariés",
  "12": "20-49 salariés",
  "21": "50-99 salariés",
  "22": "100-199 salariés",
  "31": "200-249 salariés",
  "32": "250-499 salariés",
  "41": "500-999 salariés",
  "42": "1 000-1 999 salariés",
  "51": "2 000-4 999 salariés",
  "52": "5 000-9 999 salariés",
  "53": "10 000+ salariés",
};

function guessDomain(name: string): string {
  const cleaned = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\b(sas|sarl|sa|eurl|scop|association|centre|hopital|chu|ch)\b/g, "")
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 22);
  return cleaned ? `${cleaned}.fr` : "";
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  const dept = (searchParams.get("dept") || "83,13,06").trim();
  const sector = (searchParams.get("sector") || "all").trim();
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);
  const excludeRestricted =
    searchParams.get("excludeRestricted") !== "false";
  const excludedKeywords = (searchParams.get("excludedKeywords") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const apiUrl = new URL("https://recherche-entreprises.api.gouv.fr/search");

  const defaultQueryBySector: Record<string, string> = {
    sante_hopitaux: "hopital clinique sante medical",
    medtech_biotech: "medical sante biotech dispositif",
    data_tech: "data logiciel informatique conseil",
    all: q || "data",
  };

  apiUrl.searchParams.set("q", q || defaultQueryBySector[sector] || "data");
  if (dept === "aix") {
    apiUrl.searchParams.set("code_postal", "13100,13290,13090,13080");
  } else if (dept && dept !== "all") {
    apiUrl.searchParams.set("departement", dept);
  }
  if (
    sector === "sante_hopitaux" ||
    sector === "medtech_biotech" ||
    sector === "data_tech"
  ) {
    apiUrl.searchParams.set(
      "activite_principale",
      NAF_GROUPS[sector].codes.join(",")
    );
  }
  apiUrl.searchParams.set("per_page", "20");
  apiUrl.searchParams.set("page", String(page));

  try {
    const res = await fetch(apiUrl.toString(), {
      headers: { Accept: "application/json" },
      next: { revalidate: 300 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `API Entreprises HTTP ${res.status}`, results: [] },
        { status: 502 }
      );
    }

    const data = await res.json();
    const rawResults: ApiGouvCompany[] = Array.isArray(data?.results)
      ? data.results
      : [];

    const results: RadarCompany[] = rawResults
      .filter(
        (item) =>
          !isCompanyRestricted(
            item.nom_complet || item.nom_raison_sociale || "",
            item.activite_principale || "",
            excludedKeywords,
            excludeRestricted
          )
      )
      .map((item, idx) => {
      const name = item.nom_complet || item.nom_raison_sociale || "Entreprise";
      const naf = item.activite_principale || "";
      const city = item.siege?.libelle_commune || "PACA";
      const cp = item.siege?.code_postal || "";
      const dep = item.siege?.departement || cp.slice(0, 2) || "83";

      const isHealthNaf =
        naf.startsWith("86.") ||
        naf.startsWith("32.50") ||
        naf.startsWith("26.60") ||
        naf.startsWith("72.1");

      const sectorTag =
        isHealthNaf || detectSectorTag(name) === "sante_medtech"
          ? "sante_medtech"
          : "data_general";

      return {
        id: `gouv-${item.siren || idx}`,
        siren: item.siren || "",
        name,
        city,
        postalCode: cp,
        department: dep,
        nafCode: naf,
        nafLabel: naf ? `NAF ${naf}` : "Activité non précisée",
        headcountLabel:
          EFFECTIF_LABELS[item.tranche_effectif_salarie || ""] ||
          "Effectif non communiqué",
        sectorTag,
        suggestedDomain: guessDomain(name),
      };
    });

    return NextResponse.json({
      results,
      total: data?.total_results ?? results.length,
      page,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Erreur réseau lors de l'appel à l'API Entreprises",
        results: [],
      },
      { status: 500 }
    );
  }
}
