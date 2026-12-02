export type SectorTag = "sante_medtech" | "data_general";

export type ZonePaca =
  | "Toulon / Var (83)"
  | "Aix / Marseille (13)"
  | "Nice / Sophia Antipolis (06)"
  | "Autre PACA";

export type LeadStatus =
  | "a_cibler"
  | "brouillon_pret"
  | "envoye"
  | "relance_j5"
  | "relance_j12"
  | "entretien";

export type OptimizationLevel = "fidele" | "optimise" | "maximal";

export type EmailTone = "humain_engage" | "coup_de_coeur" | "direct_tech";

export interface ProfileExperience {
  id: string;
  title: string;
  organization: string;
  period: string;
  bullets: string[];
}

export interface ProfileEducation {
  id: string;
  degree: string;
  school: string;
  period: string;
  details: string;
}

export interface MasterProfile {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  city: string;
  linkedinUrl: string;
  githubUrl: string;
  school: string;
  specialty: string;
  targetAvailability: string;
  summary: string;
  personalStory?: string;
  skillsData: string[];
  skillsHealth: string[];
  experiences: ProfileExperience[];
  education: ProfileEducation[];
}

export interface GeneratedKit {
  score: number;
  sectorTag: SectorTag;
  rationale: string;
  matchingSkills: string[];
  missingSkills: string[];
  adaptedSummary: string;
  adaptedBullets: string[];
  emailSubject: string;
  emailBody: string;
  linkedinPitch: string;
  followupJ5: string;
  followupJ12: string;
}

export interface TargetLead {
  id: string;
  companyName: string;
  siren?: string;
  city: string;
  department: string;
  sectorTag: SectorTag;
  status: LeadStatus;
  roleTitle: string;
  offerUrl?: string;
  offerText?: string;
  contactName?: string;
  contactRole?: string;
  contactEmail?: string;
  contactLinkedin?: string;
  source?: "radar_paca" | "curated_paca" | "kaspr" | "quick_paste";
  kit?: GeneratedKit;
  sentAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RadarCompany {
  id: string;
  siren: string;
  name: string;
  city: string;
  postalCode: string;
  department: string;
  nafCode: string;
  nafLabel: string;
  headcountLabel: string;
  sectorTag: SectorTag;
  suggestedDomain: string;
  notes?: string;
  curated?: boolean;
  targetRoleHint?: string;
  requiresClearance?: boolean;
}

export interface FilterPreferences {
  excludeRestrictedSectors: boolean;
  excludedKeywords: string[];
}

export type OfferSource =
  | "ats_public"
  | "adzuna"
  | "france_travail"
  | "la_bonne_alternance"
  | "capture_web";

export type OfferLevelTag = "stage" | "alternance" | "junior" | "autre";

export interface OfferCompanyInfo {
  sector: string;
  size: string;
  pacaPresence: string;
  website?: string;
  about: string;
}

export interface AggregatedOffer {
  id: string;
  source: OfferSource;
  title: string;
  company: string;
  location: string;
  department: string;
  contractType: string;
  publishedAt: string;
  description: string;
  url: string;
  sectorTag: SectorTag;
  levelTag?: OfferLevelTag;
  preScore: number;
  matchedKeywords: string[];
  companyInfo?: OfferCompanyInfo;
}

export interface JobAggregatorKeys {
  adzunaAppId: string;
  adzunaAppKey: string;
  ftClientId: string;
  ftClientSecret: string;
  lbaApiKey: string;
}

export interface MxCheckResult {
  domain: string;
  valid: boolean;
  provider: string;
  records: { exchange: string; priority: number }[];
  error?: string;
}

export type ContactAuthority = "decideur" | "operationnel" | "non_decideur";

export interface ParsedKasprContact {
  firstName: string;
  lastName: string;
  fullName: string;
  jobTitle: string;
  company: string;
  email: string;
  linkedinUrl: string;
  authority?: ContactAuthority;
}
