import { format } from "date-fns";
import { fr } from "date-fns/locale";
import {
  CalendarClock,
  Pencil,
  Plus,
  SquareCheckBig,
  Square,
  Trash2,
} from "lucide-react";

import type { Tache } from "@/lib/supabase/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  completerTacheAction,
  createTacheAction,
  deleteTacheAction,
  rouvrirTacheAction,
  updateTacheAction,
} from "./actions";

const selectClass =
  "h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

function formatDateHeure(value: string) {
  return format(new Date(value), "d MMM yyyy 'à' HH:mm", { locale: fr });
}

/** Convertit une date ISO en valeur `datetime-local` (`YYYY-MM-DDTHH:mm`). */
function toDatetimeLocal(iso: string) {
  return format(new Date(iso), "yyyy-MM-dd'T'HH:mm");
}

function TacheEditForm({ tache }: { tache: Tache }) {
  const p = `tache-edit-${tache.id}`;

  return (
    <form action={updateTacheAction} className="space-y-3 pt-3">
      <input type="hidden" name="id" value={tache.id} />

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${p}-titre`}>Titre</Label>
        <Input
          id={`${p}-titre`}
          name="titre"
          required
          defaultValue={tache.titre}
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${p}-type`}>Type</Label>
          <select
            id={`${p}-type`}
            name="type"
            className={selectClass}
            defaultValue={tache.type}
          >
            <option value="tache">Tâche</option>
            <option value="rendez_vous">Rendez-vous</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${p}-date`}>Date & heure</Label>
          <Input
            id={`${p}-date`}
            name="date_heure"
            type="datetime-local"
            className="w-fit"
            defaultValue={
              tache.date_heure ? toDatetimeLocal(tache.date_heure) : undefined
            }
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${p}-description`}>Description</Label>
        <Textarea
          id={`${p}-description`}
          name="description"
          rows={2}
          defaultValue={tache.description ?? ""}
          placeholder="Optionnel"
        />
      </div>

      <Button type="submit" size="sm">
        Enregistrer
      </Button>
    </form>
  );
}

function TacheRow({ tache }: { tache: Tache }) {
  const fait = tache.statut === "fait";
  const estRdv = tache.type === "rendez_vous";

  return (
    <li className="rounded-lg border px-3 py-2.5">
      <div className="flex items-start gap-2.5">
        <form action={fait ? rouvrirTacheAction : completerTacheAction}>
          <input type="hidden" name="id" value={tache.id} />
          <Button
            type="submit"
            variant="ghost"
            size="icon-sm"
            className="mt-0.5"
            aria-label={fait ? "Rouvrir la tâche" : "Marquer comme faite"}
          >
            {fait ? (
              <SquareCheckBig className="text-muted-foreground" />
            ) : (
              <Square />
            )}
          </Button>
        </form>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {estRdv ? (
              <Badge variant="secondary" className="gap-1">
                <CalendarClock />
                RDV
              </Badge>
            ) : null}
            <span
              className={
                fait
                  ? "text-sm text-muted-foreground line-through"
                  : "text-sm font-medium"
              }
            >
              {tache.titre}
            </span>
          </div>

          {tache.date_heure ? (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarClock className="size-3.5" />
              {formatDateHeure(tache.date_heure)}
            </p>
          ) : null}

          {tache.description ? (
            <p className="text-xs text-muted-foreground">{tache.description}</p>
          ) : null}
        </div>

        <form action={deleteTacheAction}>
          <input type="hidden" name="id" value={tache.id} />
          <Button
            type="submit"
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground"
            aria-label="Supprimer la tâche"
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
        <TacheEditForm tache={tache} />
      </details>
    </li>
  );
}

export function TachesSection({
  objectifId,
  taches,
}: {
  objectifId: string;
  taches: Tache[];
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Tâches
      </h2>

      {taches.length > 0 ? (
        <ul className="space-y-2">
          {taches.map((tache) => (
            <TacheRow key={tache.id} tache={tache} />
          ))}
        </ul>
      ) : (
        <p className="text-sm italic text-muted-foreground">
          Aucune tâche pour l&apos;instant.
        </p>
      )}

      <details className="group rounded-lg border border-dashed">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
          <Plus className="size-4" />
          Ajouter une tâche
        </summary>

        <form action={createTacheAction} className="space-y-3 px-3 pb-3">
          <input type="hidden" name="objectif_id" value={objectifId} />

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="tache-titre">Titre</Label>
            <Input
              id="tache-titre"
              name="titre"
              required
              placeholder="Ex. Appeler le comptable"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tache-type">Type</Label>
              <select id="tache-type" name="type" className={selectClass}>
                <option value="tache">Tâche</option>
                <option value="rendez_vous">Rendez-vous</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tache-date">Date & heure</Label>
              <Input
                id="tache-date"
                name="date_heure"
                type="datetime-local"
                className="w-fit"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="tache-description">Description</Label>
            <Textarea
              id="tache-description"
              name="description"
              rows={2}
              placeholder="Optionnel"
            />
          </div>

          <Button type="submit" size="sm">
            Ajouter la tâche
          </Button>
        </form>
      </details>
    </section>
  );
}
