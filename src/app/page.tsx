"use client";

import React, { useEffect, useState } from "react";
import {
  Radar,
  Sparkles,
  Users,
  Kanban,
  UserCheck,
  Settings,
  HeartPulse,
  Database,
  Layers,
} from "lucide-react";
import AnalyzerTab from "@/components/AnalyzerTab";
import CrmTab from "@/components/CrmTab";
import KasprTab from "@/components/KasprTab";
import OffersTab from "@/components/OffersTab";
import ProfileTab from "@/components/ProfileTab";
import RadarTab from "@/components/RadarTab";
import SettingsTab from "@/components/SettingsTab";
import { DEFAULT_PROFILE } from "@/data/defaults";
import { scoreOfferQuick } from "@/lib/offer-sources";
import {
  DEFAULT_AGGREGATOR_KEYS,
  DEFAULT_FILTER_PREFS,
  loadAggregatorKeys,
  loadCapturedOffers,
  loadDismissedOfferIds,
  loadFilterPrefs,
  loadGeminiKey,
  loadLeads,
  loadProfile,
  saveAggregatorKeys,
  saveCapturedOffers,
  saveDismissedOfferIds,
  saveFilterPrefs,
  saveGeminiKey,
  saveLeads,
  saveProfile,
} from "@/lib/storage";
import {
  AggregatedOffer,
  FilterPreferences,
  JobAggregatorKeys,
  LeadStatus,
  MasterProfile,
  RadarCompany,
  SectorTag,
  TargetLead,
} from "@/types";

