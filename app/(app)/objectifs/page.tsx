import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Target } from "lucide-react";

import { getObjectifs } from "@/lib/actions/objectifs";
import type { Objectif } from "@/lib/supabase/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Objectifs · Objex",
};

// Données issues de Supabase à chaque requête : pas de prérendu statique.
export const dynamic = "force-dynamic";

function ObjectifCard({ objectif }: { objectif: Objectif }) {
  return (
    <Link href={`/objectifs/${objectif.id}`} className="group block">
      <Card className="transition-colors group-hover:ring-foreground/20">
        <CardHeader>
          <CardTitle className="truncate">{objectif.nom}</CardTitle>
          {objectif.but ? (
            <CardDescription className="line-clamp-2">
              {objectif.but}
            </CardDescription>
          ) : (
            <CardDescription className="italic text-muted-foreground/70">
              Pas encore de but défini
            </CardDescription>
          )}
        </CardHeader>
      </Card>
    </Link>
  );
}

export default async function ObjectifsPage() {
  const [actifs, archives] = await Promise.all([
    getObjectifs("actif"),
    getObjectifs("archive"),
  ]);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <header className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Objectifs</h1>
          <p className="text-sm text-muted-foreground">
            Tout part d&apos;un Objectif.
          </p>
        </div>
        <Button render={<Link href="/objectifs/nouveau" />}>
          <Plus />
          Nouvel objectif
        </Button>
      </header>

      {actifs.length > 0 ? (
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {actifs.map((objectif) => (
            <ObjectifCard key={objectif.id} objectif={objectif} />
          ))}
        </section>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center">
          <div className="flex size-11 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <Target className="size-5" aria-hidden />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium">Aucun objectif actif</p>
            <p className="text-sm text-muted-foreground">
              Crée ton premier objectif pour commencer.
            </p>
          </div>
          <Button variant="outline" render={<Link href="/objectifs/nouveau" />}>
            <Plus />
            Nouvel objectif
          </Button>
        </div>
      )}

      {archives.length > 0 ? (
        <details className="mt-10 group">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            <span>Archivés</span>
            <Badge variant="secondary">{archives.length}</Badge>
          </summary>
          <section className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {archives.map((objectif) => (
              <ObjectifCard key={objectif.id} objectif={objectif} />
            ))}
          </section>
        </details>
      ) : null}
    </main>
  );
}
