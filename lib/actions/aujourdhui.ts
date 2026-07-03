"use server";

import { addDays, endOfDay, getDay, getISODay, startOfDay } from "date-fns";

import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { Habitude, Tache } from "@/lib/supabase/types";

export type TacheDuJour = Tache & { objectif_nom: string };
export type HabitudeDuJour = Habitude & { objectif_nom: string };

/**
 * Carte id -> nom d'Objectif. On agrège côté JS plutôt qu'avec un embed
 * PostgREST pour rester simple et entièrement typé (volume faible, MVP).
 */
async function getObjectifNoms(): Promise<Map<string, string>> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase.from("objectifs").select("id, nom");
  if (error) {
    throw new Error(`Lecture des objectifs impossible : ${error.message}`);
  }
  return new Map(data.map((o) => [o.id, o.nom]));
}

/**
 * Tâches (et rendez-vous) dont `date_heure` tombe le jour donné, tous
 * Objectifs confondus. La fenêtre est calculée dans le fuseau du serveur
 * (`startOfDay`/`endOfDay`) — suffisant pour le MVP mono-utilisateur.
 */
export async function getTachesDuJour(date: Date): Promise<TacheDuJour[]> {
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from("taches")
    .select()
    .gte("date_heure", startOfDay(date).toISOString())
    .lte("date_heure", endOfDay(date).toISOString())
    .order("date_heure", { ascending: true });

  if (error) {
    throw new Error(`Lecture des tâches du jour impossible : ${error.message}`);
  }

  const noms = await getObjectifNoms();
  return data.map((t) => ({
    ...t,
    objectif_nom: noms.get(t.objectif_id) ?? "Objectif",
  }));
}

/**
 * Habitudes dont la récurrence s'applique au jour donné :
 * - `quotidienne`        : toujours
 * - `hebdomadaire`       : si le jour de la semaine == celui de la création
 * - `jours_personnalises`: si le jour ISO (1=lundi … 7=dimanche) est listé
 */
export async function getHabitudesDuJour(
  date: Date,
): Promise<HabitudeDuJour[]> {
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from("habitudes")
    .select()
    .order("heure_planifiee", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(
      `Lecture des habitudes du jour impossible : ${error.message}`,
    );
  }

  const jourSemaine = getDay(date);
  const jourIso = getISODay(date);

  const applicables = data.filter((h) => {
    if (h.recurrence === "quotidienne") return true;
    if (h.recurrence === "hebdomadaire") {
      return getDay(new Date(h.created_at)) === jourSemaine;
    }
    if (h.recurrence === "jours_personnalises") {
      return (h.jours_personnalises ?? []).includes(jourIso);
    }
    return false;
  });

  const noms = await getObjectifNoms();
  return applicables.map((h) => ({
    ...h,
    objectif_nom: noms.get(h.objectif_id) ?? "Objectif",
  }));
}

/**
 * Ids des Habitudes ayant au moins une entrée `tracking` aujourd'hui
 * (date UTC, cohérente avec le `current_date` posé à la complétion).
 * Sert à afficher l'état "fait aujourd'hui" dans la vue.
 */
export async function getHabitudeCompletionsDuJour(
  date?: string,
): Promise<Set<string>> {
  const supabase = getSupabaseServerClient();
  const jour = date ?? new Date().toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from("tracking")
    .select("source_id")
    .eq("source_type", "habitude")
    .eq("date", jour);

  if (error) {
    throw new Error(
      `Lecture des complétions du jour impossible : ${error.message}`,
    );
  }

  return new Set(data.map((row) => row.source_id));
}

/**
 * Rendez-vous (tâches `type = rendez_vous`) planifiés le lendemain du jour
 * de référence (par défaut : aujourd'hui).
 */
export async function getRendezVousDemain(from?: Date): Promise<TacheDuJour[]> {
  const supabase = getSupabaseServerClient();
  const demain = addDays(from ?? new Date(), 1);

  const { data, error } = await supabase
    .from("taches")
    .select()
    .eq("type", "rendez_vous")
    .gte("date_heure", startOfDay(demain).toISOString())
    .lte("date_heure", endOfDay(demain).toISOString())
    .order("date_heure", { ascending: true });

  if (error) {
    throw new Error(
      `Lecture des rendez-vous de demain impossible : ${error.message}`,
    );
  }

  const noms = await getObjectifNoms();
  return data.map((t) => ({
    ...t,
    objectif_nom: noms.get(t.objectif_id) ?? "Objectif",
  }));
}
