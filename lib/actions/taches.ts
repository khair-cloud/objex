"use server";

import { revalidatePath } from "next/cache";

import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { Tache, TypeTache } from "@/lib/supabase/types";

export interface CreateTacheInput {
  titre: string;
  description?: string | null;
  type?: TypeTache;
  date_heure?: string | null;
}

export type UpdateTacheInput = Partial<CreateTacheInput>;

function revalidateObjectif(objectifId: string) {
  revalidatePath(`/objectifs/${objectifId}`);
  revalidatePath("/"); // vue "Aujourd'hui"
}

/** Crée une Tâche rattachée à un Objectif. */
export async function createTache(
  objectifId: string,
  input: CreateTacheInput,
): Promise<Tache> {
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from("taches")
    .insert({
      objectif_id: objectifId,
      titre: input.titre,
      description: input.description ?? null,
      type: input.type ?? "tache",
      date_heure: input.date_heure ?? null,
      date_completion: null,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Création de la tâche impossible : ${error.message}`);
  }

  revalidateObjectif(objectifId);
  return data;
}

/** Met à jour les champs fournis d'une Tâche. */
export async function updateTache(
  id: string,
  input: UpdateTacheInput,
): Promise<Tache> {
  const supabase = getSupabaseServerClient();

  const patch: UpdateTacheInput = {};
  if (input.titre !== undefined) patch.titre = input.titre;
  if (input.description !== undefined) patch.description = input.description;
  if (input.type !== undefined) patch.type = input.type;
  if (input.date_heure !== undefined) patch.date_heure = input.date_heure;

  const { data, error } = await supabase
    .from("taches")
    .update(patch)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(`Mise à jour de la tâche impossible : ${error.message}`);
  }

  revalidateObjectif(data.objectif_id);
  return data;
}

/**
 * Marque une Tâche comme faite et crée l'entrée de tracking correspondante
 * (PRD §3.4). Idempotent : si la tâche est déjà faite, aucune nouvelle ligne
 * de tracking n'est créée (évite les doublons).
 *
 * Note : les deux écritures (taches puis tracking) ne sont pas atomiques au
 * sens transactionnel — choix assumé pour le MVP (mono-utilisateur, faible
 * volume). À migrer vers une fonction Postgres si besoin de garanties fortes.
 */
export async function completerTache(id: string): Promise<void> {
  const supabase = getSupabaseServerClient();

  const { data: tache, error: getError } = await supabase
    .from("taches")
    .select("id, objectif_id, statut")
    .eq("id", id)
    .maybeSingle();

  if (getError) {
    throw new Error(`Lecture de la tâche impossible : ${getError.message}`);
  }
  if (!tache) {
    throw new Error("Tâche introuvable.");
  }

  if (tache.statut === "a_faire") {
    const { error: updateError } = await supabase
      .from("taches")
      .update({ statut: "fait", date_completion: new Date().toISOString() })
      .eq("id", id);

    if (updateError) {
      throw new Error(
        `Complétion de la tâche impossible : ${updateError.message}`,
      );
    }

    const { error: trackingError } = await supabase.from("tracking").insert({
      source_type: "tache",
      source_id: id,
      valeur: null,
    });

    if (trackingError) {
      throw new Error(
        `Enregistrement du tracking impossible : ${trackingError.message}`,
      );
    }
  }

  revalidateObjectif(tache.objectif_id);
}

/** Rouvre une Tâche (repasse à `a_faire`). Ne supprime pas le tracking. */
export async function rouvrirTache(id: string): Promise<void> {
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from("taches")
    .update({ statut: "a_faire", date_completion: null })
    .eq("id", id)
    .select("objectif_id")
    .single();

  if (error) {
    throw new Error(`Réouverture de la tâche impossible : ${error.message}`);
  }

  revalidateObjectif(data.objectif_id);
}

/** Supprime une Tâche. */
export async function deleteTache(id: string): Promise<void> {
  const supabase = getSupabaseServerClient();

  const { data: tache, error: getError } = await supabase
    .from("taches")
    .select("objectif_id")
    .eq("id", id)
    .maybeSingle();

  if (getError) {
    throw new Error(`Lecture de la tâche impossible : ${getError.message}`);
  }

  const { error } = await supabase.from("taches").delete().eq("id", id);

  if (error) {
    throw new Error(`Suppression de la tâche impossible : ${error.message}`);
  }

  if (tache) {
    revalidateObjectif(tache.objectif_id);
  }
}

/** Liste les Tâches d'un Objectif (par heure planifiée puis création). */
export async function getTachesByObjectif(
  objectifId: string,
): Promise<Tache[]> {
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from("taches")
    .select()
    .eq("objectif_id", objectifId)
    .order("date_heure", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Lecture des tâches impossible : ${error.message}`);
  }

  return data;
}
