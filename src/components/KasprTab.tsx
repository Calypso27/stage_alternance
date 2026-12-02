"use client";

import React, { useMemo, useState } from "react";
import {
  Upload,
  CheckCircle2,
  XCircle,
  Sparkles,
  PlusCircle,
  ExternalLink,
  ShieldCheck,
  Filter,
} from "lucide-react";
import {
  buildLinkedinPeopleUrl,
  buildLinkedinXrayUrl,
  generateEmailPatterns,
  parseKasprCsv,
  parseKasprSmartPaste,
} from "@/lib/email-utils";
import { detectSectorTag } from "@/lib/gemini";
import {
  ContactAuthority,
  MxCheckResult,
  ParsedKasprContact,
  TargetLead,
} from "@/types";

interface KasprTabProps {
  onImportLeads: (
    leads: Omit<TargetLead, "id" | "createdAt" | "updatedAt">[]
  ) => void;
  onAnalyzeContact: (contact: {
    companyName: string;
    contactName: string;
    contactRole: string;
    contactEmail: string;
    contactLinkedin: string;
  }) => void;
}

const AUTHORITY_BADGES: Record<
  ContactAuthority,
  { label: string; cls: string }
> = {
  decideur: {
    label: "Décideur clé",
    cls: "bg-emerald-500/15 text-emerald-300 border-emerald-700/40",
  },
  operationnel: {
    label: "Opérationnel",
    cls: "bg-slate-700/40 text-slate-300 border-slate-700",
  },
  non_decideur: {
    label: "Stagiaire / Non-décideur",
    cls: "bg-red-500/15 text-red-300 border-red-800/40",
  },
};

