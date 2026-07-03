"use server";

import { revalidatePath } from "next/cache";

import { getSupabaseServerClient } from "@/lib/supabase/server";
import type {
  Habitude,
  RecurrenceHabitude,
  TypeSuiviHabitude,
} from "@/lib/supabase/types";

export interface CreateHabitudeInput {
  titre: string;
  recurrence: RecurrenceHabitude;
  type_suivi: TypeSuiviHabitude;
  unite?: string | null;
  heure_planifiee?: string | null;
  heure_fin?: string | null;
  jours_personnalises?: number[] | null;
}

export type UpdateHabitudeInput = Partial<CreateHabitudeInput>;

function revalidateObjectif(objectifId: string) {
  revalidatePath(`/objectifs/${objectifId}`);
  revalidatePath("/"); // vue "Aujourd'hui"
}

/** Crée une Habitude rattachée à un Objectif. */
export async function createHabitude(
  objectifId: string,
  input: CreateHabitudeInput,
): Promise<Habitude> {
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from("habitudes")
    .insert({
      objectif_id: objectifId,
      titre: input.titre,
      recurrence: input.recurrence,
      type_suivi: input.type_suivi,
      unite: input.unite ?? null,
      heure_planifiee: input.heure_planifiee ?? null,
      heure_fin: input.heure_fin ?? null,
      jours_personnalises: input.jours_personnalises ?? null,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Création de l'habitude impossible : ${error.message}`);
  }

  revalidateObjectif(objectifId);
  return data;
}

/** Met à jour les champs fournis d'une Habitude. */
export async function updateHabitude(
  id: string,
  input: UpdateHabitudeInput,
): Promise<Habitude> {
  const supabase = getSupabaseServerClient();

  const patch: UpdateHabitudeInput = {};
  if (input.titre !== undefined) patch.titre = input.titre;
  if (input.recurrence !== undefined) patch.recurrence = input.recurrence;
  if (input.type_suivi !== undefined) patch.type_suivi = input.type_suivi;
  if (input.unite !== undefined) patch.unite = input.unite;
  if (input.heure_planifiee !== undefined)
    patch.heure_planifiee = input.heure_planifiee;
  if (input.heure_fin !== undefined) patch.heure_fin = input.heure_fin;
  if (input.jours_personnalises !== undefined)
    patch.jours_personnalises = input.jours_personnalises;

  const { data, error } = await supabase
    .from("habitudes")
    .update(patch)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(`Mise à jour de l'habitude impossible : ${error.message}`);
  }

  revalidateObjectif(data.objectif_id);
  return data;
}

/** Supprime une Habitude. */
export async function deleteHabitude(id: string): Promise<void> {
  const supabase = getSupabaseServerClient();

  const { data: habitude, error: getError } = await supabase
    .from("habitudes")
    .select("objectif_id")
    .eq("id", id)
    .maybeSingle();

  if (getError) {
    throw new Error(`Lecture de l'habitude impossible : ${getError.message}`);
  }

  const { error } = await supabase.from("habitudes").delete().eq("id", id);

  if (error) {
    throw new Error(`Suppression de l'habitude impossible : ${error.message}`);
  }

  if (habitude) {
    revalidateObjectif(habitude.objectif_id);
  }
}

/**
 * Enregistre une complétion d'Habitude pour aujourd'hui dans `tracking`
 * (PRD §3.4). `valeur` est fournie pour les habitudes de type `valeur`.
 */
export async function completerHabitude(
  id: string,
  valeur?: number | null,
): Promise<void> {
  const supabase = getSupabaseServerClient();

  const { data: habitude, error: getError } = await supabase
    .from("habitudes")
    .select("objectif_id")
    .eq("id", id)
    .maybeSingle();

  if (getError) {
    throw new Error(`Lecture de l'habitude impossible : ${getError.message}`);
  }
  if (!habitude) {
    throw new Error("Habitude introuvable.");
  }

  const { error } = await supabase.from("tracking").insert({
    source_type: "habitude",
    source_id: id,
    valeur: valeur ?? null,
  });

  if (error) {
    throw new Error(
      `Enregistrement du tracking impossible : ${error.message}`,
    );
  }

  revalidateObjectif(habitude.objectif_id);
}

/**
 * Annule la (les) complétion(s) d'une Habitude pour un jour donné : supprime
 * les lignes `tracking` correspondantes. `date` au format `YYYY-MM-DD`
 * (par défaut : aujourd'hui, aligné sur `current_date` UTC utilisé à l'insert).
 */
export async function annulerCompletionHabitude(
  id: string,
  date?: string,
): Promise<void> {
  const supabase = getSupabaseServerClient();
  const jour = date ?? new Date().toISOString().slice(0, 10);

  const { data: habitude, error: getError } = await supabase
    .from("habitudes")
    .select("objectif_id")
    .eq("id", id)
    .maybeSingle();

  if (getError) {
    throw new Error(`Lecture de l'habitude impossible : ${getError.message}`);
  }

  const { error } = await supabase
    .from("tracking")
    .delete()
    .eq("source_type", "habitude")
    .eq("source_id", id)
    .eq("date", jour);

  if (error) {
    throw new Error(
      `Annulation de la complétion impossible : ${error.message}`,
    );
  }

  if (habitude) {
    revalidateObjectif(habitude.objectif_id);
  }
}

/** Liste les Habitudes d'un Objectif (par heure planifiée puis création). */
export async function getHabitudesByObjectif(
  objectifId: string,
): Promise<Habitude[]> {
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from("habitudes")
    .select()
    .eq("objectif_id", objectifId)
    .order("heure_planifiee", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Lecture des habitudes impossible : ${error.message}`);
  }

  return data;
}
