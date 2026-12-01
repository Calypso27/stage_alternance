import { DEFAULT_PROFILE } from "@/data/defaults";
import { FilterPreferences, MasterProfile, TargetLead } from "@/types";

const PROFILE_KEY = "copilot_stage_data_profile_v1";
const LEADS_KEY = "copilot_stage_data_leads_v1";
const GEMINI_KEY = "copilot_stage_data_gemini_key_v1";
const FILTER_PREFS_KEY = "copilot_stage_data_filter_prefs_v1";

export const DEFAULT_FILTER_PREFS: FilterPreferences = {
  excludeRestrictedSectors: true,
  excludedKeywords: [],
};

export function loadProfile(): MasterProfile {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: MasterProfile): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function loadLeads(): TargetLead[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LEADS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLeads(leads: TargetLead[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LEADS_KEY, JSON.stringify(leads));
}

export function loadGeminiKey(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(GEMINI_KEY) || "";
}

export function saveGeminiKey(key: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(GEMINI_KEY, key.trim());
}

export function loadFilterPrefs(): FilterPreferences {
  if (typeof window === "undefined") return DEFAULT_FILTER_PREFS;
  try {
    const raw = window.localStorage.getItem(FILTER_PREFS_KEY);
    if (!raw) return DEFAULT_FILTER_PREFS;
    const parsed = JSON.parse(raw);
    return {
      excludeRestrictedSectors:
        typeof parsed.excludeRestrictedSectors === "boolean"
          ? parsed.excludeRestrictedSectors
          : true,
      excludedKeywords: Array.isArray(parsed.excludedKeywords)
        ? parsed.excludedKeywords.map(String)
        : [],
    };
  } catch {
    return DEFAULT_FILTER_PREFS;
  }
}

export function saveFilterPrefs(prefs: FilterPreferences): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(FILTER_PREFS_KEY, JSON.stringify(prefs));
}
