"use client";

import React, { useEffect, useState } from "react";
import {
  Sparkles,
  FileDown,
  Mail,
  Copy,
  Check,
  BookmarkPlus,
  HeartPulse,
  Database,
  Heart,
} from "lucide-react";
import { buildGmailComposeUrl } from "@/lib/email-utils";
import {
  EmailTone,
  FilterPreferences,
  GeneratedKit,
  MasterProfile,
  OptimizationLevel,
  SectorTag,
  TargetLead,
} from "@/types";

interface AnalyzerTabProps {
  profile: MasterProfile;
  geminiApiKey: string;
  filterPrefs: FilterPreferences;
  draftTarget: {
    companyName: string;
    city: string;
    department: string;
    roleTitle: string;
    contactName: string;
    contactRole: string;
    contactEmail: string;
    contactLinkedin: string;
    sectorHint?: SectorTag;
    offerText: string;
    offerUrl: string;
  } | null;
  onSaveLead: (lead: Omit<TargetLead, "id" | "createdAt" | "updatedAt">) => void;
}

export default function AnalyzerTab({
  profile,
  geminiApiKey,
  filterPrefs,
  draftTarget,
  onSaveLead,
}: AnalyzerTabProps) {
  const [companyName, setCompanyName] = useState("");
  const [city, setCity] = useState("Toulon");
  const [department, setDepartment] = useState("83");
  const [roleTitle, setRoleTitle] = useState(
    "Stage Data 4 mois (juin-septembre) + option alternance"
  );
  const [contactName, setContactName] = useState("");
  const [contactRole, setContactRole] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactLinkedin, setContactLinkedin] = useState("");
  const [offerUrl, setOfferUrl] = useState("");
  const [offerText, setOfferText] = useState("");
  const [personalHook, setPersonalHook] = useState("");
  const [sectorHint, setSectorHint] = useState<"" | SectorTag>("");
  const [level, setLevel] = useState<OptimizationLevel>("optimise");
  const [tone, setTone] = useState<EmailTone>("humain_engage");

  const [kit, setKit] = useState<GeneratedKit | null>(null);
  const [engineInfo, setEngineInfo] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string>("");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!draftTarget) return;
    setCompanyName(draftTarget.companyName);
    setCity(draftTarget.city || "Toulon");
    setDepartment(draftTarget.department || "83");
    setRoleTitle(
      draftTarget.roleTitle ||
        "Stage Data 4 mois (juin-septembre) + option alternance"
    );
    setContactName(draftTarget.contactName || "");
    setContactRole(draftTarget.contactRole || "");
    setContactEmail(draftTarget.contactEmail || "");
    setContactLinkedin(draftTarget.contactLinkedin || "");
    setSectorHint(draftTarget.sectorHint || "");
    setOfferText(draftTarget.offerText || "");
    setOfferUrl(draftTarget.offerUrl || "");
    setPersonalHook("");
    setKit(null);
    setSavedNotice(false);
  }, [draftTarget]);

  const handleGenerate = async () => {
    setLoading(true);
    setSavedNotice(false);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile,
          companyName,
          roleTitle,
          contactName,
          contactRole,
          offerText,
          sectorHint: sectorHint || undefined,
          level,
          tone,
          personalHook: personalHook || undefined,
          apiKey: geminiApiKey || undefined,
          excludeRestricted: filterPrefs.excludeRestrictedSectors,
          excludedKeywords: filterPrefs.excludedKeywords,
        }),
      });
      const data = await res.json();
      if (res.ok && data.kit) {
        setKit(data.kit);
        setEngineInfo(
          data.engine === "gemini"
            ? `Généré par Google Gemini (${data.model})`
            : data.warning || "Généré par le moteur local humain"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    setPdfLoading(true);
    try {
      const res = await fetch("/api/cv-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile,
          adaptedSummary: kit?.adaptedSummary,
          adaptedBullets: kit?.adaptedBullets,
          targetRole: roleTitle,
          targetCompany: companyName,
        }),
      });
      if (!res.ok) return;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `CV_Data_${(companyName || "PACA").replace(/[^a-zA-Z0-9]+/g, "_")}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setPdfLoading(false);
    }
  };

  const handleCopy = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 1800);
  };

  const handleSaveToCrm = () => {
    onSaveLead({
      companyName: companyName || "Entreprise cible",
      city,
      department,
      sectorTag: kit?.sectorTag || sectorHint || "data_general",
      status: kit ? "brouillon_pret" : "a_cibler",
      roleTitle,
      offerUrl,
      offerText,
      contactName,
      contactRole,
      contactEmail,
      contactLinkedin,
      source: "quick_paste",
      kit: kit || undefined,
    });
    setSavedNotice(true);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Colonne gauche : Saisie offre / contact */}
      <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-5">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Préparer une candidature qui touche un humain
          </h2>
          <p className="text-xs text-slate-400">
            Fini les mails robots : raconte ton vrai parcours (Data -&gt;
            e-Santé ISEN Toulon) et pourquoi tu veux vraiment rejoindre cette
            structure.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Entreprise / Centre de Santé
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="ex: CHITS Toulon, Volta Medical..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Ville & Département
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Toulon"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
              />
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-sm text-white"
              >
                <option value="83">83</option>
                <option value="13">13</option>
                <option value="06">06</option>
              </select>
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs text-slate-400">
            Intitulé du poste / Stage visé
          </label>
          <input
            type="text"
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Prénom / Nom du recruteur (Kaspr / LinkedIn)
            </label>
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Prénom Nom"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Email destinataire
            </label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="prenom.nom@entreprise.fr"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Ton du message
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as EmailTone)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
            >
              <option value="humain_engage">
                Humain & Engagé (coeur)
              </option>
              <option value="coup_de_coeur">
                Coup de coeur (#1)
              </option>
              <option value="direct_tech">Direct & Tech</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Angle sectoriel
            </label>
            <select
              value={sectorHint}
              onChange={(e) => setSectorHint(e.target.value as "" | SectorTag)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
            >
              <option value="">Auto</option>
              <option value="sante_medtech">Santé / DM</option>
              <option value="data_general">Data Général</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Niveau CV
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as OptimizationLevel)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
            >
              <option value="fidele">Fidèle</option>
              <option value="optimise">Optimisé ATS</option>
              <option value="maximal">Maximal</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 flex items-center gap-1 text-xs text-emerald-300">
            <Heart className="h-3.5 w-3.5" />
            Pourquoi cette structure te donne vraiment envie ? (1 phrase vraie)
          </label>
          <input
            type="text"
            value={personalHook}
            onChange={(e) => setPersonalHook(e.target.value)}
            placeholder="ex: Votre outil d'IA en cardiologie m'a bluffée / Je veux aider les équipes du CHU sur la donnée patient..."
            className="w-full rounded-lg border border-emerald-900/60 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-slate-400">
            Texte de l&apos;offre ou contexte (laisser vide pour candidature
            spontanée)
          </label>
          <textarea
            rows={5}
            value={offerText}
            onChange={(e) => setOfferText(e.target.value)}
            placeholder="Collez ici la description du stage LinkedIn / WTTJ / hôpital..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-500 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {loading ? "Rédaction en cours..." : "Générer le Dossier Humain"}
          </button>
          <button
            type="button"
            onClick={handleSaveToCrm}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-sm text-slate-200 hover:border-emerald-500"
          >
            <BookmarkPlus className="h-4 w-4 text-emerald-400" />
            Sauver CRM
          </button>
        </div>

        {savedNotice && (
          <p className="text-xs text-emerald-400">
            Candidature enregistrée dans le CRM Kanban avec tes textes modifiés.
          </p>
        )}
      </div>

      {/* Colonne droite : Kit genere + Edition directe + Actions 1 clic */}
      <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-7">
        {!kit ? (
          <div className="flex h-full min-h-[380px] flex-col items-center justify-center text-center text-slate-400">
            <Heart className="mb-3 h-8 w-8 text-emerald-500/70" />
            <p className="text-sm font-medium text-slate-200">
              Prêt à rédiger une candidature qui te ressemble vraiment
            </p>
            <p className="mt-1 max-w-md text-xs">
              Ajoute si tu veux 1 phrase sincère sur pourquoi cette structure
              t&apos;attire, puis clique sur &quot;Générer le Dossier
              Humain&quot;. Tu pourras retoucher chaque mot directement avant
              d&apos;ouvrir Gmail.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/15 text-lg font-bold text-cyan-300">
                  {kit.score}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white">
                      Compatibilité /100
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        kit.sectorTag === "sante_medtech"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-cyan-500/15 text-cyan-300"
                      }`}
                    >
                      {kit.sectorTag === "sante_medtech" ? (
                        <HeartPulse className="h-3 w-3" />
                      ) : (
                        <Database className="h-3 w-3" />
                      )}
                      {kit.sectorTag === "sante_medtech"
                        ? "Angle Data Santé / DM"
                        : "Angle Data Général"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{kit.rationale}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={pdfLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                >
                  <FileDown className="h-4 w-4" />
                  {pdfLoading ? "Export..." : "Télécharger CV PDF ATS"}
                </button>
                <a
                  href={buildGmailComposeUrl({
                    to: contactEmail,
                    subject: kit.emailSubject,
                    body: kit.emailBody,
                  })}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  <Mail className="h-4 w-4" />
                  Ouvrir Brouillon Gmail
                </a>
              </div>
            </div>

            {engineInfo && (
              <p className="text-[11px] text-slate-400">{engineInfo}</p>
            )}

            {/* Email approche directement editable */}
            <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950/70 p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-blue-400">
                  Email (modifiable avant d&apos;ouvrir Gmail)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      `Objet : ${kit.emailSubject}\n\n${kit.emailBody}`,
                      "email"
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white"
                >
                  {copiedKey === "email" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  Copier
                </button>
              </div>
              <input
                type="text"
                value={kit.emailSubject}
                onChange={(e) =>
                  setKit({ ...kit, emailSubject: e.target.value })
                }
                className="w-full rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white focus:border-cyan-500 focus:outline-none"
              />
              <textarea
                rows={11}
                value={kit.emailBody}
                onChange={(e) => setKit({ ...kit, emailBody: e.target.value })}
                className="w-full rounded border border-slate-800 bg-slate-900 px-2.5 py-2 text-xs leading-relaxed text-slate-200 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            {/* Pitch LinkedIn < 300 car. editable */}
            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-emerald-400">
                  Pitch LinkedIn ({kit.linkedinPitch.length}/300 car.)
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(kit.linkedinPitch, "pitch")}
                  className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white"
                >
                  {copiedKey === "pitch" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  Copier
                </button>
              </div>
              <textarea
                rows={3}
                maxLength={300}
                value={kit.linkedinPitch}
                onChange={(e) =>
                  setKit({ ...kit, linkedinPitch: e.target.value })
                }
                className="w-full rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {/* Resume & bullets CV */}
            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-cyan-400">
                Résumé & Points d&apos;impact injectés dans le CV PDF
              </p>
              <p className="text-xs leading-relaxed text-slate-200">
                {kit.adaptedSummary}
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-300">
                {kit.adaptedBullets.map((b, idx) => (
                  <li key={idx}>{b}</li>
                ))}
              </ul>
            </div>

            {/* Relances J+5 et J+12 */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs font-semibold text-amber-300">
                    Relance J+5
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(kit.followupJ5, "j5")}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    {copiedKey === "j5" ? "Copié" : "Copier"}
                  </button>
                </div>
                <p className="text-xs text-slate-300">{kit.followupJ5}</p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs font-semibold text-amber-300">
                    Relance J+12
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(kit.followupJ12, "j12")}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    {copiedKey === "j12" ? "Copié" : "Copier"}
                  </button>
                </div>
                <p className="text-xs text-slate-300">{kit.followupJ12}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
