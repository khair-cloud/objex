import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { ObjectifForm } from "./objectif-form";

export const metadata: Metadata = {
  title: "Nouvel objectif · Objex",
};

export default function NouvelObjectifPage() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-10 sm:px-6">
      <Link
        href="/objectifs"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Objectifs
      </Link>

      <header className="mb-8">
        <h1 className="text-xl font-semibold tracking-tight">Nouvel objectif</h1>
        <p className="text-sm text-muted-foreground">
          Définis ce que tu veux accomplir et pourquoi.
        </p>
      </header>

      <ObjectifForm />
    </main>
  );
}
