import { Pencil, Plus, Repeat, Square, SquareCheckBig, Trash2 } from "lucide-react";

import type { Habitude, RecurrenceHabitude } from "@/lib/supabase/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { HabitudeFields } from "./habitude-fields";
import {
  annulerHabitudeAction,
  completerHabitudeAction,
  createHabitudeAction,
  deleteHabitudeAction,
  updateHabitudeAction,
} from "./actions";

const recurrenceLabel: Record<RecurrenceHabitude, string> = {
  quotidienne: "Quotidienne",
  hebdomadaire: "Hebdomadaire",
  jours_personnalises: "Jours personnalisés",
};

const JOURS_COURTS = ["", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

function joursLabel(jours: number[] | null): string | null {
  if (!jours || jours.length === 0) return null;
  return [...jours]
    .sort((a, b) => a - b)
    .map((j) => JOURS_COURTS[j] ?? "")
    .filter(Boolean)
    .join(" · ");
}

function heureLabel(habitude: Habitude): string | null {
  if (!habitude.heure_planifiee) return null;
  const debut = habitude.heure_planifiee.slice(0, 5);
  if (habitude.heure_fin) {
    return `${debut}–${habitude.heure_fin.slice(0, 5)}`;
  }
  return debut;
}

function HabitudeComplete({
  habitude,
  done,
}: {
  habitude: Habitude;
  done: boolean;
}) {
  const estValeur = habitude.type_suivi === "valeur";

  if (done) {
    return (
      <form action={annulerHabitudeAction}>
        <input type="hidden" name="id" value={habitude.id} />
        <Button
          type="submit"
          variant="ghost"
          size="icon-sm"
          className="mt-0.5"
          aria-label="Annuler la complétion"
        >
          <SquareCheckBig className="text-muted-foreground" />
        </Button>
      </form>
    );
  }

  return (
    <form
      action={completerHabitudeAction}
      className="flex items-center gap-1.5"
    >
      <input type="hidden" name="id" value={habitude.id} />
      {estValeur ? (
        <Input
          name="valeur"
          type="number"
          step="any"
          required
          placeholder={habitude.unite ?? "valeur"}
          className="h-8 w-20"
          aria-label="Valeur à enregistrer"
        />
      ) : null}
      <Button
        type="submit"
        variant="ghost"
        size="icon-sm"
        className="mt-0.5"
        aria-label="Compléter aujourd'hui"
      >
        <Square />
      </Button>
    </form>
  );
}

function HabitudeEditForm({ habitude }: { habitude: Habitude }) {
  const p = `habitude-edit-${habitude.id}`;

  return (
    <form action={updateHabitudeAction} className="space-y-3 pt-3">
      <input type="hidden" name="id" value={habitude.id} />

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${p}-titre`}>Titre</Label>
        <Input
          id={`${p}-titre`}
          name="titre"
          required
          defaultValue={habitude.titre}
        />
      </div>

      <HabitudeFields
        idPrefix={p}
        defaults={{
          recurrence: habitude.recurrence,
          jours: habitude.jours_personnalises ?? [],
          typeSuivi: habitude.type_suivi,
          unite: habitude.unite ?? "",
          heureDebut: habitude.heure_planifiee?.slice(0, 5) ?? "",
          heureFin: habitude.heure_fin?.slice(0, 5) ?? "",
        }}
      />

      <Button type="submit" size="sm">
        Enregistrer
      </Button>
    </form>
  );
}

function HabitudeRow({
  habitude,
  done,
}: {
  habitude: Habitude;
  done: boolean;
}) {
  const estValeur = habitude.type_suivi === "valeur";
  const jours = joursLabel(habitude.jours_personnalises);
  const heure = heureLabel(habitude);

  return (
    <li className="rounded-lg border px-3 py-2.5">
      <div className="flex items-start gap-2.5">
        <Repeat className="mt-1 size-4 shrink-0 text-muted-foreground" />

        <div className="min-w-0 flex-1 space-y-1.5">
          <span
            className={
              done
                ? "text-sm font-medium text-muted-foreground line-through"
                : "text-sm font-medium"
            }
          >
            {habitude.titre}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="outline">
              {habitude.recurrence === "jours_personnalises" && jours
                ? jours
                : recurrenceLabel[habitude.recurrence]}
            </Badge>
            <Badge variant="outline">
              {estValeur
                ? `Valeur${habitude.unite ? ` (${habitude.unite})` : ""}`
                : "Binaire"}
            </Badge>
            {heure ? <Badge variant="outline">{heure}</Badge> : null}
          </div>
        </div>

        <HabitudeComplete habitude={habitude} done={done} />

        <form action={deleteHabitudeAction}>
          <input type="hidden" name="id" value={habitude.id} />
          <Button
            type="submit"
            variant="ghost"
            size="icon-sm"
            className="mt-0.5 text-muted-foreground"
            aria-label="Supprimer l'habitude"
          >
            <Trash2 />
          </Button>
        </form>
      </div>

      <details className="mt-2 border-t pt-2">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
          <Pencil className="size-3.5" />
          Modifier
        </summary>
        <HabitudeEditForm habitude={habitude} />
      </details>
    </li>
  );
}

export function HabitudesSection({
  objectifId,
  habitudes,
  completions,
}: {
  objectifId: string;
  habitudes: Habitude[];
  completions: Set<string>;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Habitudes
      </h2>

      {habitudes.length > 0 ? (
        <ul className="space-y-2">
          {habitudes.map((habitude) => (
            <HabitudeRow
              key={habitude.id}
              habitude={habitude}
              done={completions.has(habitude.id)}
            />
          ))}
        </ul>
      ) : (
        <p className="text-sm italic text-muted-foreground">
          Aucune habitude pour l&apos;instant.
        </p>
      )}

      <details className="group rounded-lg border border-dashed">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
          <Plus className="size-4" />
          Ajouter une habitude
        </summary>

        <form action={createHabitudeAction} className="space-y-3 px-3 pb-3">
          <input type="hidden" name="objectif_id" value={objectifId} />

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="habitude-titre">Titre</Label>
            <Input
              id="habitude-titre"
              name="titre"
              required
              placeholder="Ex. Méditer, Lire 10 pages"
            />
          </div>

          <HabitudeFields idPrefix="habitude-new" />

          <Button type="submit" size="sm">
            Ajouter l&apos;habitude
          </Button>
        </form>
      </details>
    </section>
  );
}
