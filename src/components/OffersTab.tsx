"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Layers,
  List,
  Search,
  ThumbsDown,
  BookmarkPlus,
  Sparkles,
  ExternalLink,
  HeartPulse,
  Database,
  Copy,
  Check,
  RotateCcw,
  Bookmark,
} from "lucide-react";
import {
  buildBookmarkletCode,
  buildJobBoardSearchLinks,
} from "@/lib/offer-sources";
import {
  AggregatedOffer,
  FilterPreferences,
  JobAggregatorKeys,
  MasterProfile,
  OfferSource,
} from "@/types";

interface OffersTabProps {
  profile: MasterProfile;
  aggregatorKeys: JobAggregatorKeys;
  filterPrefs: FilterPreferences;
  capturedOffers: AggregatedOffer[];
  dismissedOfferIds: string[];
  onDismissOffer: (id: string) => void;
  onResetDismissed: () => void;
  onKeepInCrm: (offer: AggregatedOffer) => void;
  onAnalyzeOffer: (offer: AggregatedOffer) => void;
  onOpenSettings: () => void;
}

const SOURCE_LABELS: Record<OfferSource, string> = {
  adzuna: "Adzuna (Indeed/HelloWork/WTTJ)",
  france_travail: "France Travail v2",
  la_bonne_alternance: "La Bonne Alternance",
  capture_web: "Capturée via Bookmarklet",
};

