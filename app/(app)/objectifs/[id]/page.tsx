import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { ArrowLeft, Pencil } from "lucide-react";

import { getObjectifById } from "@/lib/actions/objectifs";
import { getTachesByObjectif } from "@/lib/actions/taches";
import {
  getHabitudesByObjectif,
} from "@/lib/actions/habitudes";
import { getHabitudeCompletionsDuJour } from "@/lib/actions/aujourdhui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { archiveAction, reactivateAction, updateObjectifAction } from "./actions";
import { TachesSection } from "./taches-section";
import { HabitudesSection } from "./habitudes-section";

export const metadata: Metadata = {
  title: "Objectif · Objex",
};

// Données issues de Supabase à chaque requête : pas de prérendu statique.
export const dynamic = "force-dynamic";

function formatDate(value: string) {
  return format(new Date(value), "d MMMM yyyy", { locale: fr });
}

export default async function ObjectifPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const objectif = await getObjectifById(id);

  if (!objectif) {
    notFound();
  }

  const [taches, habitudes, completionsHabitudes] = await Promise.all([
    getTachesByObjectif(objectif.id),
    getHabitudesByObjectif(objectif.id),
    getHabitudeCompletionsDuJour(),
  ]);

  const estArchive = objectif.statut === "archive";

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <Link
        href="/objectifs"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Objectifs
      </Link>

      <header className="mb-8 flex items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            {objectif.nom}
          </h1>
          <Badge variant={estArchive ? "outline" : "secondary"}>
            {estArchive ? "Archivé" : "Actif"}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <form action={estArchive ? reactivateAction : archiveAction}>
            <input type="hidden" name="id" value={objectif.id} />
            <Button type="submit" variant="outline" size="sm">
              {estArchive ? "Réactiver" : "Archiver"}
            </Button>
          </form>
        </div>
      </header>

      <details className="mb-8 rounded-lg border border-dashed">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
          <Pencil className="size-4" />
          Modifier l&apos;objectif
        </summary>

        <form action={updateObjectifAction} className="space-y-4 px-3 pb-4">
          <input type="hidden" name="id" value={objectif.id} />

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="objectif-nom">Nom</Label>
            <Input
              id="objectif-nom"
              name="nom"
              required
              defaultValue={objectif.nom}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="objectif-but">But</Label>
            <Textarea
              id="objectif-but"
              name="but"
              rows={2}
              defaultValue={objectif.but ?? ""}
              placeholder="La définition concrète de « réussir » cet objectif."
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="objectif-description">Description</Label>
            <Textarea
              id="objectif-description"
              name="description"
              rows={3}
              defaultValue={objectif.description ?? ""}
              placeholder="Contexte, précisions (optionnel)."
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="objectif-leviers">Leviers</Label>
            <Textarea
              id="objectif-leviers"
              name="leviers"
              rows={4}
              defaultValue={objectif.leviers.join("\n")}
              placeholder={"Un levier par ligne"}
            />
            <p className="text-xs text-muted-foreground">Un levier par ligne.</p>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="objectif-date-fin">Date de fin</Label>
            <Input
              id="objectif-date-fin"
              name="date_fin"
              type="date"
              className="w-fit"
              defaultValue={objectif.date_fin ?? undefined}
            />
            <p className="text-xs text-muted-foreground">
              Laisse vide pour un objectif permanent.
            </p>
          </div>

          <Button type="submit" size="sm">
            Enregistrer
          </Button>
        </form>
      </details>

      <div className="space-y-8">
        <section className="space-y-2">
          <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            But
          </h2>
          {objectif.but ? (
            <p className="whitespace-pre-line text-sm leading-relaxed">
              {objectif.but}
            </p>
          ) : (
            <p className="text-sm italic text-muted-foreground">
              Pas encore défini.
            </p>
          )}
        </section>

        {objectif.description ? (
          <section className="space-y-2">
            <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Description
            </h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {objectif.description}
            </p>
          </section>
        ) : null}

        <section className="space-y-2">
          <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Leviers
          </h2>
          {objectif.leviers.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {objectif.leviers.map((levier, index) => (
                <li key={`${levier}-${index}`}>
                  <Badge variant="outline">{levier}</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm italic text-muted-foreground">
              Aucun levier renseigné.
            </p>
          )}
        </section>

        <div className="space-y-8 border-t pt-8">
          <TachesSection objectifId={objectif.id} taches={taches} />
          <HabitudesSection
            objectifId={objectif.id}
            habitudes={habitudes}
            completions={completionsHabitudes}
          />
        </div>

        <section className="grid grid-cols-2 gap-4 border-t pt-6">
          <div className="space-y-1">
            <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Créé le
            </h2>
            <p className="text-sm">{formatDate(objectif.date_creation)}</p>
          </div>
          <div className="space-y-1">
            <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Date de fin
            </h2>
            <p className="text-sm">
              {objectif.date_fin ? (
                formatDate(objectif.date_fin)
              ) : (
                <span className="text-muted-foreground">
                  Permanent
                </span>
              )}
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
