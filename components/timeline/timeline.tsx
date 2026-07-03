import { Clock, Square, SquareCheckBig, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { objectifColor, type ObjectifColor } from "./colors";
import { NowLine } from "./now-line";

const HOUR_HEIGHT = 64;
const MIN_BLOCK_HEIGHT = 34;

/** Couleur neutre pour les blocs sans objectif associé. */
const NEUTRAL_COLOR: ObjectifColor = {
  background: "hsl(0 0% 50% / 0.1)",
  border: "hsl(0 0% 50% / 0.35)",
  dot: "hsl(0 0% 55%)",
};

export interface TimelineEntry {
  key: string;
  kind: "tache" | "habitude" | "timeblock";
  id: string;
  titre: string;
  objectifId: string | null;
  objectifNom: string;
  minutes: number;
  endMinutes?: number | null;
  timeLabel: string;
  isRdv: boolean;
  done: boolean;
  habitKind?: "binaire" | "valeur";
  unite?: string | null;
}

export interface UntimedHabit {
  id: string;
  titre: string;
  objectifId: string;
  objectifNom: string;
  habitKind: "binaire" | "valeur";
  unite?: string | null;
  done: boolean;
}

type CompletionAction = (formData: FormData) => void | Promise<void>;

export interface TimelineActions {
  completerTacheAction: CompletionAction;
  rouvrirTacheAction: CompletionAction;
  completerHabitudeAction: CompletionAction;
  annulerHabitudeAction: CompletionAction;
  deleteTimeBlockAction: CompletionAction;
}

function entryColor(objectifId: string | null): ObjectifColor {
  return objectifId ? objectifColor(objectifId) : NEUTRAL_COLOR;
}

function ToggleButton({
  id,
  done,
  action,
  label,
}: {
  id: string;
  done: boolean;
  action: CompletionAction;
  label: string;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <Button type="submit" variant="ghost" size="icon-sm" aria-label={label}>
        {done ? (
          <SquareCheckBig className="text-muted-foreground" />
        ) : (
          <Square />
        )}
      </Button>
    </form>
  );
}

function TacheComplete({
  entry,
  actions,
}: {
  entry: TimelineEntry;
  actions: TimelineActions;
}) {
  return (
    <ToggleButton
      id={entry.id}
      done={entry.done}
      action={
        entry.done ? actions.rouvrirTacheAction : actions.completerTacheAction
      }
      label={entry.done ? "Rouvrir la tâche" : "Marquer comme faite"}
    />
  );
}

function HabitComplete({
  id,
  done,
  habitKind,
  unite,
  actions,
}: {
  id: string;
  done: boolean;
  habitKind: "binaire" | "valeur";
  unite?: string | null;
  actions: TimelineActions;
}) {
  if (done) {
    return (
      <ToggleButton
        id={id}
        done
        action={actions.annulerHabitudeAction}
        label="Annuler la complétion"
      />
    );
  }

  return (
    <form
      action={actions.completerHabitudeAction}
      className="flex items-center gap-1.5"
    >
      <input type="hidden" name="id" value={id} />
      {habitKind === "valeur" ? (
        <Input
          name="valeur"
          type="number"
          step="any"
          required
          placeholder={unite ?? "valeur"}
          aria-label="Valeur à enregistrer"
          className="h-7 w-16 px-2"
        />
      ) : null}
      <Button
        type="submit"
        variant="ghost"
        size="icon-sm"
        aria-label="Compléter aujourd'hui"
      >
        <Square />
      </Button>
    </form>
  );
}

function TimeBlockDelete({
  id,
  action,
}: {
  id: string;
  action: CompletionAction;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <Button
        type="submit"
        variant="ghost"
        size="icon-sm"
        className="text-muted-foreground"
        aria-label="Supprimer le bloc"
      >
        <Trash2 />
      </Button>
    </form>
  );
}

function titleClass(done: boolean) {
  return done
    ? "text-sm font-medium text-muted-foreground line-through"
    : "text-sm font-medium";
}

function EntryControl({
  entry,
  actions,
}: {
  entry: TimelineEntry;
  actions: TimelineActions;
}) {
  if (entry.kind === "tache") {
    return <TacheComplete entry={entry} actions={actions} />;
  }
  if (entry.kind === "habitude") {
    return (
      <HabitComplete
        id={entry.id}
        done={entry.done}
        habitKind={entry.habitKind ?? "binaire"}
        unite={entry.unite}
        actions={actions}
      />
    );
  }
  return <TimeBlockDelete id={entry.id} action={actions.deleteTimeBlockAction} />;
}

export function Timeline({
  now,
  entries,
  untimedHabits,
  actions,
}: {
  now: Date;
  entries: TimelineEntry[];
  untimedHabits: UntimedHabit[];
  actions: TimelineActions;
}) {
  const nowHour = now.getHours();
  const extents = entries.flatMap((e) => [
    e.minutes / 60,
    (e.endMinutes ?? e.minutes) / 60,
  ]);
  const startHour = Math.max(
    0,
    Math.min(8, nowHour, ...extents.map((h) => Math.floor(h))),
  );
  const endHour = Math.min(
    24,
    Math.max(20, nowHour + 1, ...extents.map((h) => Math.ceil(h) + 1)),
  );

  const hours = Array.from(
    { length: endHour - startHour + 1 },
    (_, i) => startHour + i,
  );
  const containerHeight = (endHour - startHour) * HOUR_HEIGHT;

  return (
    <div className="space-y-6">
      {untimedHabits.length > 0 ? (
        <section className="space-y-2">
          <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Sans horaire
          </h2>
          <ul className="flex flex-col gap-2">
            {untimedHabits.map((habit) => {
              const color = objectifColor(habit.objectifId);
              return (
                <li
                  key={habit.id}
                  className="flex items-center gap-2.5 rounded-lg border px-3 py-2"
                  style={{
                    backgroundColor: color.background,
                    borderColor: color.border,
                  }}
                >
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: color.dot }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className={`truncate ${titleClass(habit.done)}`}>
                      {habit.titre}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {habit.objectifNom}
                    </p>
                  </div>
                  <HabitComplete
                    id={habit.id}
                    done={habit.done}
                    habitKind={habit.habitKind}
                    unite={habit.unite}
                    actions={actions}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {entries.length > 0 ? (
        <div className="relative" style={{ height: containerHeight }}>
          {hours.map((hour) => (
            <div
              key={hour}
              className="absolute right-0 left-0 flex items-start"
              style={{ top: (hour - startHour) * HOUR_HEIGHT }}
            >
              <span className="w-14 shrink-0 -translate-y-2 pr-2 text-right text-[11px] tabular-nums text-muted-foreground">
                {String(hour).padStart(2, "0")}:00
              </span>
              <span className="mt-px h-px flex-1 bg-border" />
            </div>
          ))}

          <NowLine
            startHour={startHour}
            endHour={endHour}
            hourHeight={HOUR_HEIGHT}
          />

          {entries.map((entry) => {
            const color = entryColor(entry.objectifId);
            const top = (entry.minutes / 60 - startHour) * HOUR_HEIGHT;
            const hasDuration =
              entry.endMinutes != null && entry.endMinutes > entry.minutes;
            const blockHeight = hasDuration
              ? Math.max(
                  MIN_BLOCK_HEIGHT,
                  ((entry.endMinutes as number) - entry.minutes) *
                    (HOUR_HEIGHT / 60),
                )
              : undefined;

            return (
              <div
                key={entry.key}
                className="absolute right-0 left-14 z-10"
                style={{ top, height: blockHeight }}
              >
                <div
                  className="flex h-full items-start gap-2.5 overflow-hidden rounded-lg border px-3 py-2"
                  style={{
                    backgroundColor: color.background,
                    borderColor: color.border,
                  }}
                >
                  <span
                    className="mt-1.5 size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: color.dot }}
                  />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {entry.isRdv ? (
                        <Badge variant="secondary" className="gap-1">
                          <Clock />
                          RDV
                        </Badge>
                      ) : null}
                      <span className={titleClass(entry.done)}>
                        {entry.titre}
                      </span>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      <span className="tabular-nums">{entry.timeLabel}</span>
                      {entry.objectifNom ? ` · ${entry.objectifNom}` : ""}
                    </p>
                  </div>

                  <EntryControl entry={entry} actions={actions} />
                </div>
              </div>
            );
          })}
        </div>
      ) : untimedHabits.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed py-16 text-center">
          <div className="flex size-11 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <Clock className="size-5" aria-hidden />
          </div>
          <p className="text-sm font-medium">Rien de planifié aujourd&apos;hui</p>
          <p className="text-sm text-muted-foreground">
            Ajoute des tâches, des habitudes ou un bloc de temps.
          </p>
        </div>
      ) : null}
    </div>
  );
}
