"use client";

import { useState } from "react";

import type {
  RecurrenceHabitude,
  TypeSuiviHabitude,
} from "@/lib/supabase/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const selectClass =
  "h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

/** Jours ISO : 1 = lundi … 7 = dimanche. */
const JOURS = [
  { value: 1, label: "Lun" },
  { value: 2, label: "Mar" },
  { value: 3, label: "Mer" },
  { value: 4, label: "Jeu" },
  { value: 5, label: "Ven" },
  { value: 6, label: "Sam" },
  { value: 7, label: "Dim" },
];

export interface HabitudeFieldsDefaults {
  recurrence?: RecurrenceHabitude;
  jours?: number[];
  typeSuivi?: TypeSuiviHabitude;
  unite?: string;
  heureDebut?: string;
  heureFin?: string;
}

export function HabitudeFields({
  idPrefix,
  defaults,
}: {
  idPrefix: string;
  defaults?: HabitudeFieldsDefaults;
}) {
  const [recurrence, setRecurrence] = useState<RecurrenceHabitude>(
    defaults?.recurrence ?? "quotidienne",
  );
  const [typeSuivi, setTypeSuivi] = useState<TypeSuiviHabitude>(
    defaults?.typeSuivi ?? "binaire",
  );
  const [heureDebut, setHeureDebut] = useState(defaults?.heureDebut ?? "");

  const joursSet = new Set(defaults?.jours ?? []);

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${idPrefix}-recurrence`}>Récurrence</Label>
          <select
            id={`${idPrefix}-recurrence`}
            name="recurrence"
            className={selectClass}
            value={recurrence}
            onChange={(e) =>
              setRecurrence(e.target.value as RecurrenceHabitude)
            }
          >
            <option value="quotidienne">Quotidienne</option>
            <option value="hebdomadaire">Hebdomadaire</option>
            <option value="jours_personnalises">Jours personnalisés</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${idPrefix}-suivi`}>Suivi</Label>
          <select
            id={`${idPrefix}-suivi`}
            name="type_suivi"
            className={selectClass}
            value={typeSuivi}
            onChange={(e) =>
              setTypeSuivi(e.target.value as TypeSuiviHabitude)
            }
          >
            <option value="binaire">Binaire (fait / pas fait)</option>
            <option value="valeur">Valeur (numérique)</option>
          </select>
        </div>
      </div>

      {recurrence === "jours_personnalises" ? (
        <fieldset className="flex flex-col gap-1.5">
          <legend className="mb-1.5 text-sm font-medium">Jours</legend>
          <div className="flex flex-wrap gap-1.5">
            {JOURS.map((jour) => (
              <label
                key={jour.value}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm has-[:checked]:border-ring has-[:checked]:bg-muted"
              >
                <input
                  type="checkbox"
                  name="jours"
                  value={jour.value}
                  defaultChecked={joursSet.has(jour.value)}
                  className="size-3.5 accent-foreground"
                />
                {jour.label}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${idPrefix}-heure`}>Heure de début</Label>
          <Input
            id={`${idPrefix}-heure`}
            name="heure_planifiee"
            type="time"
            className="w-fit"
            value={heureDebut}
            onChange={(e) => setHeureDebut(e.target.value)}
          />
        </div>

        {heureDebut ? (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${idPrefix}-heure-fin`}>Heure de fin</Label>
            <Input
              id={`${idPrefix}-heure-fin`}
              name="heure_fin"
              type="time"
              className="w-fit"
              defaultValue={defaults?.heureFin ?? ""}
            />
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${idPrefix}-unite`}>Unité</Label>
        <Input
          id={`${idPrefix}-unite`}
          name="unite"
          defaultValue={defaults?.unite ?? ""}
          placeholder="Si suivi par valeur — ex. min, kg, km, appels"
          className="sm:w-72"
        />
      </div>
    </>
  );
}
