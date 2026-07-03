"use server";

import { redirect } from "next/navigation";

import { createObjectif } from "@/lib/actions/objectifs";

export type NewObjectifState = { error: string | null };

export async function submitNewObjectif(
  _prevState: NewObjectifState,
  formData: FormData,
): Promise<NewObjectifState> {
  const nom = String(formData.get("nom") ?? "").trim();
  const but = String(formData.get("but") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const leviersRaw = String(formData.get("leviers") ?? "");
  const dateFin = String(formData.get("date_fin") ?? "").trim();

  if (!nom) {
    return { error: "Le nom est obligatoire." };
  }

  const leviers = leviersRaw
    .split("\n")
    .map((ligne) => ligne.trim())
    .filter((ligne) => ligne.length > 0);

  await createObjectif({
    nom,
    description: description || null,
    but: but || null,
    leviers,
    date_fin: dateFin || null,
  });

  redirect("/objectifs");
}