export default function KasprTab({
  onImportLeads,
  onAnalyzeContact,
}: KasprTabProps) {
  const [rawPaste, setRawPaste] = useState("");
  const [parsedContacts, setParsedContacts] = useState<ParsedKasprContact[]>(
    []
  );
  const [decidersOnly, setDecidersOnly] = useState(true);
  const [importFeedback, setImportFeedback] = useState("");

  // Economiseur de credits Kaspr (patterns + MX)
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [domain, setDomain] = useState("");
  const [xrayCompany, setXrayCompany] = useState("");
  const [mxResult, setMxResult] = useState<MxCheckResult | null>(null);
  const [mxLoading, setMxLoading] = useState(false);

  const patterns = generateEmailPatterns(firstName, lastName, domain);

  const visibleContacts = useMemo(() => {
    if (!decidersOnly) return parsedContacts;
    return parsedContacts.filter((c) => c.authority === "decideur");
  }, [parsedContacts, decidersOnly]);

  const nonDecidersCount = useMemo(
    () =>
      parsedContacts.filter((c) => c.authority === "non_decideur").length,
    [parsedContacts]
  );

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const contacts = parseKasprCsv(text);
    setParsedContacts(contacts);
    const deciders = contacts.filter((c) => c.authority === "decideur").length;
    setImportFeedback(
      contacts.length > 0
        ? `${contacts.length} contact(s) lus dans le CSV Kaspr (${deciders} décideur(s) identifié(s)).`
        : "Aucun contact valide trouvé dans ce CSV."
    );
  };

  const handleSmartParse = () => {
    if (!rawPaste.trim()) return;
    const one = parseKasprSmartPaste(rawPaste);
    setParsedContacts([one]);
    setImportFeedback("Contact extrait via Smart Paste.");
  };

  const handlePushToCrm = () => {
    if (visibleContacts.length === 0) return;
    const leads = visibleContacts.map((c) => ({
      companyName: c.company || "Entreprise Kaspr",
      city: "PACA",
      department: "83",
      sectorTag: detectSectorTag(`${c.company} ${c.jobTitle}`),
      status: "a_cibler" as const,
      roleTitle: "Stage Data 4 mois (juin-septembre) + option alternance",
      contactName: c.fullName,
      contactRole: c.jobTitle,
      contactEmail: c.email,
      contactLinkedin: c.linkedinUrl,
      source: "kaspr" as const,
    }));
    onImportLeads(leads);
    setImportFeedback(`${leads.length} décideur(s) ajouté(s) au CRM.`);
  };

  const handleCheckMx = async () => {
    if (!domain.trim()) return;
    setMxLoading(true);
    try {
      const res = await fetch("/api/verify-mx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain }),
      });
      const data = await res.json();
      setMxResult(data);
    } finally {
      setMxLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Bloc 1 : Import CSV Kaspr + Smart Paste filtre decideurs */}
      <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-6">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Kaspr Bridge : Import CSV & Smart Paste (Décideurs)
          </h2>
          <p className="text-xs text-slate-400">
            Importe un export CSV Kaspr ou colle une fiche LinkedIn : l&apos;outil
            filtre automatiquement les stagiaires, alternants et étudiants pour
            ne garder que les responsables avec pouvoir de décision.
          </p>
        </div>

        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-700 bg-slate-950/70 px-4 py-4 text-xs text-slate-300 hover:border-cyan-500">
          <Upload className="h-4 w-4 text-cyan-400" />
          <span>Importer un export CSV Kaspr (.csv)</span>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>

        <div>
          <label className="mb-1 block text-xs text-slate-400">
            Ou Smart Paste (copier-coller brut d&apos;une fiche Kaspr /
            LinkedIn)
          </label>
          <textarea
            rows={4}
            value={rawPaste}
            onChange={(e) => setRawPaste(e.target.value)}
            placeholder={`Exemple :\nMarie Dupont\nDirectrice des Systèmes d'Information\nCHITS Toulon\nmarie.dupont@ch-toulon.fr\nhttps://www.linkedin.com/in/marie-dupont`}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleSmartParse}
            className="mt-2 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:border-cyan-500"
          >
            Extraire la fiche
          </button>
        </div>

        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-200">
          <input
            type="checkbox"
            checked={decidersOnly}
            onChange={(e) => setDecidersOnly(e.target.checked)}
            className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-cyan-500"
          />
          <Filter className="h-3.5 w-3.5 text-emerald-400" />
          <span>
            Décideurs uniquement (masquer stagiaires, alternants, doctorants &
            opérationnels)
          </span>
        </label>

        {importFeedback && (
          <p className="text-xs text-cyan-300">{importFeedback}</p>
        )}

        {parsedContacts.length > 0 && (
          <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-white">
                {visibleContacts.length} retenu(s) sur {parsedContacts.length}
                {nonDecidersCount > 0 && decidersOnly
                  ? ` (${nonDecidersCount} stagiaire/non-décideur écarté)`
                  : ""}
              </span>
              <button
                type="button"
                onClick={handlePushToCrm}
                disabled={visibleContacts.length === 0}
                className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-500 disabled:opacity-40"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Envoyer les décideurs au CRM
              </button>
            </div>
            <div className="max-h-56 space-y-2 overflow-y-auto">
              {visibleContacts.map((c, idx) => {
                const badge =
                  AUTHORITY_BADGES[c.authority || "operationnel"];
                return (
                  <div
                    key={idx}
                    className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-800/80 p-2 text-xs"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="font-semibold text-white">
                          {c.fullName}
                        </p>
                        <span
                          className={`rounded-full border px-1.5 py-0.5 text-[10px] ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-slate-400">
                        {c.jobTitle || "Poste non précisé"} · {c.company} ·{" "}
                        <span className="text-emerald-300">
                          {c.email || "Email manquant"}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onAnalyzeContact({
                          companyName: c.company,
                          contactName: c.fullName,
                          contactRole: c.jobTitle,
                          contactEmail: c.email,
                          contactLinkedin: c.linkedinUrl,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded bg-cyan-600/90 px-2 py-1 text-[11px] font-medium text-white hover:bg-cyan-500"
                    >
                      <Sparkles className="h-3 w-3" />
                      Préparer mail
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bloc 2 : Ciblage strict Decideurs + Economiseur de credits Kaspr */}
      <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-6">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          <div>
            <h2 className="text-lg font-semibold text-white">
              Ciblage Décideurs Clés &amp; Économiseur Kaspr
            </h2>
            <p className="text-xs text-slate-400">
              Nos recherches excluent automatiquement les profils stagiaires,
              alternants et doctorants pour remonter uniquement les{" "}
              <strong className="text-slate-200">
                DSI, Responsables R&amp;D, Médecins DIM, Head of Data et DRH
              </strong>
              .
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5">
          <p className="mb-2 text-xs font-semibold text-cyan-300">
            1. Trouver uniquement les décideurs sur LinkedIn (zéro stagiaire)
          </p>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={xrayCompany}
              onChange={(e) => setXrayCompany(e.target.value)}
              placeholder="Nom de l'entreprise ou CHU (ex: AP-HM, CHITS, Volta Medical)"
              className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>
          {xrayCompany.trim() && (
            <div className="mt-2.5 flex flex-wrap gap-2">
              <a
                href={buildLinkedinXrayUrl(xrayCompany, "data")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-cyan-300 hover:border-cyan-500"
              >
                <ExternalLink className="h-3 w-3" />
                X-Ray DSI / Head of Data / CTO
              </a>
              <a
                href={buildLinkedinXrayUrl(xrayCompany, "sante")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-emerald-300 hover:border-emerald-500"
              >
                <ExternalLink className="h-3 w-3" />
                X-Ray CHU / Resp. R&amp;D / DIM / DSI
              </a>
              <a
                href={buildLinkedinXrayUrl(xrayCompany, "rh")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 hover:border-slate-500"
              >
                <ExternalLink className="h-3 w-3" />
                X-Ray DRH / Resp. Recrutement
              </a>
              <a
                href={buildLinkedinPeopleUrl(xrayCompany, "sante")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-blue-900/60 bg-blue-950/30 px-2.5 py-1 text-xs text-blue-300 hover:border-blue-500"
              >
                <ExternalLink className="h-3 w-3" />
                LinkedIn People (prêt pour Kaspr)
              </a>
            </div>
          )}
        </div>

        <div className="space-y-3 rounded-lg border border-slate-800 bg-slate-950/70 p-3.5">
          <p className="text-xs font-semibold text-cyan-300">
            2. Générateur de patterns d&apos;email pro + Vérification MX
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Prénom"
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
            />
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Nom"
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="ex: ch-toulon.fr"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
              />
              <button
                type="button"
                onClick={handleCheckMx}
                disabled={mxLoading}
                className="shrink-0 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-700"
              >
                {mxLoading ? "..." : "MX"}
              </button>
            </div>
          </div>

          {mxResult && (
            <div className="flex items-start gap-2 rounded border border-slate-800 bg-slate-900/90 p-2 text-xs">
              {mxResult.valid ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              )}
              <div>
                <p className="font-medium text-white">
                  {mxResult.valid
                    ? `Domaine mail valide (${mxResult.provider})`
                    : mxResult.provider}
                </p>
                {mxResult.records?.length > 0 && (
                  <p className="text-[11px] text-slate-400">
                    MX :{" "}
                    {mxResult.records
                      .slice(0, 2)
                      .map((r) => r.exchange)
                      .join(", ")}
                  </p>
                )}
              </div>
            </div>
          )}

          {patterns.length > 0 && (
            <div className="space-y-1">
              <p className="text-[11px] text-slate-400">
                Formats standards les plus probables (clique pour pré-remplir
                l&apos;analyseur) :
              </p>
              <div className="flex flex-wrap gap-1.5">
                {patterns.map((email) => (
                  <button
                    key={email}
                    type="button"
                    onClick={() =>
                      onAnalyzeContact({
                        companyName: xrayCompany || domain,
                        contactName: `${firstName} ${lastName}`.trim(),
                        contactRole: "",
                        contactEmail: email,
                        contactLinkedin: "",
                      })
                    }
                    className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-cyan-300 hover:border-cyan-500"
                  >
                    {email}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
