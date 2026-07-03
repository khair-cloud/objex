"use server";

import { revalidatePath } from "next/cache";

import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { TimeBlock } from "@/lib/supabase/types";

export interface CreateTimeBlockInput {
  titre: string;
  objectif_id?: string | null;
  date: string; // YYYY-MM-DD
  heure_debut: string; // HH:mm
  heure_fin: string; // HH:mm
}

/** Crée un bloc de temps (time block) pour un jour donné. */
export async function createTimeBlock(
  input: CreateTimeBlockInput,
): Promise<TimeBlock> {
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from("time_blocks")
    .insert({
      titre: input.titre,
      objectif_id: input.objectif_id ?? null,
      date: input.date,
      heure_debut: input.heure_debut,
      heure_fin: input.heure_fin,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Création du bloc impossible : ${error.message}`);
  }

  revalidatePath("/");
  return data;
}

/** Supprime un bloc de temps. */
export async function deleteTimeBlock(id: string): Promise<void> {
  const supabase = getSupabaseServerClient();

  const { error } = await supabase.from("time_blocks").delete().eq("id", id);

  if (error) {
    throw new Error(`Suppression du bloc impossible : ${error.message}`);
  }

  revalidatePath("/");
}

/** Blocs de temps d'un jour donné (`date` au format `YYYY-MM-DD`). */
export async function getTimeBlocksDuJour(date: string): Promise<TimeBlock[]> {
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from("time_blocks")
    .select()
    .eq("date", date)
    .order("heure_debut", { ascending: true });

  if (error) {
    throw new Error(`Lecture des blocs du jour impossible : ${error.message}`);
  }

  return data;
}
