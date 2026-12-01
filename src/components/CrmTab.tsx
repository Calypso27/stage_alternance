"use client";

import React, { useState } from "react";
import {
  Mail,
  Trash2,
  Sparkles,
  Copy,
  AlertCircle,
  HeartPulse,
  Database,
} from "lucide-react";
import { buildGmailComposeUrl } from "@/lib/email-utils";
import { LeadStatus, SectorTag, TargetLead } from "@/types";

interface CrmTabProps {
  leads: TargetLead[];
  onUpdateStatus: (id: string, status: LeadStatus) => void;
  onDeleteLead: (id: string) => void;
  onOpenAnalyzer: (lead: TargetLead) => void;
}

const STATUS_COLUMNS: { id: LeadStatus; label: string }[] = [
  { id: "a_cibler", label: "À cibler" },
  { id: "brouillon_pret", label: "Brouillon prêt" },
  { id: "envoye", label: "Envoyé" },
  { id: "relance_j5", label: "Relance J+5" },
  { id: "relance_j12", label: "Relance J+12" },
  { id: "entretien", label: "Entretien" },
];

function daysSince(iso?: string): number {
  if (!iso) return 0;
  const diff = Date.now() - new Date(iso).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export default function CrmTab({
  leads,
  onUpdateStatus,
  onDeleteLead,
  onOpenAnalyzer,
}: CrmTabProps) {
  const [sectorFilter, setSectorFilter] = useState<"all" | SectorTag>("all");
  const [deptFilter, setDeptFilter] = useState<string>("all");

  const filtered = leads.filter((l) => {
    const matchSec = sectorFilter === "all" || l.sectorTag === sectorFilter;
    const matchDep = deptFilter === "all" || l.department === deptFilter;
    return matchSec && matchDep;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Kanban & Radar de Relances ({filtered.length} cibles)
          </h2>
          <p className="text-xs text-slate-400">
            En stage/alternance, une grande partie des réponses arrive après la
            relance J+5. Les cartes envoyées depuis +5 jours affichent une
            alerte.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={sectorFilter}
            onChange={(e) =>
              setSectorFilter(e.target.value as "all" | SectorTag)
            }
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
          >
            <option value="all">Tous secteurs (Santé + Data)</option>
            <option value="sante_medtech">Data Santé & Dispositifs Médicaux</option>
            <option value="data_general">Data Général / Industrie / IT</option>
          </select>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
          >
            <option value="all">Tous départements PACA</option>
            <option value="83">83 - Toulon / Var</option>
            <option value="13">13 - Aix / Marseille</option>
            <option value="06">06 - Nice / Sophia</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-10 text-center text-sm text-slate-400">
          Aucune candidature enregistrée pour ce filtre. Utilise le Radar PACA,
          Kaspr Bridge ou l&apos;Analyseur pour ajouter tes cibles.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((lead) => {
            const isHealth = lead.sectorTag === "sante_medtech";
            const sentDays = daysSince(lead.sentAt);
            const needsFollowup = lead.status === "envoye" && sentDays >= 5;

            return (
              <div
                key={lead.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/80 p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {isHealth ? (
                        <HeartPulse className="h-4 w-4 shrink-0 text-emerald-400" />
                      ) : (
                        <Database className="h-4 w-4 shrink-0 text-cyan-400" />
                      )}
                      <h3 className="text-sm font-semibold text-white">
                        {lead.companyName}
                      </h3>
                    </div>
                    {lead.kit?.score !== undefined && (
                      <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-xs font-bold text-cyan-300">
                        {lead.kit.score}/100
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-slate-400">
                    {lead.city} ({lead.department}) · {lead.roleTitle}
                  </p>

                  {(lead.contactName || lead.contactEmail) && (
                    <p className="mt-1.5 text-xs text-slate-300">
                      Contact : {lead.contactName || "Non précisé"}{" "}
                      {lead.contactEmail ? `(${lead.contactEmail})` : ""}
                    </p>
                  )}

                  {needsFollowup && (
                    <div className="mt-2 inline-flex items-center gap-1 rounded bg-amber-500/15 px-2 py-0.5 text-[11px] text-amber-300">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Envoyé il y a {sentDays}j - Relance recommandée
                    </div>
                  )}
                </div>

                <div className="mt-3 space-y-2 border-t border-slate-800 pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={lead.status}
                      onChange={(e) =>
                        onUpdateStatus(lead.id, e.target.value as LeadStatus)
                      }
                      className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                    >
                      {STATUS_COLUMNS.map((col) => (
                        <option key={col.id} value={col.id}>
                          {col.label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => onDeleteLead(lead.id)}
                      className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:border-red-800 hover:text-red-400"
                      title="Supprimer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenAnalyzer(lead)}
                      className="inline-flex items-center gap-1 rounded bg-slate-800 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-700"
                    >
                      <Sparkles className="h-3 w-3 text-cyan-400" />
                      Ouvrir dossier
                    </button>

                    {lead.kit && (
                      <>
                        <a
                          href={buildGmailComposeUrl({
                            to: lead.contactEmail,
                            subject: lead.kit.emailSubject,
                            body:
                              lead.status === "envoye" ||
                              lead.status === "relance_j5"
                                ? lead.kit.followupJ5
                                : lead.kit.emailBody,
                          })}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded bg-blue-600/90 px-2.5 py-1 text-xs text-white hover:bg-blue-500"
                        >
                          <Mail className="h-3 w-3" />
                          Gmail
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            navigator.clipboard.writeText(
                              lead.kit!.linkedinPitch
                            )
                          }
                          className="inline-flex items-center gap-1 rounded border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:border-slate-500"
                        >
                          <Copy className="h-3 w-3" />
                          Pitch
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
