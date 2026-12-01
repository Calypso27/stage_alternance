"use client";

import React, { useState } from "react";
import {
  Upload,
  CheckCircle2,
  XCircle,
  Sparkles,
  PlusCircle,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import {
  buildLinkedinXrayUrl,
  generateEmailPatterns,
  parseKasprCsv,
  parseKasprSmartPaste,
} from "@/lib/email-utils";
import { detectSectorTag } from "@/lib/gemini";
import { MxCheckResult, ParsedKasprContact, TargetLead } from "@/types";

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

export default function KasprTab({
  onImportLeads,
  onAnalyzeContact,
}: KasprTabProps) {
  const [rawPaste, setRawPaste] = useState("");
  const [parsedContacts, setParsedContacts] = useState<ParsedKasprContact[]>(
    []
  );
  const [importFeedback, setImportFeedback] = useState("");

  // Economiseur de credits Kaspr (patterns + MX)
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [domain, setDomain] = useState("");
  const [xrayCompany, setXrayCompany] = useState("");
  const [mxResult, setMxResult] = useState<MxCheckResult | null>(null);
  const [mxLoading, setMxLoading] = useState(false);

  const patterns = generateEmailPatterns(firstName, lastName, domain);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const contacts = parseKasprCsv(text);
    setParsedContacts(contacts);
    setImportFeedback(
      contacts.length > 0
        ? `${contacts.length} contact(s) détecté(s) dans le CSV Kaspr.`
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
    if (parsedContacts.length === 0) return;
    const leads = parsedContacts.map((c) => ({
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
    setImportFeedback(`${leads.length} contact(s) ajouté(s) au CRM.`);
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
      {/* Bloc 1 : Import CSV Kaspr + Smart Paste */}
      <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-6">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Kaspr Bridge : Import CSV & Smart Paste
          </h2>
          <p className="text-xs text-slate-400">
            Le plan gratuit Kaspr offre ~10-15 crédits emails/mois et 10
            exports CSV. Utilise l&apos;extension Chrome Kaspr sur LinkedIn puis
            importe le CSV ou colle directement le texte révélé ici (0 EUR).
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
            placeholder={`Exemple :\nMarie Dupont\nResponsable Data & DIM\nCHITS Toulon\nmarie.dupont@ch-toulon.fr\nhttps://www.linkedin.com/in/marie-dupont`}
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

        {importFeedback && (
          <p className="text-xs text-cyan-300">{importFeedback}</p>
        )}

        {parsedContacts.length > 0 && (
          <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white">
                Aperçu ({parsedContacts.length})
              </span>
              <button
                type="button"
                onClick={handlePushToCrm}
                className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-500"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Tout envoyer dans le CRM
              </button>
            </div>
            <div className="max-h-56 space-y-2 overflow-y-auto">
              {parsedContacts.map((c, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-800/80 p-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-white">
                      {c.fullName}{" "}
                      <span className="font-normal text-slate-400">
                        ({c.jobTitle || "Poste non précisé"})
                      </span>
                    </p>
                    <p className="text-slate-400">
                      {c.company} ·{" "}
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
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bloc 2 : Economiseur de credits Kaspr (X-Ray + Patterns + DNS MX) */}
      <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-6">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          <div>
            <h2 className="text-lg font-semibold text-white">
              Économiseur de Crédits Kaspr (X-Ray + DNS MX)
            </h2>
            <p className="text-xs text-slate-400">
              Ne gaspille pas tes 10-15 crédits gratuits Kaspr : cible les bons
              profils Data/Santé via X-Ray, vérifie si le domaine reçoit des
              emails (DNS MX), et réserve Kaspr aux cibles prioritaires.
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5">
          <p className="mb-2 text-xs font-semibold text-cyan-300">
            1. Trouver le bon décideur sur LinkedIn (avant d&apos;ouvrir Kaspr)
          </p>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={xrayCompany}
              onChange={(e) => setXrayCompany(e.target.value)}
              placeholder="Nom de l'entreprise ou hôpital (ex: AP-HM, Naval Group)"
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
                Managers Data / CTO
              </a>
              <a
                href={buildLinkedinXrayUrl(xrayCompany, "sante")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-emerald-300 hover:border-emerald-500"
              >
                <ExternalLink className="h-3 w-3" />
                DIM / DSI / e-Santé
              </a>
              <a
                href={buildLinkedinXrayUrl(xrayCompany, "rh")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 hover:border-slate-500"
              >
                <ExternalLink className="h-3 w-3" />
                Campus / RH Stages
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
                    MX : {mxResult.records.slice(0, 2).map((r) => r.exchange).join(", ")}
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