export default function OffersTab({
  profile,
  aggregatorKeys,
  filterPrefs,
  capturedOffers,
  dismissedOfferIds,
  onDismissOffer,
  onResetDismissed,
  onKeepInCrm,
  onAnalyzeOffer,
  onOpenSettings,
}: OffersTabProps) {
  const [query, setQuery] = useState("stage data");
  const [dept, setDept] = useState("83,13,06");
  const [maxDaysOld, setMaxDaysOld] = useState(30);
  const [viewMode, setViewMode] = useState<"cards" | "list">("cards");
  const [fetchedOffers, setFetchedOffers] = useState<AggregatedOffer[]>([]);
  const [configuredSources, setConfiguredSources] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);
  const [copiedBookmarklet, setCopiedBookmarklet] = useState(false);
  const [appOrigin, setAppOrigin] = useState("https://stage-alternance.vercel.app");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setAppOrigin(window.location.origin);
    }
  }, []);

  const visibleOffers = useMemo(() => {
    const merged = [...capturedOffers, ...fetchedOffers];
    const dismissedSet = new Set(dismissedOfferIds);
    return merged.filter((o) => !dismissedSet.has(o.id));
  }, [capturedOffers, fetchedOffers, dismissedOfferIds]);

  const currentCard = visibleOffers[0] || null;

  const cityForLauncher =
    dept === "83"
      ? "Toulon"
      : dept === "13"
        ? "Marseille"
        : dept === "06"
          ? "Nice"
          : "Toulon";

  const jobBoardLinks = useMemo(
    () => buildJobBoardSearchLinks(query, cityForLauncher),
    [query, cityForLauncher]
  );

  const bookmarkletCode = useMemo(
    () => buildBookmarkletCode(appOrigin),
    [appOrigin]
  );

  const handleCollect = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setWarnings([]);
    setHasFetched(true);
    try {
      const res = await fetch("/api/offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          dept,
          maxDaysOld,
          profile,
          keys: aggregatorKeys,
          excludeRestricted: filterPrefs.excludeRestrictedSectors,
          excludedKeywords: filterPrefs.excludedKeywords,
        }),
      });
      const data = await res.json();
      setFetchedOffers(Array.isArray(data.offers) ? data.offers : []);
      setConfiguredSources(
        Array.isArray(data.configuredSources) ? data.configuredSources : []
      );
      setWarnings(Array.isArray(data.warnings) ? data.warnings : []);
    } catch {
      setWarnings(["Erreur réseau lors de la collecte d'offres."]);
    } finally {
      setLoading(false);
    }
  };

  // Raccourcis clavier en Mode Cartes : Fleche gauche = Passer, Fleche droite = Garder & Dossier IA
  useEffect(() => {
    if (viewMode !== "cards" || !currentCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        onDismissOffer(currentCard.id);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        onAnalyzeOffer(currentCard);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viewMode, currentCard, onDismissOffer, onAnalyzeOffer]);

  const handleCopyBookmarklet = async () => {
    await navigator.clipboard.writeText(bookmarkletCode);
    setCopiedBookmarklet(true);
    setTimeout(() => setCopiedBookmarklet(false), 2200);
  };

  return (
    <div className="space-y-6">
      {/* Barre de collecte multi-APIs */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Flux d&apos;Offres Multi-Sites (Collecte & Tri Rapide)
            </h2>
            <p className="text-xs text-slate-400">
              Collecte dédupliquée et pré-scorée depuis Adzuna (Indeed,
              HelloWork, WTTJ...), France Travail v2 et La Bonne Alternance +
              captures Bookmarklet.
            </p>
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 p-1">
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium ${
                viewMode === "cards"
                  ? "bg-cyan-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Mode Cartes
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium ${
                viewMode === "list"
                  ? "bg-cyan-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Vue Liste ({visibleOffers.length})
            </button>
          </div>
        </div>

        <form
          onSubmit={handleCollect}
          className="grid grid-cols-1 gap-3 md:grid-cols-12"
        >
          <div className="md:col-span-5">
            <label className="mb-1 block text-xs text-slate-400">
              Requête (presets rapides ci-dessous)
            </label>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ex: stage data, data sante, alternance data..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <label className="mb-1 block text-xs text-slate-400">Zone</label>
            <select
              value={dept}
              onChange={(e) => setDept(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              <option value="83,13,06">PACA (83 + 13 + 06)</option>
              <option value="83">Toulon / Var (83)</option>
              <option value="13">Aix / Marseille (13)</option>
              <option value="06">Nice / Sophia (06)</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs text-slate-400">
              Fraîcheur
            </label>
            <select
              value={maxDaysOld}
              onChange={(e) => setMaxDaysOld(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              <option value={7}>7 jours</option>
              <option value={14}>14 jours</option>
              <option value={30}>30 jours</option>
            </select>
          </div>

          <div className="flex items-end md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-500 disabled:opacity-50"
            >
              <Search className="h-4 w-4" />
              {loading ? "Collecte..." : "Collecter"}
            </button>
          </div>
        </form>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <span className="text-[11px] text-slate-400">Presets :</span>
          {[
            "stage data",
            "stage data sante",
            "stage biostatistique",
            "alternance data analyst",
          ].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setQuery(preset)}
              className="rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1 text-[11px] text-slate-300 hover:border-cyan-500 hover:text-white"
            >
              {preset}
            </button>
          ))}
        </div>

        {hasFetched && configuredSources.length === 0 && (
          <div className="mt-4 rounded-lg border border-amber-800/60 bg-amber-950/30 p-3 text-xs text-amber-200">
            Aucune clé d&apos;API d&apos;offres (Adzuna, France Travail ou La
            Bonne Alternance) n&apos;est encore configurée. Tu peux déjà
            utiliser le <strong>Lanceur 5 jobboards + Bookmarklet</strong>{" "}
            ci-dessous sans clé, ou ajouter tes clés gratuites dans{" "}
            <button
              type="button"
              onClick={onOpenSettings}
              className="font-semibold text-cyan-300 underline"
            >
              Réglages / Vercel
            </button>
            .
          </div>
        )}

        {warnings.length > 0 && (
          <div className="mt-3 space-y-1">
            {warnings.map((w, idx) => (
              <p
                key={idx}
                className="rounded border border-amber-800/50 bg-amber-950/30 px-3 py-1.5 text-xs text-amber-300"
              >
                {w}
              </p>
            ))}
          </div>
        )}
      </div>

      {/* Zone de tri : Mode Cartes ou Vue Liste */}
      {visibleOffers.length > 0 ? (
        viewMode === "cards" && currentCard ? (
          <div className="mx-auto max-w-3xl rounded-2xl border border-slate-700 bg-slate-900/90 p-6 shadow-lg">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-cyan-500/20 px-2.5 py-1 text-sm font-bold text-cyan-300">
                  {currentCard.preScore}/100
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    currentCard.sectorTag === "sante_medtech"
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-cyan-500/15 text-cyan-300"
                  }`}
                >
                  {currentCard.sectorTag === "sante_medtech" ? (
                    <HeartPulse className="h-3.5 w-3.5" />
                  ) : (
                    <Database className="h-3.5 w-3.5" />
                  )}
                  {currentCard.sectorTag === "sante_medtech"
                    ? "Data Santé / DM"
                    : "Data Général"}
                </span>
                <span className="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-0.5 text-[11px] text-slate-300">
                  {SOURCE_LABELS[currentCard.source]}
                </span>
              </div>

              <span className="text-xs text-slate-400">
                1 sur {visibleOffers.length} à trier
              </span>
            </div>

            <h3 className="text-xl font-bold text-white">
              {currentCard.title}
            </h3>
            <p className="mt-1 text-sm font-medium text-cyan-300">
              {currentCard.company} · {currentCard.location} (
              {currentCard.department})
              {currentCard.contractType ? ` · ${currentCard.contractType}` : ""}
            </p>

            {currentCard.matchedKeywords.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {currentCard.matchedKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded bg-slate-800 px-2 py-0.5 text-[11px] uppercase text-slate-300"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            )}

            <p className="mt-4 max-h-48 overflow-y-auto whitespace-pre-line rounded-lg border border-slate-800 bg-slate-950/70 p-3.5 text-xs leading-relaxed text-slate-300">
              {currentCard.description || "Pas de description détaillée fournie."}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onDismissOffer(currentCard.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-red-700 hover:text-red-300"
                >
                  <ThumbsDown className="h-4 w-4" />
                  Passer (←)
                </button>
                <button
                  type="button"
                  onClick={() => onKeepInCrm(currentCard)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-white hover:border-emerald-500"
                >
                  <BookmarkPlus className="h-4 w-4 text-emerald-400" />
                  Garder dans CRM
                </button>
                <button
                  type="button"
                  onClick={() => onAnalyzeOffer(currentCard)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500"
                >
                  <Sparkles className="h-4 w-4" />
                  Garder & Dossier IA (→)
                </button>
              </div>

              {currentCard.url && (
                <a
                  href={currentCard.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Voir annonce originale
                </a>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {visibleOffers.map((offer) => (
              <div
                key={offer.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/80 p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-semibold text-white">
                      {offer.title}
                    </h4>
                    <span className="shrink-0 rounded bg-cyan-500/15 px-2 py-0.5 text-xs font-bold text-cyan-300">
                      {offer.preScore}/100
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {offer.company} · {offer.location} ({offer.department}) ·{" "}
                    {SOURCE_LABELS[offer.source]}
                  </p>
                  <p className="mt-2 line-clamp-3 text-xs text-slate-300">
                    {offer.description}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-800 pt-2.5">
                  <button
                    type="button"
                    onClick={() => onAnalyzeOffer(offer)}
                    className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-500"
                  >
                    <Sparkles className="h-3 w-3" />
                    Dossier IA
                  </button>
                  <button
                    type="button"
                    onClick={() => onKeepInCrm(offer)}
                    className="inline-flex items-center gap-1 rounded border border-slate-700 px-2.5 py-1 text-xs text-slate-200"
                  >
                    <BookmarkPlus className="h-3 w-3" />
                    CRM
                  </button>
                  <button
                    type="button"
                    onClick={() => onDismissOffer(offer.id)}
                    className="rounded border border-slate-800 px-2.5 py-1 text-xs text-slate-400 hover:text-red-300"
                  >
                    Passer
                  </button>
                  {offer.url && (
                    <a
                      href={offer.url}
                      target="_blank"
                      rel="noreferrer"
                      className="ml-auto inline-flex items-center gap-1 text-xs text-cyan-400"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Lien
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center">
          <p className="text-sm font-medium text-slate-200">
            Pile de tri vide
          </p>
          <p className="mt-1 max-w-lg text-xs text-slate-400">
            Clique sur &quot;Collecter&quot; (si tes clés gratuites
            Adzuna/France Travail sont ajoutées) ou capture une annonce depuis
            LinkedIn / WTTJ / HelloWork / Indeed avec le Bookmarklet ci-dessous.
          </p>
          {dismissedOfferIds.length > 0 && (
            <button
              type="button"
              onClick={onResetDismissed}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:border-cyan-500"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Réafficher les {dismissedOfferIds.length} offres passées
            </button>
          )}
        </div>
      )}

      {/* Bloc 2 : Lanceur 5 jobboards + Bookmarklet Capture 1 clic */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-7">
          <h3 className="text-base font-semibold text-white">
            Lanceur rapide 5 Jobboards (pré-filtré PACA)
          </h3>
          <p className="text-xs text-slate-400">
            Ouvre directement ta recherche (&quot;{query}&quot; autour de{" "}
            {cityForLauncher}) sur les 5 sites sans retaper les filtres ni
            risquer de blocage anti-bot.
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {jobBoardLinks.map((jb) => (
              <a
                key={jb.name}
                href={jb.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs hover:border-cyan-500"
              >
                <div>
                  <p className="font-semibold text-white">{jb.name}</p>
                  <p className="text-[11px] text-slate-400">{jb.note}</p>
                </div>
                <ExternalLink className="h-4 w-4 text-cyan-400" />
              </a>
            ))}
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-emerald-400" />
            <h3 className="text-base font-semibold text-white">
              Bookmarklet Chrome &quot;Capturer vers Copilote&quot;
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            Sur n&apos;importe quelle offre ouverte (LinkedIn, WTTJ, HelloWork,
            Indeed, Find My Job), clique sur ce favori pour l&apos;envoyer dans
            ta pile de tri en 1 seconde :
          </p>
          <ol className="list-decimal space-y-1 pl-4 text-xs text-slate-300">
            <li>Clique sur le bouton ci-dessous pour copier le code.</li>
            <li>
              Dans Chrome : <code className="text-cyan-300">Ctrl+Shift+O</code>{" "}
              (ou barre de favoris) -&gt; Ajouter un favori.
            </li>
            <li>
              Nomme-le <strong>Capturer Offre</strong> et colle le code dans le
              champ <strong>URL</strong>.
            </li>
          </ol>
          <button
            type="button"
            onClick={handleCopyBookmarklet}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            {copiedBookmarklet ? (
              <>
                <Check className="h-4 w-4" />
                Code Bookmarklet copié !
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copier le Bookmarklet (lié à {appOrigin})
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
