"use server";

import { archiveObjectif, updateObjectif } from "@/lib/actions/objectifs";
import {
  completerTache,
  createTache,
  deleteTache,
  rouvrirTache,
  updateTache,
} from "@/lib/actions/taches";
import {
  annulerCompletionHabitude,
  completerHabitude,
  createHabitude,
  deleteHabitude,
  updateHabitude,
} from "@/lib/actions/habitudes";
import type {
  RecurrenceHabitude,
  TypeSuiviHabitude,
  TypeTache,
} from "@/lib/supabase/types";

// --- Objectif ---

export async function archiveAction(formData: FormData) {
  await archiveObjectif(String(formData.get("id")));
}

export async function reactivateAction(formData: FormData) {
  await updateObjectif(String(formData.get("id")), { statut: "actif" });
}

function parseLeviers(value: string): string[] {
  return value
    .split("\n")
    .map((ligne) => ligne.trim())
    .filter((ligne) => ligne.length > 0);
}

export async function updateObjectifAction(formData: FormData) {
  const id = String(formData.get("id"));
  const nom = String(formData.get("nom") ?? "").trim();
  if (!nom) return;

  await updateObjectif(id, {
    nom,
    but: String(formData.get("but") ?? "").trim() || null,
    description: String(formData.get("description") ?? "").trim() || null,
    leviers: parseLeviers(String(formData.get("leviers") ?? "")),
    date_fin: String(formData.get("date_fin") ?? "").trim() || null,
  });
}

// --- Tâches ---

function parseDateHeure(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const date = new Date(trimmed);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export async function createTacheAction(formData: FormData) {
  const objectifId = String(formData.get("objectif_id"));
  const titre = String(formData.get("titre") ?? "").trim();
  if (!titre) return;

  const type: TypeTache =
    String(formData.get("type")) === "rendez_vous" ? "rendez_vous" : "tache";

  await createTache(objectifId, {
    titre,
    description: String(formData.get("description") ?? "").trim() || null,
    type,
    date_heure: parseDateHeure(String(formData.get("date_heure") ?? "")),
  });
}

export async function updateTacheAction(formData: FormData) {
  const id = String(formData.get("id"));
  const titre = String(formData.get("titre") ?? "").trim();
  if (!titre) return;

  const type: TypeTache =
    String(formData.get("type")) === "rendez_vous" ? "rendez_vous" : "tache";

  await updateTache(id, {
    titre,
    description: String(formData.get("description") ?? "").trim() || null,
    type,
    date_heure: parseDateHeure(String(formData.get("date_heure") ?? "")),
  });
}

export async function completerTacheAction(formData: FormData) {
  await completerTache(String(formData.get("id")));
}

export async function rouvrirTacheAction(formData: FormData) {
  await rouvrirTache(String(formData.get("id")));
}

export async function deleteTacheAction(formData: FormData) {
  await deleteTache(String(formData.get("id")));
}

// --- Habitudes ---

function parseRecurrence(value: string): RecurrenceHabitude {
  if (value === "hebdomadaire") return "hebdomadaire";
  if (value === "jours_personnalises") return "jours_personnalises";
  return "quotidienne";
}

function parseTypeSuivi(value: string): TypeSuiviHabitude {
  return value === "valeur" ? "valeur" : "binaire";
}

function parseJours(formData: FormData): number[] {
  return formData
    .getAll("jours")
    .map((v) => Number(v))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 7);
}

/**
 * Champs horaires/récurrence communs à la création et l'édition d'habitude.
 * `heure_fin` n'est retenue que si postérieure à `heure_planifiee` ;
 * `jours_personnalises` uniquement pour la récurrence correspondante.
 */
function parseHabitudeFields(formData: FormData) {
  const recurrence = parseRecurrence(String(formData.get("recurrence")));
  const typeSuivi = parseTypeSuivi(String(formData.get("type_suivi")));
  const unite = String(formData.get("unite") ?? "").trim();
  const heure = String(formData.get("heure_planifiee") ?? "").trim();
  const heureFin = String(formData.get("heure_fin") ?? "").trim();
  const jours = parseJours(formData);

  return {
    recurrence,
    type_suivi: typeSuivi,
    unite: typeSuivi === "valeur" && unite ? unite : null,
    heure_planifiee: heure || null,
    heure_fin: heure && heureFin && heureFin > heure ? heureFin : null,
    jours_personnalises:
      recurrence === "jours_personnalises" ? jours : null,
  };
}

export async function createHabitudeAction(formData: FormData) {
  const objectifId = String(formData.get("objectif_id"));
  const titre = String(formData.get("titre") ?? "").trim();
  if (!titre) return;

  await createHabitude(objectifId, {
    titre,
    ...parseHabitudeFields(formData),
  });
}

export async function updateHabitudeAction(formData: FormData) {
  const id = String(formData.get("id"));
  const titre = String(formData.get("titre") ?? "").trim();
  if (!titre) return;

  await updateHabitude(id, {
    titre,
    ...parseHabitudeFields(formData),
  });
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

export async function deleteHabitudeAction(formData: FormData) {
  await deleteHabitude(String(formData.get("id")));
}
