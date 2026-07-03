-- Migration 003 — Time blocking manuel
-- Source : docs/stories/8.story.md §3
--
-- Blocs de temps libres posés directement sur la vue « Aujourd'hui »,
-- indépendants des tâches et habitudes. L'objectif est optionnel : si
-- l'objectif est supprimé, le bloc est conservé (objectif_id -> null).

create table time_blocks (
  id uuid primary key default gen_random_uuid(),
  objectif_id uuid references objectifs(id) on delete set null,
  titre text not null,
  date date not null,
  heure_debut time not null,
  heure_fin time not null,
  created_at timestamptz not null default now()
);
create index on time_blocks (date);
