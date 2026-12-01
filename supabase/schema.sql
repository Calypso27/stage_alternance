-- Schema PostgreSQL pret pour une migration future vers Supabase Free Tier (region EU)
-- Actuellement l'application stocke ses donnees dans le navigateur (localStorage) pour fonctionner sans configuration.

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  city text,
  linkedin_url text,
  github_url text,
  school text not null,
  specialty text not null,
  target_availability text not null,
  summary text,
  skills_data jsonb default '[]'::jsonb,
  skills_health jsonb default '[]'::jsonb,
  experiences jsonb default '[]'::jsonb,
  education jsonb default '[]'::jsonb,
  updated_at timestamptz default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  company_name text not null,
  siren text,
  city text,
  department text,
  sector_tag text check (sector_tag in ('sante_medtech', 'data_general')) not null,
  status text check (status in ('a_cibler', 'brouillon_pret', 'envoye', 'relance_j5', 'relance_j12', 'entretien')) not null default 'a_cibler',
  role_title text,
  offer_url text,
  offer_text text,
  contact_name text,
  contact_role text,
  contact_email text,
  contact_linkedin text,
  score integer,
  email_subject text,
  email_body text,
  linkedin_pitch text,
  followup_j5 text,
  followup_j12 text,
  adapted_summary text,
  adapted_bullets jsonb default '[]'::jsonb,
  sent_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
