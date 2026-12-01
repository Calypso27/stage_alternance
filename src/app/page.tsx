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
} from "lucide-react";
import AnalyzerTab from "@/components/AnalyzerTab";
import CrmTab from "@/components/CrmTab";
import KasprTab from "@/components/KasprTab";
import ProfileTab from "@/components/ProfileTab";
import RadarTab from "@/components/RadarTab";
import SettingsTab from "@/components/SettingsTab";
import { DEFAULT_PROFILE } from "@/data/defaults";
import {
  DEFAULT_FILTER_PREFS,
  loadFilterPrefs,
  loadGeminiKey,
  loadLeads,
  loadProfile,
  saveFilterPrefs,
  saveGeminiKey,
  saveLeads,
  saveProfile,
} from "@/lib/storage";
import {
  FilterPreferences,
  LeadStatus,
  MasterProfile,
  RadarCompany,
  SectorTag,
  TargetLead,
} from "@/types";

type TabId = "radar" | "analyzer" | "kaspr" | "crm" | "profile" | "settings";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabId>("radar");
  const [profile, setProfile] = useState<MasterProfile>(DEFAULT_PROFILE);
  const [leads, setLeads] = useState<TargetLead[]>([]);
  const [geminiApiKey, setGeminiApiKey] = useState("");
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
    setProfile(loadProfile());
    setLeads(loadLeads());
    setGeminiApiKey(loadGeminiKey());
    setFilterPrefs(loadFilterPrefs());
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
