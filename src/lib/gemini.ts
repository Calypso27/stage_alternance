import {
  GeneratedKit,
  MasterProfile,
  OptimizationLevel,
  SectorTag,
} from "@/types";
import { detectOfferRestriction } from "@/lib/eligibility";

const HEALTH_KEYWORDS = [
  "sante",
  "santé",
  "hopital",
  "hôpital",
  "chu",
  "chits",
  "clinique",
  "medical",
  "médical",
  "biomedical",
  "biomédical",
  "dispositif",
  "medtech",
  "biotech",
  "pharma",
  "patient",
  "hl7",
  "fhir",
  "dicom",
  "pmsi",
  "eds",
  "hds",
  "oncologie",
  "inserm",
];

export function detectSectorTag(text: string): SectorTag {
  const lower = text.toLowerCase();
  return HEALTH_KEYWORDS.some((kw) => lower.includes(kw))
    ? "sante_medtech"
    : "data_general";
}

export function generateOfflineKit(params: {
  profile: MasterProfile;
  offerText: string;
  companyName: string;
  roleTitle: string;
  contactName?: string;
  contactRole?: string;
  sectorHint?: SectorTag;
  level: OptimizationLevel;
}): GeneratedKit {
  const {
    profile,
    offerText,
    companyName,
    roleTitle,
    contactName,
    sectorHint,
    level,
  } = params;

  const combined = `${companyName} ${roleTitle} ${offerText}`.toLowerCase();
  const sectorTag = sectorHint || detectSectorTag(combined);

  const allProfileSkills = [...profile.skillsData, ...profile.skillsHealth];
  const commonDataTokens = [
    "python",
    "sql",
    "power bi",
    "tableau",
    "pandas",
    "etl",
    "machine learning",
    "scikit",
    "spark",
    "dbt",
    "docker",
    "git",
    "excel",
    "r ",
    "bi",
    "data",
    "fhir",
    "hl7",
    "rgpd",
    "signal",
    "capteur",
  ];

  const matchingSkills: string[] = [];
  for (const skill of allProfileSkills) {
    const baseTokens = skill
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 2);
    if (baseTokens.some((t) => combined.includes(t))) {
      matchingSkills.push(skill);
    }
  }
  if (matchingSkills.length === 0) {
    matchingSkills.push(
      profile.skillsData[0] || "Python / SQL",
      profile.skillsData[1] || "Data Analytics"
    );
  }

  const missingSkills = commonDataTokens
    .filter((t) => combined.includes(t))
    .filter(
      (t) =>
        !allProfileSkills.some((s) => s.toLowerCase().includes(t.trim()))
    )
    .slice(0, 4)
    .map((t) => t.trim().toUpperCase());

  const baseScore = 64 + Math.min(matchingSkills.length * 6, 24) + (sectorTag === "sante_medtech" ? 8 : 3);
  const score = Math.min(96, Math.max(45, baseScore - missingSkills.length * 3));

  const greeting = contactName ? `Bonjour ${contactName.split(" ")[0]},` : "Bonjour,";
  const compLabel = companyName || "votre structure";
  const roleLabel = roleTitle || "Stage Data (juin - septembre)";

  const anglePhrase =
    sectorTag === "sante_medtech"
      ? `Élève-ingénieur à l'ISEN Toulon en spécialité e-Santé & Dispositifs Médicaux, je combine rigueur Data (Python, SQL, BI, pipelines) et compréhension concrète des enjeux données de santé / capteurs biomédicaux.`
      : `Élève-ingénieur à l'ISEN Toulon (spécialité e-Santé & Dispositifs Médicaux), j'allie maîtrise Data (Python, SQL, BI, pipelines analytiques) et traitement rigoureux de données complexes ou capteurs.`;

  const adaptedSummary =
    level === "fidele"
      ? profile.summary
      : `${anglePhrase} Disponible pour un stage de 4 mois de juin à septembre chez ${compLabel}, avec possibilité de poursuivre en alternance à la rentrée.`;

  const adaptedBullets =
    sectorTag === "sante_medtech"
      ? [
          `Double compétence Ingénierie Data (Python, SQL, BI) et secteur Santé / Dispositifs Médicaux (ISEN Toulon).`,
          `Expérience sur des pipelines d'acquisition, nettoyage et visualisation de données complexes/biomédicales.`,
          `Format optimal : stage opérationnel de 4 mois (juin-septembre) prolongeable en alternance.`,
        ]
      : [
          `Solide socle technique Python, SQL, modélisation de données et tableaux de bord décisionnels.`,
          `Culture analytique exigeante issue du traitement de données capteurs et systèmes complexes à l'ISEN Toulon.`,
          `Disponible 4 mois de juin à septembre avec continuité possible en alternance dès la rentrée.`,
        ];

  const emailSubject = `Candidature ${roleLabel} (4 mois juin-sept + option alternance) - ${profile.fullName}`;

  const emailBody = `${greeting}

${anglePhrase}

Votre environnement chez ${compLabel} m'intéresse particulièrement pour mon stage de 4 mois (juin à septembre), avec la possibilité de prolonger notre collaboration en alternance dès la rentrée.

J'ai déjà travaillé sur des pipelines Python/SQL de nettoyage, structuration et visualisation de données (voir CV joint) et serais ravi d'échanger 10 minutes sur vos besoins Data du moment.

Bien cordialement,
${profile.fullName}
${profile.school}
${profile.phone}`;

  const rawPitch = `${greeting} Élève-ingénieur Data & e-Santé (ISEN Toulon), je cherche un stage de 4 mois (juin-sept) en PACA avec option alternance. Vos sujets Data chez ${compLabel} m'intéressent beaucoup : disponible pour un bref échange !`;
  const linkedinPitch = rawPitch.slice(0, 295);

  const followupJ5 = `${greeting} Je me permets de relancer brièvement ma candidature pour un stage Data (4 mois juin-septembre + option alternance) chez ${compLabel}. Je reste disponible cette semaine pour un échange rapide de 10 min. Bonne journée, ${profile.fullName}`;

  const followupJ12 = `${greeting} Dernière relance rapide concernant mon profil Data (ISEN Toulon, dispo juin-septembre puis alternance). Si ce n'est pas le bon interlocuteur côté Data chez ${compLabel}, pourriez-vous m'orienter ? Merci d'avance, ${profile.fullName}`;

  return {
    score,
    sectorTag,
    rationale:
      sectorTag === "sante_medtech"
        ? "Cible Santé / Dispositifs Médicaux détectée : forte synergie avec votre spécialité e-Santé ISEN Toulon (analyse générée en mode hors-ligne, activez Gemini pour une personnalisation encore plus fine)."
        : "Cible Data générale détectée : mise en avant de vos compétences Python/SQL/BI et de la continuité stage 4 mois -> alternance (mode hors-ligne).",
    matchingSkills,
    missingSkills,
    adaptedSummary,
    adaptedBullets,
    emailSubject,
    emailBody,
    linkedinPitch,
    followupJ5,
    followupJ12,
  };
}

