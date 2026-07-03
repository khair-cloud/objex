"use server";

import { revalidatePath } from "next/cache";

import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { Objectif, StatutObjectif } from "@/lib/supabase/types";

export interface CreateObjectifInput {
  nom: string;
  description?: string | null;
  but?: string | null;
  leviers?: string[];
  date_fin?: string | null;
}

export type UpdateObjectifInput = Partial<CreateObjectifInput> & {
  statut?: StatutObjectif;
};

/** Crée un Objectif et renvoie la ligne insérée. */
export async function createObjectif(
  input: CreateObjectifInput,
): Promise<Objectif> {
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from("objectifs")
    .insert({
      nom: input.nom,
      description: input.description ?? null,
      but: input.but ?? null,
      leviers: input.leviers ?? [],
      date_fin: input.date_fin ?? null,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Création de l'objectif impossible : ${error.message}`);
  }

  revalidatePath("/objectifs");
  return data;
}

/** Met à jour les champs fournis d'un Objectif. */
export async function updateObjectif(
  id: string,
  input: UpdateObjectifInput,
): Promise<Objectif> {
  const supabase = getSupabaseServerClient();

  const patch: UpdateObjectifInput = {};
  if (input.nom !== undefined) patch.nom = input.nom;
  if (input.description !== undefined) patch.description = input.description;
  if (input.but !== undefined) patch.but = input.but;
  if (input.leviers !== undefined) patch.leviers = input.leviers;
  if (input.date_fin !== undefined) patch.date_fin = input.date_fin;
  if (input.statut !== undefined) patch.statut = input.statut;

  const { data, error } = await supabase
    .from("objectifs")
    .update(patch)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(`Mise à jour de l'objectif impossible : ${error.message}`);
  }

  revalidatePath("/objectifs");
  revalidatePath(`/objectifs/${id}`);
  return data;
}

/** Passe un Objectif au statut `archive`. */
export async function archiveObjectif(id: string): Promise<Objectif> {
  return updateObjectif(id, { statut: "archive" });
}

/** Liste les Objectifs, éventuellement filtrés par statut. Plus récents d'abord. */
export async function getObjectifs(
  statut?: StatutObjectif,
): Promise<Objectif[]> {
  const supabase = getSupabaseServerClient();

  let query = supabase
    .from("objectifs")
    .select()
    .order("date_creation", { ascending: false });

  if (statut) {
    query = query.eq("statut", statut);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Lecture des objectifs impossible : ${error.message}`);
  }

  return data;
}

/** Récupère un Objectif par son id, ou `null` s'il n'existe pas. */
export async function getObjectifById(id: string): Promise<Objectif | null> {
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from("objectifs")
    .select()
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Lecture de l'objectif impossible : ${error.message}`);
  }

  return data;
}
