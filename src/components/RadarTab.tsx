"use client";

import React, { useState } from "react";
import {
  Building2,
  HeartPulse,
  Database,
  Search,
  PlusCircle,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import { PACA_CURATED_TARGETS } from "@/data/defaults";
import { isCompanyRestricted } from "@/lib/eligibility";
import {
  buildLinkedinPeopleUrl,
  buildLinkedinXrayUrl,
} from "@/lib/email-utils";
import { FilterPreferences, RadarCompany, SectorTag } from "@/types";

interface RadarTabProps {
  filterPrefs: FilterPreferences;
  onAddCompanyToCrm: (company: RadarCompany) => void;
  onAnalyzeCompany: (company: RadarCompany) => void;
}

export default function RadarTab({
  filterPrefs,
  onAddCompanyToCrm,
  onAnalyzeCompany,
}: RadarTabProps) {
  const [query, setQuery] = useState("data");
  const [dept, setDept] = useState("83,13,06");
  const [sector, setSector] = useState<
    "all" | "sante_hopitaux" | "medtech_biotech" | "data_tech"
  >("all");
  const [curatedFilter, setCuratedFilter] = useState<
    "all" | SectorTag
  >("all");
  const [results, setResults] = useState<RadarCompany[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError("");
    setHasSearched(true);
    try {
      const params = new URLSearchParams({
        q: query,
        dept,
        sector,
        excludeRestricted: String(filterPrefs.excludeRestrictedSectors),
        excludedKeywords: filterPrefs.excludedKeywords.join(","),
      });
      const res = await fetch(`/api/radar?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur lors de la recherche");
        setResults([]);
      } else {
        setResults(data.results || []);
      }
    } catch {
      setError("Impossible de contacter le radar PACA.");
    } finally {
      setLoading(false);
    }
  };

  const filteredCurated = PACA_CURATED_TARGETS.filter((c) => {
    if (filterPrefs.excludeRestrictedSectors && c.requiresClearance) {
      return false;
    }
    if (
      isCompanyRestricted(
        c.name,
        c.nafCode,
        filterPrefs.excludedKeywords,
        filterPrefs.excludeRestrictedSectors
      )
    ) {
      return false;
    }
    const matchSector =
      curatedFilter === "all" || c.sectorTag === curatedFilter;
    const matchDept =
      dept === "83,13,06"
        ? true
        : dept === "aix"
          ? c.city.toLowerCase().includes("aix")
          : dept.split(",").includes(c.department);
    return matchSector && matchDept;
  });

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Radar Entreprises & Centres de Santé PACA (83 / 13 / 06)
            </h2>
            <p className="text-xs text-slate-400">
              API officielle{" "}
              <code className="text-cyan-400">
                recherche-entreprises.api.gouv.fr
              </code>{" "}
              (gratuite, temps réel) : filtre Data Général, Hôpitaux / Centres
              de Santé et Dispositifs Médicaux.
            </p>
          </div>
          <a
            href="https://labonnealternance.apprentissage.beta.gouv.fr/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:border-cyan-500/60"
          >
            <ExternalLink className="h-3.5 w-3.5 text-cyan-400" />
            Ouvrir La Bonne Alternance
          </a>
        </div>

        <form
          onSubmit={handleSearch}
          className="grid grid-cols-1 gap-3 md:grid-cols-12"
        >
          <div className="md:col-span-4">
            <label className="mb-1 block text-xs text-slate-400">
              Mot-clé (ex: data, clinique, sante, biomed, ia)
            </label>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="data, sante, hopital, logiciel..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <label className="mb-1 block text-xs text-slate-400">
              Zone autour de Toulon
            </label>
            <select
              value={dept}
              onChange={(e) => setDept(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
            >
              <option value="83,13,06">Toute la cible (83 + 13 + 06)</option>
              <option value="83">Toulon / Var (83)</option>
              <option value="aix">Aix-en-Provence (13100 / Les Milles)</option>
              <option value="13">Marseille &amp; Bouches-du-Rhône (13)</option>
              <option value="06">Nice / Sophia Antipolis (06)</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <label className="mb-1 block text-xs text-slate-400">
              Axe sectoriel
            </label>
            <select
              value={sector}
              onChange={(e) =>
                setSector(
                  e.target.value as
                    | "all"
                    | "sante_hopitaux"
                    | "medtech_biotech"
                    | "data_tech"
                )
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
            >
              <option value="all">Tous (Data + Santé mélangés)</option>
              <option value="sante_hopitaux">
                Centres de Santé, Hôpitaux & Labos
              </option>
              <option value="medtech_biotech">
                Dispositifs Médicaux & Biotech
              </option>
              <option value="data_tech">
                Data Général, IT, Conseil & Ingénierie
              </option>
            </select>
          </div>

          <div className="flex items-end md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-500 disabled:opacity-50"
            >
              <Search className="h-4 w-4" />
              {loading ? "Recherche..." : "Scanner"}
            </button>
          </div>
        </form>

        {error && (
          <p className="mt-3 rounded-lg border border-red-800/60 bg-red-950/40 px-3 py-2 text-xs text-red-300">
            {error}
          </p>
        )}

        {hasSearched && !loading && (
          <div className="mt-5 space-y-2">
            <p className="text-xs font-medium text-slate-400">
              {results.length} structure(s) trouvée(s) via l&apos;API
              Entreprises :
            </p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {results.map((company) => (
                <CompanyCard
                  key={company.id}
                  company={company}
                  onAdd={() => onAddCompanyToCrm(company)}
                  onAnalyze={() => onAnalyzeCompany(company)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Cibles strategiques PACA pre-qualifiees */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-white">
              Cibles Stratégiques PACA pré-qualifiées (Stage Data 4 mois +
              Alternance)
            </h3>
            <p className="text-xs text-slate-400">
              Équilibre entre Centres de Santé / Entrepôts de Données (EDS) et
              grands pôles Data autour de Toulon, Aix-Marseille et Sophia.
            </p>
          </div>
          <div className="flex gap-1.5">
            {(
              [
                ["all", "Tous"],
                ["sante_medtech", "Santé & DM"],
                ["data_general", "Data Général"],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setCuratedFilter(val)}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                  curatedFilter === val
                    ? "bg-cyan-600 text-white"
                    : "border border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-600"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredCurated.map((company) => (
            <CompanyCard
              key={company.id}
              company={company}
              onAdd={() => onAddCompanyToCrm(company)}
              onAnalyze={() => onAnalyzeCompany(company)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function CompanyCard({
  company,
  onAdd,
  onAnalyze,
}: {
  company: RadarCompany;
  onAdd: () => void;
  onAnalyze: () => void;
}) {
  const isHealth = company.sectorTag === "sante_medtech";
  return (
    <div className="flex flex-col justify-between rounded-lg border border-slate-800 bg-slate-950/80 p-3.5">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            {isHealth ? (
              <HeartPulse className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <Database className="h-4 w-4 shrink-0 text-cyan-400" />
            )}
            <h4 className="text-sm font-semibold text-white">{company.name}</h4>
          </div>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
              isHealth
                ? "bg-emerald-500/15 text-emerald-300"
                : "bg-cyan-500/15 text-cyan-300"
            }`}
          >
            {isHealth ? "Santé / DM" : "Data Général"}
          </span>
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Building2 className="h-3 w-3" />
            {company.city} ({company.department})
          </span>
          <span>{company.headcountLabel}</span>
          {company.nafCode && <span>NAF {company.nafCode}</span>}
        </div>

        {company.targetRoleHint && (
          <p className="mt-2 text-xs text-cyan-300/90">
            Cible : {company.targetRoleHint}
          </p>
        )}
        {company.notes && (
          <p className="mt-1 text-xs text-slate-400">{company.notes}</p>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-2.5">
        <button
          type="button"
          onClick={onAnalyze}
          className="inline-flex items-center gap-1 rounded-md bg-emerald-600/90 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-500"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Préparer dossier IA
        </button>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 hover:border-cyan-500"
        >
          <PlusCircle className="h-3.5 w-3.5" />
          CRM
        </button>
        <a
          href={buildLinkedinXrayUrl(
            company.name,
            isHealth ? "sante" : "data"
          )}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 hover:border-cyan-500"
          title="X-Ray Google sans stagiaires : cible DSI, Responsable R&D, DIM, Head of Data"
        >
          <ExternalLink className="h-3 w-3" />
          {isHealth ? "Décideurs R&D/DSI" : "Décideurs Data/DSI"}
        </a>
        <a
          href={buildLinkedinXrayUrl(company.name, "rh")}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 hover:border-slate-500"
          title="X-Ray Google sans stagiaires : DRH, Responsable Recrutement, Campus Manager"
        >
          <ExternalLink className="h-3 w-3" />
          Décideurs RH
        </a>
        <a
          href={buildLinkedinPeopleUrl(
            company.name,
            isHealth ? "sante" : "data"
          )}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-md border border-blue-900/60 bg-blue-950/30 px-2.5 py-1 text-xs text-blue-300 hover:border-blue-500"
          title="Ouvrir directement sur LinkedIn People (prêt pour extension Kaspr)"
        >
          <ExternalLink className="h-3 w-3" />
          LinkedIn
        </a>
      </div>
    </div>
  );
}