type TabId =
  | "offers"
  | "radar"
  | "analyzer"
  | "kaspr"
  | "crm"
  | "profile"
  | "settings";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabId>("offers");
  const [profile, setProfile] = useState<MasterProfile>(DEFAULT_PROFILE);
  const [leads, setLeads] = useState<TargetLead[]>([]);
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [aggregatorKeys, setAggregatorKeys] = useState<JobAggregatorKeys>(
    DEFAULT_AGGREGATOR_KEYS
  );
  const [capturedOffers, setCapturedOffers] = useState<AggregatedOffer[]>([]);
  const [dismissedOfferIds, setDismissedOfferIds] = useState<string[]>([]);
  const [filterPrefs, setFilterPrefs] =
    useState<FilterPreferences>(DEFAULT_FILTER_PREFS);
  const [hydrated, setHydrated] = useState(false);

  const [draftTarget, setDraftTarget] = useState<{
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
  } | null>(null);

  useEffect(() => {
    const loadedProfile = loadProfile();
    setProfile(loadedProfile);
    setLeads(loadLeads());
    setGeminiApiKey(loadGeminiKey());
    setFilterPrefs(loadFilterPrefs());
    setAggregatorKeys(loadAggregatorKeys());
    setDismissedOfferIds(loadDismissedOfferIds());

    const existingCaptured = loadCapturedOffers();
    const params = new URLSearchParams(window.location.search);
    const capTitle = params.get("capture_title");
    const capUrl = params.get("capture_url");
    const capText = params.get("capture_text") || "";

    if (capTitle || capUrl) {
      const scored = scoreOfferQuick(
        {
          title: capTitle || "Offre capturée",
          company: "Offre web capturée",
          description: capText,
        },
        loadedProfile
      );
      const captured: AggregatedOffer = {
        id: `cap-${Date.now()}`,
        source: "capture_web",
        title: capTitle || "Offre capturée",
        company: "Offre capturée (à préciser)",
        location: "PACA",
        department: "83",
        contractType: "Stage / Alternance",
        publishedAt: new Date().toISOString(),
        description: capText,
        url: capUrl || "",
        sectorTag: scored.sectorTag,
        preScore: scored.preScore,
        matchedKeywords: scored.matchedKeywords,
      };
      const updated = [captured, ...existingCaptured];
      setCapturedOffers(updated);
      saveCapturedOffers(updated);
      setActiveTab("offers");
      window.history.replaceState({}, "", window.location.pathname);
    } else {
      setCapturedOffers(existingCaptured);
    }

    setHydrated(true);
  }, []);

  const persistLeads = (next: TargetLead[]) => {
    setLeads(next);
    saveLeads(next);
  };

  const handleSaveProfile = (next: MasterProfile) => {
    setProfile(next);
    saveProfile(next);
  };

  const handleSaveGeminiKey = (key: string) => {
    setGeminiApiKey(key);
    saveGeminiKey(key);
  };

  const handleSaveFilterPrefs = (prefs: FilterPreferences) => {
    setFilterPrefs(prefs);
    saveFilterPrefs(prefs);
  };

  const handleSaveAggregatorKeys = (keys: JobAggregatorKeys) => {
    setAggregatorKeys(keys);
    saveAggregatorKeys(keys);
  };

  const handleDismissOffer = (id: string) => {
    const nextDismissed = Array.from(new Set([...dismissedOfferIds, id]));
    setDismissedOfferIds(nextDismissed);
    saveDismissedOfferIds(nextDismissed);
    if (capturedOffers.some((o) => o.id === id)) {
      const nextCap = capturedOffers.filter((o) => o.id !== id);
      setCapturedOffers(nextCap);
      saveCapturedOffers(nextCap);
    }
  };

  const handleResetDismissed = () => {
    setDismissedOfferIds([]);
    saveDismissedOfferIds([]);
  };

  const handleKeepOfferInCrm = (offer: AggregatedOffer) => {
    handleAddLead({
      companyName: offer.company,
      city: offer.location,
      department: offer.department,
      sectorTag: offer.sectorTag,
      status: "a_cibler",
      roleTitle: offer.title,
      offerUrl: offer.url,
      offerText: offer.description,
      source: "quick_paste",
    });
    handleDismissOffer(offer.id);
    setActiveTab("crm");
  };

  const handleAnalyzeAggregatedOffer = (offer: AggregatedOffer) => {
    setDraftTarget({
      companyName: offer.company,
      city: offer.location,
      department: offer.department,
      roleTitle: offer.title,
      contactName: "",
      contactRole: "",
      contactEmail: "",
      contactLinkedin: "",
      sectorHint: offer.sectorTag,
      offerText: offer.description,
      offerUrl: offer.url,
    });
    handleDismissOffer(offer.id);
    setActiveTab("analyzer");
  };

  const handleAddLead = (
    item: Omit<TargetLead, "id" | "createdAt" | "updatedAt">
  ) => {
    const now = new Date().toISOString();
    const newLead: TargetLead = {
      ...item,
      id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      sentAt: item.status === "envoye" ? now : undefined,
      createdAt: now,
      updatedAt: now,
    };
    persistLeads([newLead, ...leads]);
  };

  const handleAddCompanyToCrm = (company: RadarCompany) => {
    handleAddLead({
      companyName: company.name,
      siren: company.siren,
      city: company.city,
      department: company.department,
      sectorTag: company.sectorTag,
      status: "a_cibler",
      roleTitle: "Stage Data 4 mois (juin-septembre) + option alternance",
      source: company.curated ? "curated_paca" : "radar_paca",
      offerText: company.notes || "",
      contactRole: company.targetRoleHint || "",
    });
    setActiveTab("crm");
  };

  const handleAnalyzeCompany = (company: RadarCompany) => {
    setDraftTarget({
      companyName: company.name,
      city: company.city,
      department: company.department,
      roleTitle: "Stage Data 4 mois (juin-septembre) + option alternance",
      contactName: "",
      contactRole: company.targetRoleHint || "",
      contactEmail: "",
      contactLinkedin: "",
      sectorHint: company.sectorTag,
      offerText: company.notes || "",
      offerUrl: "",
    });
    setActiveTab("analyzer");
  };

  const handleUpdateLeadStatus = (id: string, status: LeadStatus) => {
    const now = new Date().toISOString();
    persistLeads(
      leads.map((l) =>
        l.id === id
          ? {
              ...l,
              status,
              sentAt: status === "envoye" && !l.sentAt ? now : l.sentAt,
              updatedAt: now,
            }
          : l
      )
    );
  };

  const handleDeleteLead = (id: string) => {
    persistLeads(leads.filter((l) => l.id !== id));
  };

  const healthCount = leads.filter(
    (l) => l.sectorTag === "sante_medtech"
  ).length;
  const dataGeneralCount = leads.filter(
    (l) => l.sectorTag === "data_general"
  ).length;
  const interviewsCount = leads.filter((l) => l.status === "entretien").length;

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    {
      id: "offers",
      label: "Offres (Tri Cartes)",
      icon: <Layers className="h-4 w-4" />,
    },
    { id: "radar", label: "Radar PACA", icon: <Radar className="h-4 w-4" /> },
    {
      id: "analyzer",
      label: "Dossier IA & CV",
      icon: <Sparkles className="h-4 w-4" />,
    },
    { id: "kaspr", label: "Kaspr Bridge", icon: <Users className="h-4 w-4" /> },
    {
      id: "crm",
      label: `CRM (${leads.length})`,
      icon: <Kanban className="h-4 w-4" />,
    },
    {
      id: "profile",
      label: "Profil Maître",
      icon: <UserCheck className="h-4 w-4" />,
    },
    {
      id: "settings",
      label: "Réglages / Vercel",
      icon: <Settings className="h-4 w-4" />,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Header Cockpit */}
      <header className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 md:flex-row md:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-white">
              Copilote Stage Data PACA
            </h1>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
              ISEN Toulon · e-Santé & Dispositifs Médicaux
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Stage 4 mois (juin à septembre) + option alternance · Toulon (83),
            Aix-Marseille (13), Nice/Sophia (06) · Copilote Gmail 1 clic
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2">
            <HeartPulse className="h-4 w-4 text-emerald-400" />
            <span className="text-slate-400">Santé/DM :</span>
            <span className="font-bold text-white">
              {hydrated ? healthCount : 0}
            </span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2">
            <Database className="h-4 w-4 text-cyan-400" />
            <span className="text-slate-400">Data Général :</span>
            <span className="font-bold text-white">
              {hydrated ? dataGeneralCount : 0}
            </span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2">
            <span className="text-slate-400">Entretiens :</span>
            <span className="font-bold text-emerald-300">
              {hydrated ? interviewsCount : 0}
            </span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2">
            <span
              className={`h-2 w-2 rounded-full ${
                geminiApiKey ? "bg-emerald-400" : "bg-amber-400"
              }`}
            />
            <span className="text-slate-300">
              {geminiApiKey ? "Gemini actif" : "Mode local (sans clé)"}
            </span>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="mb-6 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === tab.id
                ? "bg-cyan-600 text-white shadow-sm"
                : "border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Main Content */}
      <main>
        {activeTab === "offers" && (
          <OffersTab
            profile={profile}
            aggregatorKeys={aggregatorKeys}
            filterPrefs={filterPrefs}
            capturedOffers={capturedOffers}
            dismissedOfferIds={dismissedOfferIds}
            onDismissOffer={handleDismissOffer}
            onResetDismissed={handleResetDismissed}
            onKeepInCrm={handleKeepOfferInCrm}
            onAnalyzeOffer={handleAnalyzeAggregatedOffer}
            onOpenSettings={() => setActiveTab("settings")}
          />
        )}

        {activeTab === "radar" && (
          <RadarTab
            filterPrefs={filterPrefs}
            onAddCompanyToCrm={handleAddCompanyToCrm}
            onAnalyzeCompany={handleAnalyzeCompany}
          />
        )}

        {activeTab === "analyzer" && (
          <AnalyzerTab
            profile={profile}
            geminiApiKey={geminiApiKey}
            filterPrefs={filterPrefs}
            draftTarget={draftTarget}
            onSaveLead={handleAddLead}
          />
        )}

        {activeTab === "kaspr" && (
          <KasprTab
            onImportLeads={(items) => {
              const now = new Date().toISOString();
              const created: TargetLead[] = items.map((item, i) => ({
                ...item,
                id: `kaspr-${Date.now()}-${i}`,
                createdAt: now,
                updatedAt: now,
              }));
              persistLeads([...created, ...leads]);
            }}
            onAnalyzeContact={(c) => {
              setDraftTarget({
                companyName: c.companyName,
                city: "Toulon",
                department: "83",
                roleTitle:
                  "Stage Data 4 mois (juin-septembre) + option alternance",
                contactName: c.contactName,
                contactRole: c.contactRole,
                contactEmail: c.contactEmail,
                contactLinkedin: c.contactLinkedin,
                offerText: "",
                offerUrl: "",
              });
              setActiveTab("analyzer");
            }}
          />
        )}

        {activeTab === "crm" && (
          <CrmTab
            leads={leads}
            onUpdateStatus={handleUpdateLeadStatus}
            onDeleteLead={handleDeleteLead}
            onOpenAnalyzer={(lead) => {
              setDraftTarget({
                companyName: lead.companyName,
                city: lead.city,
                department: lead.department,
                roleTitle: lead.roleTitle,
                contactName: lead.contactName || "",
                contactRole: lead.contactRole || "",
                contactEmail: lead.contactEmail || "",
                contactLinkedin: lead.contactLinkedin || "",
                sectorHint: lead.sectorTag,
                offerText: lead.offerText || "",
                offerUrl: lead.offerUrl || "",
              });
              setActiveTab("analyzer");
            }}
          />
        )}

        {activeTab === "profile" && (
          <ProfileTab profile={profile} onSaveProfile={handleSaveProfile} />
        )}

        {activeTab === "settings" && (
          <SettingsTab
            geminiApiKey={geminiApiKey}
            onSaveGeminiKey={handleSaveGeminiKey}
            aggregatorKeys={aggregatorKeys}
            onSaveAggregatorKeys={handleSaveAggregatorKeys}
            filterPrefs={filterPrefs}
            onSaveFilterPrefs={handleSaveFilterPrefs}
            profile={profile}
            leads={leads}
            onImportBackup={(data) => {
              if (data.profile) handleSaveProfile(data.profile);
              if (Array.isArray(data.leads)) persistLeads(data.leads);
            }}
          />
        )}
      </main>
    </div>
  );
}
