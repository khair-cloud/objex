"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitNewObjectif, type NewObjectifState } from "./actions";

const initialState: NewObjectifState = { error: null };

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="animate-spin" />
          Création…
        </>
      ) : (
        "Créer l'objectif"
      )}
    </Button>
  );
}

export function ObjectifForm() {
  const [state, formAction] = useActionState(submitNewObjectif, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Label htmlFor="nom">Nom</Label>
        <Input
          id="nom"
          name="nom"
          placeholder="Ex. Santé, Lancer Clavis…"
          autoFocus
          required
          aria-invalid={state.error ? true : undefined}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="but">But</Label>
        <Textarea
          id="but"
          name="but"
          rows={2}
          placeholder="La définition concrète de « réussir » cet objectif."
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          rows={3}
          placeholder="Contexte, précisions (optionnel)."
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="leviers">Leviers</Label>
        <Textarea
          id="leviers"
          name="leviers"
          rows={4}
          placeholder={"Un levier par ligne\nEx. Coder\nRéseauter"}
        />
        <p className="text-xs text-muted-foreground">
          Un levier par ligne. Liste de rappel stratégique, non reliée aux
          tâches.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="date_fin">Date de fin</Label>
        <Input id="date_fin" name="date_fin" type="date" className="w-fit" />
        <p className="text-xs text-muted-foreground">
          Laisse vide pour un objectif permanent.
        </p>
      </div>

      {state.error ? (
        <p className="text-sm text-destructive">{state.error}</p>
      ) : null}

      <div className="flex items-center gap-3">
        <SubmitButton />
        <Button variant="ghost" render={<Link href="/objectifs" />}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
