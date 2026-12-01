import { DEFAULT_PROFILE } from "@/data/defaults";
import { MasterProfile, TargetLead } from "@/types";

const PROFILE_KEY = "copilot_stage_data_profile_v1";
const LEADS_KEY = "copilot_stage_data_leads_v1";
const GEMINI_KEY = "copilot_stage_data_gemini_key_v1";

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
