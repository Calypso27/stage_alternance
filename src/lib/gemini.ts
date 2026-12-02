import {
  EmailTone,
  GeneratedKit,
  MasterProfile,
  OptimizationLevel,
  SectorTag,
} from "@/types";
import { detectOfferRestriction } from "@/lib/eligibility";
import { cleanCompanyForSearch } from "@/lib/email-utils";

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
  tone?: EmailTone;
  personalHook?: string;
}): GeneratedKit {
  const {
    profile,
    offerText,
    companyName,
    roleTitle,
    contactName,
    sectorHint,
    level,
    tone = "humain_engage",
    personalHook,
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

  const baseScore =
    64 +
    Math.min(matchingSkills.length * 6, 24) +
    (sectorTag === "sante_medtech" ? 8 : 3);
  const score = Math.min(96, Math.max(45, baseScore - missingSkills.length * 3));

  const firstName = contactName ? contactName.trim().split(/\s+/)[0] : "";
  const greeting = firstName ? `Bonjour ${firstName},` : "Bonjour,";
  const compLabel = companyName.trim()
    ? cleanCompanyForSearch(companyName)
    : "votre équipe";
  const roleLabel = roleTitle.trim() || "Stage Data";

  const hookLine = personalHook?.trim()
    ? personalHook.trim()
    : sectorTag === "sante_medtech"
      ? `Ce que vous construisez chez ${compLabel} touche exactement à la raison pour laquelle j'ai choisi ma voie : utiliser la donnée pour aider concrètement le secteur de la santé.`
      : `Votre travail autour de la donnée chez ${compLabel} correspond exactement au type d'équipe dans laquelle j'ai envie de grandir techniquement.`;

  const storyText =
    profile.personalStory?.trim() ||
    "Avant d'intégrer la spécialité e-Santé et Dispositifs Médicaux à l'ISEN Toulon, j'ai d'abord étudié et pratiqué la Data.";

  const anglePhrase =
    sectorTag === "sante_medtech"
      ? `Étudiante ingénieure à l'ISEN Toulon en spécialité e-Santé & Dispositifs Médicaux, après un premier parcours en Data, j'allie Python/SQL/BI et compréhension concrète des données de santé et capteurs biomédicaux.`
      : `Étudiante ingénieure à l'ISEN Toulon (spécialité e-Santé & Dispositifs Médicaux) avec un premier parcours en Data, je maîtrise Python, SQL, les pipelines analytiques et la visualisation de données complexes.`;

  const adaptedSummary =
    level === "fidele"
      ? profile.summary
      : `${anglePhrase} Disponible pour un stage de 4 mois de juin à septembre chez ${compLabel}, avec l'envie réelle de poursuivre en alternance à la rentrée.`;

  const adaptedBullets =
    sectorTag === "sante_medtech"
      ? [
          `Double parcours concret : socle Data (Python, SQL, BI) suivi de la spécialisation e-Santé & Dispositifs Médicaux à l'ISEN Toulon.`,
          `Pratique de pipelines de nettoyage, structuration et analyse de signaux/données biomédicales.`,
          `Engagement sur la durée : stage de 4 mois (juin-septembre) prolongeable en alternance dès la rentrée.`,
        ]
      : [
          `Parcours Data (Python, SQL, Pandas, tableaux de bord) renforcé par l'exigence d'ingénierie biomédicale à l'ISEN Toulon.`,
          `Capacité à nettoyer des données brutes hétérogènes, fiabiliser les indicateurs et les rendre lisibles.`,
          `Disponible 4 mois (juin-septembre) avec possibilité de continuer ensemble en alternance.`,
        ];

  let emailSubject = `Stage Data 4 mois (juin-sept) + alternance : pourquoi ${compLabel}`;
  let emailBody = "";

  if (tone === "coup_de_coeur") {
    emailSubject = `Pourquoi je veux vraiment faire mon stage Data chez ${compLabel}`;
    emailBody = `${greeting}

Je vous écris franchement, sans lettre copiée-collée : intégrer ${compLabel} pour mon stage d'été est une vraie priorité pour moi.

${hookLine}

Mon parcours résume bien ce qui m'anime : avant de me spécialiser en e-Santé et Dispositifs Médicaux à l'ISEN Toulon, j'ai d'abord fait de la Data. Ce que je cherche aujourd'hui, ce n'est pas juste "cocher une case de stage", mais rejoindre une équipe où je pourrai me donner à 100 % sur de vraies données et apprendre à vos côtés.

Je ne suis pas senior et je ne prétends pas tout connaître. Mais je travaille dur, je maîtrise déjà Python, SQL et l'analyse de données, et quand une mission me tient à coeur, je ne lâche rien. Je suis disponible 4 mois de juin à septembre — et si je vous prouve ma valeur cet été, mon vrai souhait est de continuer avec vous en alternance à la rentrée.

Si vous avez 10 minutes cette semaine pour un premier échange, je serai vraiment heureuse de vous en parler de vive voix.

Chaleureusement,
${profile.fullName}
${profile.school} · ${profile.phone}`;
  } else if (tone === "direct_tech") {
    emailSubject = `Étudiante Data / e-Santé ISEN Toulon - Dispo stage juin-sept (+ alternance) | ${compLabel}`;
    emailBody = `${greeting}

Je suis étudiante ingénieure à l'ISEN Toulon en spécialité e-Santé & Dispositifs Médicaux, après un parcours initial en Data.

${hookLine}

Concrètement, je sais construire des pipelines Python/SQL de nettoyage, structuration et visualisation de données, avec une vraie rigueur sur la qualité de la donnée (données capteurs / santé / BI). Je ne suis pas senior, mais je suis autonome sur ces bases et très rapide à monter en compétence sur votre stack.

Je cherche un stage de 4 mois de juin à septembre — avec la possibilité de poursuivre en alternance à la rentrée si le fit est bon.

Est-ce qu'on peut s'appeler 10 minutes cette semaine pour voir si je peux vous aider sur un sujet Data cet été ?

Bien à vous,
${profile.fullName}
${profile.phone}`;
  } else {
    // Ton par defaut : humain_engage
    emailSubject = `Stage Data (juin-sept + option alternance) - Une candidature sincère pour ${compLabel}`;
    emailBody = `${greeting}

Si je vous écris aujourd'hui, ce n'est pas pour envoyer un CV de plus dans le vide : votre structure fait vraiment partie des endroits où je rêve de faire mon stage cet été.

${hookLine}

En quelques mots, mon parcours a du sens pour vos sujets : j'ai d'abord étudié la Data, avant de me spécialiser en e-Santé et Dispositifs Médicaux à l'ISEN Toulon. ${storyText.includes("senior") ? "" : storyText}

Je suis lucide : je suis encore étudiante, pas senior, et j'ai encore beaucoup à apprendre. Mais j'arrive avec une vraie base technique (Python, SQL, analyse et visualisation de données) et surtout une énergie et une envie de m'investir qui ne se simulent pas. Si vous me faites confiance pour 4 mois (de juin à septembre), je veux que vous soyez fiers de m'avoir prise — avec l'envie sincère de poursuivre en alternance chez ${compLabel} à la rentrée.

Auriez-vous 10 minutes pour qu'on en discute simplement par téléphone ou en visio ?

Merci beaucoup pour votre lecture,
${profile.fullName}
${profile.school} · ${profile.phone}`;
  }

  const rawPitch = `${greeting} Étudiante en e-Santé à l'ISEN Toulon après un parcours Data, j'ai vraiment à coeur de rejoindre ${compLabel} en stage (juin-sept, option alternance). Pas senior, mais ultra investie et prête à apprendre vite à vos côtés. On échange 5 min ?`;
  const linkedinPitch = rawPitch.slice(0, 295);

  const followupJ5 = `${greeting} Je reviens brièvement vers vous suite à mon message pour ${compLabel}. Mon envie de faire ce stage Data (juin-septembre + alternance) dans votre équipe est toujours aussi forte. Si vous avez juste 5 minutes cette semaine pour un rapide appel, je suis preneuse. Merci ! ${profile.fullName}`;

  const followupJ12 = `${greeting} Petit message sans vouloir vous déranger : je reste très motivée pour rejoindre ${compLabel} cet été (stage Data 4 mois + alternance). Si ce n'est pas le bon moment ou pas le bon service, un simple mot m'aiderait beaucoup pour la suite. Belle journée, ${profile.fullName}`;

  return {
    score,
    sectorTag,
    rationale:
      sectorTag === "sante_medtech"
        ? `Cible Santé / Dispositifs Médicaux détectée : forte synergie avec votre parcours Data puis e-Santé ISEN Toulon (ton : ${tone}).`
        : `Cible Data générale détectée : mise en avant de votre parcours Data + e-Santé ISEN Toulon et de la continuité stage -> alternance (ton : ${tone}).`,
    matchingSkills,
    missingSkills,
    adaptedSummary,
    adaptedBullets,
    emailSubject,
    emailBody: emailBody.replace(/\n{3,}/g, "\n\n").trim(),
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
  tone?: EmailTone;
  personalHook?: string;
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

  const effectiveKey = (
    params.apiKey ||
    process.env.GEMINI_API_KEY ||
    ""
  ).trim();
  if (!effectiveKey) {
    return {
      kit: applyRestrictionPenalty(generateOfflineKit(params)),
      engine: "offline_fallback",
      warning:
        "Aucune clé Gemini configurée : kit généré par le moteur local humain. Ajoutez une clé Google AI Studio gratuite dans Réglages pour personnaliser encore plus avec l'IA.",
    };
  }

  const levelInstruction: Record<OptimizationLevel, string> = {
    fidele:
      "Niveau FIDELE : conserve le résumé proche de l'original avec de légers ajustements de vocabulaire. N'invente rien.",
    optimise:
      "Niveau OPTIMISE : réordonne et reformule les points forts pour aligner au maximum les mots-clés ATS réels de la candidate avec l'offre. Interdiction absolue d'inventer des compétences ou expériences.",
    maximal:
      "Niveau MAXIMAL : reformulation ATS poussée et percutante tout en restant strictement fidèle aux faits du Profil Maître (zéro invention).",
  };

  const toneInstruction: Record<EmailTone, string> = {
    humain_engage:
      "Ton HUMAIN & ENGAGE (vient du coeur) : écrit comme une vraie jeune femme humaine qui parle avec sincérité à un autre humain. On doit sentir son envie profonde de faire CE stage-là dans CETTE structure, son humilité ('je ne suis pas senior, j'ai encore à apprendre') et sa détermination à tout donner.",
    coup_de_coeur:
      "Ton COUP DE COEUR : encore plus personnel et émotionnel, montrant que cette entreprise/structure est vraiment son choix #1, avec une accroche forte et authentique dès la première phrase, sans tomber dans le suppliant ou le ridicule.",
    direct_tech:
      "Ton DIRECT & TECH : chaleureux et humain, mais plus court et orienté cas concrets / stack technique (Python, SQL, pipelines, capteurs/données santé), sans aucun blabla RH.",
  };

  const tone = params.tone || "humain_engage";

  const prompt = `Tu es la plume personnelle d'une étudiante ingénieure qui cherche le stage de ses rêves. Tu dois écrire EXACTEMENT comme une vraie personne humaine qui parle avec le coeur à un recruteur ou un manager, JAMAIS comme une IA ou une lettre de motivation scolaire.

PROFIL DE LA CANDIDATE (TOUJOURS ACCORDER AU FEMININ : étudiante, motivée, investie, ravie...) :
${JSON.stringify(params.profile, null, 2)}

HISTOIRE PERSONNELLE A FAIRE RESSORTIR NATURELLEMENT :
- Elle a d'abord fait de la Data, puis s'est spécialisée en e-Santé & Dispositifs Médicaux à l'ISEN Toulon.
- Ce qu'elle cherche : un stage de 4 mois (juin à septembre) en PACA, avec une réelle envie de poursuivre en alternance si l'équipe est satisfaite.
- Posture : lucide ("je ne suis pas senior"), mais ultra investie, travailleuse, curieuse et prête à se donner à 100 % sur des projets concrets.
${params.personalHook ? `- RAISON PERSONNELLE QUI L'ATTIRE CHEZ EUX : ${params.personalHook}` : ""}

CIBLE :
- Structure : ${params.companyName || "Non précisée"}
- Poste : ${params.roleTitle || "Stage Data (juin-septembre + option alternance)"}
- Interlocuteur : ${params.contactName || "Non précisé"} (${params.contactRole || "Manager / Recruteur"})
- Offre ou contexte : ${params.offerText || "Candidature spontanée en Data"}

CONSIGNES DE STYLE IMPERATIVES :
1. ${levelInstruction[params.level]}
2. ${toneInstruction[tone]}
3. LISTE NOIRE STRICTEMENT INTERDITE (n'utilise JAMAIS ces clichés de robot/IA) :
   - "Je me permets de vous contacter"
   - "Votre environnement m'intéresse particulièrement"
   - "Passionnée par"
   - "Riche de mon expérience"
   - "Dynamique et rigoureuse"
   - "Mettre mes compétences au service de"
   - "En espérant que ma candidature retiendra votre attention"
   - "N'hésitez pas à me contacter"
   - "Cordialement" froid en fin de mail (préfère "Chaleureusement,", "Merci beaucoup pour votre lecture,", "Bien à vous,").
4. Ne mentionne JAMAIS de nationalité ou de statut administratif dans le CV, l'email ou le pitch.
5. Si l'entreprise relève de la santé (centre de santé, hôpital, clinique, medtech, biotech), sectorTag = "sante_medtech". Sinon sectorTag = "data_general".
6. emailBody : 8 à 12 lignes fluides, respirées (paragraphes courts), donnant vraiment envie à un humain de l'appeler.
7. linkedinPitch : STRICTEMENT <= 295 caractères, humain et mémorable.

Réponds UNIQUEMENT en JSON valide :
{
  "score": <entier 0-100>,
  "sectorTag": "sante_medtech" | "data_general",
  "rationale": "<explication courte en français du score et de l'angle humain choisi>",
  "matchingSkills": ["..."],
  "missingSkills": ["..."],
  "adaptedSummary": "<résumé CV 3-4 lignes au féminin prêt à imprimer>",
  "adaptedBullets": ["<bullet 1>", "<bullet 2>", "<bullet 3>"],
  "emailSubject": "<objet mail humain et accrocheur, pas générique>",
  "emailBody": "<corps mail vivant, incarné, sincère>",
  "linkedinPitch": "<note LinkedIn <= 295 caracteres>",
  "followupJ5": "<relance humaine et chaleureuse J+5>",
  "followupJ12": "<relance humaine et élégante J+12>"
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
            temperature: 0.65,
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
