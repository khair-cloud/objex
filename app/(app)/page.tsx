import type { Metadata } from "next";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

import {
  getHabitudeCompletionsDuJour,
  getHabitudesDuJour,
  getRendezVousDemain,
  getTachesDuJour,
} from "@/lib/actions/aujourdhui";
import { getObjectifs } from "@/lib/actions/objectifs";
import { getTimeBlocksDuJour } from "@/lib/actions/timeblocks";
import {
  Timeline,
  type TimelineEntry,
  type UntimedHabit,
} from "@/components/timeline/timeline";
import { objectifColor } from "@/components/timeline/colors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import {
  annulerHabitudeAction,
  completerHabitudeAction,
  completerTacheAction,
  createTimeBlockAction,
  deleteTimeBlockAction,
  rouvrirTacheAction,
} from "./actions";

const selectClass =
  "h-9 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export const metadata: Metadata = {
  title: "Aujourd'hui · Objex",
};

export const dynamic = "force-dynamic";

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function minutesFromIso(iso: string) {
  const date = new Date(iso);
  return date.getHours() * 60 + date.getMinutes();
}

function minutesFromHeure(heure: string) {
  const [h, m] = heure.split(":");
  return Number(h) * 60 + Number(m);
}

export default async function AujourdhuiPage() {
  const now = new Date();

  const jour = format(now, "yyyy-MM-dd");

  const [
    taches,
    habitudes,
    rdvDemain,
    completionsHabitudes,
    timeBlocks,
    objectifs,
  ] = await Promise.all([
    getTachesDuJour(now),
    getHabitudesDuJour(now),
    getRendezVousDemain(),
    getHabitudeCompletionsDuJour(),
    getTimeBlocksDuJour(jour),
    getObjectifs(),
  ]);

  const objectifsActifs = objectifs.filter((o) => o.statut === "actif");
  const nomParId = new Map(objectifs.map((o) => [o.id, o.nom]));

  const tacheEntries: TimelineEntry[] = taches
    .filter((t) => t.date_heure)
    .map((t) => ({
      key: `tache-${t.id}`,
      kind: "tache",
      id: t.id,
      titre: t.titre,
      objectifId: t.objectif_id,
      objectifNom: t.objectif_nom,
      minutes: minutesFromIso(t.date_heure as string),
      timeLabel: format(new Date(t.date_heure as string), "HH:mm"),
      isRdv: t.type === "rendez_vous",
      done: t.statut === "fait",
    }));

  const habitEntries: TimelineEntry[] = habitudes
    .filter((h) => h.heure_planifiee)
    .map((h) => {
      const debut = (h.heure_planifiee as string).slice(0, 5);
      const fin = h.heure_fin ? h.heure_fin.slice(0, 5) : null;
      return {
        key: `habitude-${h.id}`,
        kind: "habitude",
        id: h.id,
        titre: h.titre,
        objectifId: h.objectif_id,
        objectifNom: h.objectif_nom,
        minutes: minutesFromHeure(h.heure_planifiee as string),
        endMinutes: h.heure_fin ? minutesFromHeure(h.heure_fin) : null,
        timeLabel: fin ? `${debut}–${fin}` : debut,
        isRdv: false,
        done: completionsHabitudes.has(h.id),
        habitKind: h.type_suivi,
        unite: h.unite,
      };
    });

  const timeBlockEntries: TimelineEntry[] = timeBlocks.map((tb) => ({
    key: `timeblock-${tb.id}`,
    kind: "timeblock",
    id: tb.id,
    titre: tb.titre,
    objectifId: tb.objectif_id,
    objectifNom: tb.objectif_id ? (nomParId.get(tb.objectif_id) ?? "") : "",
    minutes: minutesFromHeure(tb.heure_debut),
    endMinutes: minutesFromHeure(tb.heure_fin),
    timeLabel: `${tb.heure_debut.slice(0, 5)}–${tb.heure_fin.slice(0, 5)}`,
    isRdv: false,
    done: false,
  }));

  const entries = [...tacheEntries, ...habitEntries, ...timeBlockEntries].sort(
    (a, b) => a.minutes - b.minutes,
  );

  const untimedHabits: UntimedHabit[] = habitudes
    .filter((h) => !h.heure_planifiee)
    .map((h) => ({
      id: h.id,
      titre: h.titre,
      objectifId: h.objectif_id,
      objectifNom: h.objectif_nom,
      habitKind: h.type_suivi,
      unite: h.unite,
      done: completionsHabitudes.has(h.id),
    }));

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6">
      <header className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Aujourd&apos;hui
          </h1>
          <p className="text-sm text-muted-foreground">
            {capitalize(format(now, "EEEE d MMMM", { locale: fr }))}
          </p>
        </div>
      </header>

      <details className="mb-6 rounded-lg border border-dashed">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
          <Plus className="size-4" />
          Bloc
        </summary>

        <form action={createTimeBlockAction} className="space-y-3 px-3 pb-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="tb-titre">Titre</Label>
            <Input
              id="tb-titre"
              name="titre"
              required
              placeholder="Ex. Travail focalisé, Déjeuner…"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tb-objectif">Objectif</Label>
              <select
                id="tb-objectif"
                name="objectif_id"
                className={selectClass}
                defaultValue=""
              >
                <option value="">Aucun</option>
                {objectifsActifs.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.nom}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tb-debut">Début</Label>
              <Input
                id="tb-debut"
                name="heure_debut"
                type="time"
                required
                className="w-fit"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tb-fin">Fin</Label>
              <Input
                id="tb-fin"
                name="heure_fin"
                type="time"
                required
                className="w-fit"
              />
            </div>
          </div>

          <Button type="submit" size="sm">
            Ajouter le bloc
          </Button>
        </form>
      </details>

      <Timeline
        now={now}
        entries={entries}
        untimedHabits={untimedHabits}
        actions={{
          completerTacheAction,
          rouvrirTacheAction,
          completerHabitudeAction,
          annulerHabitudeAction,
          deleteTimeBlockAction,
        }}
      />

      <section className="mt-10 space-y-3 border-t pt-6">
        <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Demain
        </h2>
        {rdvDemain.length > 0 ? (
          <ul className="space-y-2">
            {rdvDemain.map((rdv) => {
              const color = objectifColor(rdv.objectif_id);
              return (
                <li
                  key={rdv.id}
                  className="flex items-center gap-2.5 rounded-lg border px-3 py-2"
                >
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: color.dot }}
                  />
                  <span className="text-sm font-medium tabular-nums text-muted-foreground">
                    {rdv.date_heure
                      ? format(new Date(rdv.date_heure), "HH:mm")
                      : ""}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm">
                    {rdv.titre}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {rdv.objectif_nom}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm italic text-muted-foreground">
            Aucun rendez-vous demain.
          </p>
        )}
      </section>
    </main>
  );
}
