"use client";

import React, { useState } from "react";
import {
  KeyRound,
  Cloud,
  Download,
  Upload,
  ExternalLink,
  SlidersHorizontal,
  Globe,
} from "lucide-react";
import {
  FilterPreferences,
  JobAggregatorKeys,
  MasterProfile,
  TargetLead,
} from "@/types";

interface SettingsTabProps {
  geminiApiKey: string;
  onSaveGeminiKey: (key: string) => void;
  aggregatorKeys: JobAggregatorKeys;
  onSaveAggregatorKeys: (keys: JobAggregatorKeys) => void;
  filterPrefs: FilterPreferences;
  onSaveFilterPrefs: (prefs: FilterPreferences) => void;
  profile: MasterProfile;
  leads: TargetLead[];
  onImportBackup: (data: { profile?: MasterProfile; leads?: TargetLead[] }) => void;
}

export default function SettingsTab({
  geminiApiKey,
  onSaveGeminiKey,
  aggregatorKeys,
  onSaveAggregatorKeys,
  filterPrefs,
  onSaveFilterPrefs,
  profile,
  leads,
  onImportBackup,
}: SettingsTabProps) {
  const [keyInput, setKeyInput] = useState(geminiApiKey);
  const [saved, setSaved] = useState(false);
  const [aggDraft, setAggDraft] = useState<JobAggregatorKeys>(aggregatorKeys);
  const [aggSaved, setAggSaved] = useState(false);
  const [keywordsText, setKeywordsText] = useState(
    filterPrefs.excludedKeywords.join(", ")
  );
  const [filterSaved, setFilterSaved] = useState(false);

  const handleSaveAggregators = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveAggregatorKeys(aggDraft);
    setAggSaved(true);
    setTimeout(() => setAggSaved(false), 2000);
  };

  const handleSaveFilters = (e: React.FormEvent) => {
    e.preventDefault();
    const keywords = keywordsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    onSaveFilterPrefs({
      excludeRestrictedSectors: filterPrefs.excludeRestrictedSectors,
      excludedKeywords: keywords,
    });
    setFilterSaved(true);
    setTimeout(() => setFilterSaved(false), 2000);
  };

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveGeminiKey(keyInput);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExportJson = () => {
    const payload = JSON.stringify({ profile, leads }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `copilot_stage_data_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      onImportBackup(parsed);
    } catch {
      // Ignore invalid JSON
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <form
        onSubmit={handleSaveKey}
        className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5"
      >
        <div className="flex items-start gap-2.5">
          <KeyRound className="mt-0.5 h-5 w-5 text-cyan-400" />
          <div>
            <h2 className="text-lg font-semibold text-white">
              Clé gratuite Google AI Studio (Gemini)
            </h2>
            <p className="text-xs text-slate-400">
              L&apos;application utilise{" "}
              <code className="text-cyan-300">gemini-2.5-flash</code> (tier
              gratuit Google AI Studio). Sans clé, le moteur local déterministe
              prend automatiquement le relais.
            </p>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs text-slate-400">
            Clé API Gemini (stockée localement dans ton navigateur ou via{" "}
            <code>GEMINI_API_KEY</code> sur Vercel)
          </label>
          <input
            type="password"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="AIzaSy..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="rounded-lg bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-500"
          >
            Enregistrer la clé
          </button>
          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:underline"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Créer une clé gratuite sur Google AI Studio
          </a>
        </div>

        {saved && (
          <p className="text-xs text-emerald-400">
            Clé Gemini sauvegardée dans ton navigateur.
          </p>
        )}
      </form>

      <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="flex items-start gap-2.5">
          <Cloud className="mt-0.5 h-5 w-5 text-emerald-400" />
          <div>
            <h2 className="text-lg font-semibold text-white">
              Déploiement gratuit Vercel & Sauvegarde
            </h2>
            <p className="text-xs text-slate-400">
              100 % compatible Vercel Hobby (0 EUR/mois), sans binaire Chromium.
            </p>
          </div>
        </div>

        <ol className="list-decimal space-y-1.5 pl-4 text-xs text-slate-300">
          <li>
            Pousse le dossier <code className="text-cyan-300">dev_copilot_stage_data</code> sur un dépôt GitHub privé.
          </li>
          <li>
            Connecte ce dépôt sur <code className="text-cyan-300">vercel.com/new</code> (plan Hobby gratuit).
          </li>
          <li>
            Ajoute <code className="text-cyan-300">GEMINI_API_KEY</code> dans les variables d&apos;environnement Vercel (ou colle la clé ici).
          </li>
        </ol>

        <div className="flex flex-wrap gap-2 border-t border-slate-800 pt-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-white hover:border-cyan-500"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" />
            Exporter Backup JSON (CRM + Profil)
          </button>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-white hover:border-emerald-500">
            <Upload className="h-3.5 w-3.5 text-emerald-400" />
            Importer Backup JSON
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleImportJson}
              className="hidden"
            />
          </label>
        </div>
      </div>

      <form
        onSubmit={handleSaveFilters}
        className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-2"
      >
        <div className="flex items-start gap-2.5">
          <SlidersHorizontal className="mt-0.5 h-5 w-5 text-cyan-400" />
          <div>
            <h2 className="text-lg font-semibold text-white">
              Filtres de recherche (arrière-plan)
            </h2>
            <p className="text-xs text-slate-400">
              Paramètres silencieux appliqués automatiquement dans le Radar et
              l&apos;Analyseur d&apos;offres.
            </p>
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 text-xs text-slate-200">
          <input
            type="checkbox"
            checked={filterPrefs.excludeRestrictedSectors}
            onChange={(e) =>
              onSaveFilterPrefs({
                ...filterPrefs,
                excludeRestrictedSectors: e.target.checked,
              })
            }
            className="h-4 w-4 rounded border-slate-700 bg-slate-950 text-cyan-500"
          />
          Masquer automatiquement les structures à habilitation / zones
          réglementées (Défense, armées, ZRR)
        </label>

        <div>
          <label className="mb-1 block text-xs text-slate-400">
            Mots-clés ou entreprises à masquer (séparés par des virgules)
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={keywordsText}
              onChange={(e) => setKeywordsText(e.target.value)}
              placeholder="ex: entreprise1, motcle2"
              className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-medium text-white hover:bg-slate-700"
            >
              Enregistrer les filtres
            </button>
          </div>
        </div>

        {filterSaved && (
          <p className="text-xs text-emerald-400">
            Filtres d&apos;arrière-plan mis à jour.
          </p>
        )}
      </form>

      <form
        onSubmit={handleSaveAggregators}
        className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-2"
      >
        <div className="flex items-start gap-2.5">
          <Globe className="mt-0.5 h-5 w-5 text-emerald-400" />
          <div>
            <h2 className="text-lg font-semibold text-white">
              Sources d&apos;offres multi-sites (APIs officielles gratuites)
            </h2>
            <p className="text-xs text-slate-400">
              Optionnel : renseigne tes clés gratuites pour que l&apos;onglet
              Offres collecte automatiquement depuis Indeed, HelloWork, WTTJ,
              France Travail et La Bonne Alternance.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white">
                Adzuna France
              </span>
              <a
                href="https://developer.adzuna.com/"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-cyan-400 hover:underline"
              >
                Créer clé gratuite
              </a>
            </div>
            <input
              type="text"
              value={aggDraft.adzunaAppId}
              onChange={(e) =>
                setAggDraft({ ...aggDraft, adzunaAppId: e.target.value })
              }
              placeholder="ADZUNA App ID"
              className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
            />
            <input
              type="password"
              value={aggDraft.adzunaAppKey}
              onChange={(e) =>
                setAggDraft({ ...aggDraft, adzunaAppKey: e.target.value })
              }
              placeholder="ADZUNA App Key"
              className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
            />
          </div>

          <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white">
                France Travail v2
              </span>
              <a
                href="https://francetravail.io/"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-cyan-400 hover:underline"
              >
                Portail francetravail.io
              </a>
            </div>
            <input
              type="text"
              value={aggDraft.ftClientId}
              onChange={(e) =>
                setAggDraft({ ...aggDraft, ftClientId: e.target.value })
              }
              placeholder="Client ID"
              className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
            />
            <input
              type="password"
              value={aggDraft.ftClientSecret}
              onChange={(e) =>
                setAggDraft({ ...aggDraft, ftClientSecret: e.target.value })
              }
              placeholder="Client Secret"
              className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
            />
          </div>

          <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white">
                La Bonne Alternance
              </span>
              <a
                href="https://api.apprentissage.beta.gouv.fr/"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-cyan-400 hover:underline"
              >
                Espace Dev Beta.gouv
              </a>
            </div>
            <input
              type="password"
              value={aggDraft.lbaApiKey}
              onChange={(e) =>
                setAggDraft({ ...aggDraft, lbaApiKey: e.target.value })
              }
              placeholder="Clé API Bearer"
              className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            Enregistrer les clés d&apos;offres
          </button>
          {aggSaved && (
            <span className="text-xs text-emerald-400">
              Clés d&apos;agrégation enregistrées.
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
