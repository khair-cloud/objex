-- Migration 001 — Schéma initial
-- Source : docs/architecture.md §2 « Schéma de base de données »
--
-- Row Level Security : laissée DÉSACTIVÉE sur toutes les tables (cf. §1 et §2).
-- La protection se fait au niveau du middleware Next.js, jamais de la base.
-- Tous les accès passent par le serveur avec la clé service_role.

create table objectifs (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  description text,
  but text,
  leviers text[] default '{}',
  date_creation timestamptz not null default now(),
  date_fin date,
  statut text not null default 'actif' check (statut in ('actif','archive')),
  created_at timestamptz not null default now()
);

create table taches (
  id uuid primary key default gen_random_uuid(),
  objectif_id uuid not null references objectifs(id) on delete cascade,
  titre text not null,
  description text,
  type text not null default 'tache' check (type in ('tache','rendez_vous')),
  date_heure timestamptz,
  statut text not null default 'a_faire' check (statut in ('a_faire','fait')),
  date_completion timestamptz,
  created_at timestamptz not null default now()
);
create index on taches (objectif_id);
create index on taches (date_heure);

create table habitudes (
  id uuid primary key default gen_random_uuid(),
  objectif_id uuid not null references objectifs(id) on delete cascade,
  titre text not null,
  recurrence text not null check (recurrence in ('quotidienne','hebdomadaire','jours_personnalises')),
  jours_personnalises int[],
  type_suivi text not null check (type_suivi in ('binaire','valeur')),
  unite text,
  heure_planifiee time,
  created_at timestamptz not null default now()
);
create index on habitudes (objectif_id);

create table tracking (
  id uuid primary key default gen_random_uuid(),
  source_type text not null check (source_type in ('tache','habitude')),
  source_id uuid not null,
  date date not null default current_date,
  valeur numeric,
  created_at timestamptz not null default now()
);
create index on tracking (source_type, source_id);
create index on tracking (date);

create table notes (
  id uuid primary key default gen_random_uuid(),
  objectif_id uuid not null references objectifs(id) on delete cascade,
  type text not null check (type in ('processus','documentation','idee','apprentissage','reference')),
  contenu text not null,
  date date not null default current_date,
  created_at timestamptz not null default now()
);
create index on notes (objectif_id);

create table feedbacks (
  id uuid primary key default gen_random_uuid(),
  objectif_id uuid not null references objectifs(id) on delete cascade,
  semaine_du date not null,
  stats_snapshot jsonb,
  quoi_a_marche text,
  quoi_a_pas_marche text,
  quoi_jai_appris text,
  quoi_ameliorer text,
  quoi_arreter text,
  created_at timestamptz not null default now()
);
create index on feedbacks (objectif_id);
