"use client";

import React, { useState } from "react";
import { FileDown, Save, RotateCcw } from "lucide-react";
import { DEFAULT_PROFILE } from "@/data/defaults";
import { MasterProfile } from "@/types";

interface ProfileTabProps {
  profile: MasterProfile;
  onSaveProfile: (p: MasterProfile) => void;
}

export default function ProfileTab({
  profile,
  onSaveProfile,
}: ProfileTabProps) {
  const [draft, setDraft] = useState<MasterProfile>(profile);
  const [savedMsg, setSavedMsg] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(draft);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

  const handleDownloadBasePdf = async () => {
    setPdfLoading(true);
    try {
      const res = await fetch("/api/cv-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: draft }),
      });
      if (!res.ok) return;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "CV_Base_Data_eSante.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="space-y-5 rounded-xl border border-slate-800 bg-slate-900/70 p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Profil Maître (Source de vérité unique)
          </h2>
          <p className="text-xs text-slate-400">
            Toutes les générations Gemini et tes CV PDF ATS partent de ces
            informations exactes (aucune expérience inventée).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadBasePdf}
            disabled={pdfLoading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-white hover:border-emerald-500"
          >
            <FileDown className="h-4 w-4 text-emerald-400" />
            {pdfLoading ? "Export..." : "Tester mon CV PDF de base"}
          </button>
          <button
            type="button"
            onClick={() => setDraft(DEFAULT_PROFILE)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-300 hover:border-slate-500"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Réinitialiser
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-500"
          >
            <Save className="h-4 w-4" />
            Enregistrer le profil
          </button>
        </div>
      </div>

      {savedMsg && (
        <p className="rounded-lg border border-emerald-800/60 bg-emerald-950/40 px-3 py-2 text-xs text-emerald-300">
          Profil Maître sauvegardé localement.
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs text-slate-400">
            Nom complet
          </label>
          <input
            type="text"
            value={draft.fullName}
            onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-400">
            Titre / Accroche CV
          </label>
          <input
            type="text"
            value={draft.headline}
            onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-400">Email</label>
          <input
            type="email"
            value={draft.email}
            onChange={(e) => setDraft({ ...draft, email: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-400">Téléphone</label>
          <input
            type="text"
            value={draft.phone}
            onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-400">
            École & Spécialité
          </label>
          <input
            type="text"
            value={draft.school}
            onChange={(e) => setDraft({ ...draft, school: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-400">
            Disponibilité cible
          </label>
          <input
            type="text"
            value={draft.targetAvailability}
            onChange={(e) =>
              setDraft({ ...draft, targetAvailability: e.target.value })
            }
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs text-slate-400">
          Résumé de base (CV)
        </label>
        <textarea
          rows={3}
          value={draft.summary}
          onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs text-emerald-300">
          Mon histoire &amp; ce qui m&apos;anime (utilisé dans tes mails pour
          parler avec le coeur)
        </label>
        <textarea
          rows={3}
          value={draft.personalStory || ""}
          onChange={(e) =>
            setDraft({ ...draft, personalStory: e.target.value })
          }
          placeholder="Explique avec tes mots ton parcours (Data -> e-Santé ISEN Toulon), pourquoi tu as choisi ce domaine et ce qui te donne envie..."
          className="w-full rounded-lg border border-emerald-900/60 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs text-slate-400">
            Compétences Data (1 par ligne)
          </label>
          <textarea
            rows={5}
            value={draft.skillsData.join("\n")}
            onChange={(e) =>
              setDraft({
                ...draft,
                skillsData: e.target.value
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-400">
            Compétences e-Santé & Dispositifs Médicaux (1 par ligne)
          </label>
          <textarea
            rows={5}
            value={draft.skillsHealth.join("\n")}
            onChange={(e) =>
              setDraft({
                ...draft,
                skillsHealth: e.target.value
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
        </div>
      </div>
    </form>
  );
}
