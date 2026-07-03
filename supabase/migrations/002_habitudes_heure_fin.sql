-- Migration 002 — Heure de fin optionnelle pour les habitudes
-- Source : docs/stories/8.story.md §1
--
-- Permet aux habitudes planifiées de définir une plage horaire
-- (heure_planifiee = début, heure_fin = fin) et de s'afficher comme un
-- bloc de durée dans la timeline, au même titre que les tâches.

alter table habitudes
  add column heure_fin time;
