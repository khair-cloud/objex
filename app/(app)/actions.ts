"use server";

import { format } from "date-fns";

import { completerTache, rouvrirTache } from "@/lib/actions/taches";
import {
  annulerCompletionHabitude,
  completerHabitude,
} from "@/lib/actions/habitudes";
import { createTimeBlock, deleteTimeBlock } from "@/lib/actions/timeblocks";

export async function completerTacheAction(formData: FormData) {
  await completerTache(String(formData.get("id")));
}

export async function rouvrirTacheAction(formData: FormData) {
  await rouvrirTache(String(formData.get("id")));
}

export async function completerHabitudeAction(formData: FormData) {
  const valeurRaw = String(formData.get("valeur") ?? "").trim();
  const valeur = valeurRaw === "" ? null : Number(valeurRaw);

  await completerHabitude(
    String(formData.get("id")),
    valeur !== null && Number.isNaN(valeur) ? null : valeur,
  );
}

export async function annulerHabitudeAction(formData: FormData) {
  await annulerCompletionHabitude(String(formData.get("id")));
}

export async function createTimeBlockAction(formData: FormData) {
  const titre = String(formData.get("titre") ?? "").trim();
  const heureDebut = String(formData.get("heure_debut") ?? "").trim();
  const heureFin = String(formData.get("heure_fin") ?? "").trim();
  if (!titre || !heureDebut || !heureFin || heureFin <= heureDebut) return;

  const objectifId = String(formData.get("objectif_id") ?? "").trim();
  const dateStr = String(formData.get("date") ?? "").trim();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
    ? dateStr
    : format(new Date(), "yyyy-MM-dd");

  await createTimeBlock({
    titre,
    objectif_id: objectifId || null,
    date,
    heure_debut: heureDebut,
    heure_fin: heureFin,
  });
}

export async function deleteTimeBlockAction(formData: FormData) {
  await deleteTimeBlock(String(formData.get("id")));
}