export async function generateApplicationKit(params: {
  profile: MasterProfile;
  offerText: string;
  companyName: string;
  roleTitle: string;
  contactName?: string;
  contactRole?: string;
  sectorHint?: SectorTag;
  level: OptimizationLevel;
  apiKey?: string;
  excludeRestricted?: boolean;
  excludedKeywords?: string[];
}): Promise<{
  kit: GeneratedKit;
  engine: "gemini" | "offline_fallback";
  model?: string;
  warning?: string;
}> {
  const excludeRestricted = params.excludeRestricted ?? true;
  const excludedKeywords = params.excludedKeywords ?? [];
  const restrictedMatch = detectOfferRestriction(
    `${params.companyName} ${params.roleTitle} ${params.offerText}`,
    excludedKeywords,
    excludeRestricted
  );

  const applyRestrictionPenalty = (kit: GeneratedKit): GeneratedKit => {
    if (!restrictedMatch) return kit;
    return {
      ...kit,
      score: Math.min(kit.score, 25),
      rationale: `Critères d'accès restreints détectés dans l'annonce (habilitation / zone réglementée) : priorité basse recommandée. ${kit.rationale}`,
    };
  };

  const effectiveKey = (params.apiKey || process.env.GEMINI_API_KEY || "").trim();
  if (!effectiveKey) {
    return {
      kit: applyRestrictionPenalty(generateOfflineKit(params)),
      engine: "offline_fallback",
      warning:
        "Aucune clé Gemini configurée : kit généré par le moteur local déterministe. Ajoutez une clé Google AI Studio gratuite dans Réglages pour activer l'IA.",
    };
  }

  const levelInstruction: Record<OptimizationLevel, string> = {
    fidele:
      "Niveau FIDELE : conserve le résumé proche de l'original avec de légers ajustements de vocabulaire. N'invente rien.",
    optimise:
      "Niveau OPTIMISE : réordonne et reformule les points forts pour aligner au maximum les mots-clés ATS réels du candidat avec l'offre. Interdiction absolue d'inventer des compétences ou expériences.",
    maximal:
      "Niveau MAXIMAL : reformulation ATS poussée et percutante tout en restant strictement fidèle aux faits du Profil Maître (zéro invention).",
  };

  const prompt = `Tu es un Principal Career & Data Recruiter en France (PACA).
Analyse la candidature suivante et réponds UNIQUEMENT en JSON valide respectant exactement le schéma demandé.

PROFIL MAITRE DU CANDIDAT :
${JSON.stringify(params.profile, null, 2)}

ENTREPRISE CIBLE : ${params.companyName || "Non précisée"}
POSTE VISE : ${params.roleTitle || "Stage Data (4 mois juin-septembre + option alternance)"}
INTERLOCUTEUR : ${params.contactName || "Non précisé"} (${params.contactRole || "Décideur Data / RH"})
CONTENU DE L'OFFRE OU CONTEXTE :
${params.offerText || "Candidature spontanée en Data (stage 4 mois juin à septembre avec possibilité d'alternance)."}

CONSIGNES IMPERATIVES :
1. ${levelInstruction[params.level]}
2. Mettre en valeur l'atout du candidat : élève-ingénieur à l'ISEN Toulon en e-Santé & Dispositifs Médicaux, cherchant un stage de 4 mois (juin à septembre) avec possibilité de poursuite en alternance en région PACA.
3. Si l'entreprise relève de la santé (centre de santé, hôpital, clinique, medtech, biotech), sectorTag = "sante_medtech" et insiste sur la double compétence Data + e-Santé/DM. Sinon sectorTag = "data_general" et valorise Data/Python/SQL/BI + rigueur analytique sur données complexes/capteurs.
4. linkedinPitch doit faire STRICTEMENT moins de 295 caractères (note d'invitation LinkedIn).
5. emailBody doit être concis (5 à 8 lignes maximum), percutant, humain, sans jargon pompeux.
6. Ne mentionne jamais de nationalité ou de statut administratif dans le CV, l'email ou le pitch.

SCHEMA JSON ATTENDU :
{
  "score": <entier 0-100>,
  "sectorTag": "sante_medtech" | "data_general",
  "rationale": "<explication courte en français du score et de l'angle d'attaque>",
  "matchingSkills": ["..."],
  "missingSkills": ["..."],
  "adaptedSummary": "<résumé CV 3-4 lignes prêt à imprimer>",
  "adaptedBullets": ["<bullet 1>", "<bullet 2>", "<bullet 3>"],
  "emailSubject": "<objet mail>",
  "emailBody": "<corps mail 5-8 lignes>",
  "linkedinPitch": "<note LinkedIn <= 295 caracteres>",
  "followupJ5": "<relance courte J+5>",
  "followupJ12": "<relance courte J+12>"
}`;

  const modelsToTry = ["gemini-2.5-flash", "gemini-2.0-flash"];
  let lastError = "";

  for (const model of modelsToTry) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        effectiveKey
      )}`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.35,
            responseMimeType: "application/json",
          },
        }),
      });

      if (!res.ok) {
        lastError = `HTTP ${res.status} (${model})`;
        continue;
      }

      const data = await res.json();
      const rawText: string | undefined =
        data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        lastError = `Réponse vide (${model})`;
        continue;
      }

      const cleaned = rawText
        .replace(/^```json\s*/i, "")
        .replace(/```$/i, "")
        .trim();
      const parsed = JSON.parse(cleaned) as Partial<GeneratedKit>;

      const fallback = generateOfflineKit(params);
      const kit: GeneratedKit = {
        score:
          typeof parsed.score === "number"
            ? Math.min(100, Math.max(0, Math.round(parsed.score)))
            : fallback.score,
        sectorTag:
          parsed.sectorTag === "sante_medtech" ||
          parsed.sectorTag === "data_general"
            ? parsed.sectorTag
            : fallback.sectorTag,
        rationale: parsed.rationale || fallback.rationale,
        matchingSkills: Array.isArray(parsed.matchingSkills)
          ? parsed.matchingSkills
          : fallback.matchingSkills,
        missingSkills: Array.isArray(parsed.missingSkills)
          ? parsed.missingSkills
          : fallback.missingSkills,
        adaptedSummary: parsed.adaptedSummary || fallback.adaptedSummary,
        adaptedBullets: Array.isArray(parsed.adaptedBullets)
          ? parsed.adaptedBullets
          : fallback.adaptedBullets,
        emailSubject: parsed.emailSubject || fallback.emailSubject,
        emailBody: parsed.emailBody || fallback.emailBody,
        linkedinPitch: (parsed.linkedinPitch || fallback.linkedinPitch).slice(
          0,
          295
        ),
        followupJ5: parsed.followupJ5 || fallback.followupJ5,
        followupJ12: parsed.followupJ12 || fallback.followupJ12,
      };

      return { kit: applyRestrictionPenalty(kit), engine: "gemini", model };
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Erreur Gemini";
    }
  }

  return {
    kit: applyRestrictionPenalty(generateOfflineKit(params)),
    engine: "offline_fallback",
    warning: `Fallback local activé (${lastError || "quota/clé Gemini indisponible"}).`,
  };
}
