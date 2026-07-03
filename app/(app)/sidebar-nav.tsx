"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, ChevronRight, Plus, Target } from "lucide-react";

import { cn } from "@/lib/utils";

type ObjectifItem = { id: string; nom: string };

const linkClass = (active: boolean) =>
  cn(
    "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
    active
      ? "bg-muted text-foreground"
      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
  );

export function SidebarNav({ objectifs }: { objectifs: ObjectifItem[] }) {
  const pathname = usePathname();
  const dansObjectifs =
    pathname === "/objectifs" || pathname.startsWith("/objectifs");
  const [open, setOpen] = useState(dansObjectifs);

  return (
    <nav className="flex gap-1 md:flex-col">
      <Link href="/" className={linkClass(pathname === "/")}>
        <CalendarDays className="size-4 shrink-0" />
        <span className="hidden md:inline">Aujourd&apos;hui</span>
      </Link>

      <div className="flex flex-col">
        <div className="flex items-center">
          <Link
            href="/objectifs"
            className={cn(linkClass(pathname === "/objectifs"), "flex-1")}
          >
            <Target className="size-4 shrink-0" />
            <span className="hidden md:inline">Objectifs</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={
              open ? "Replier les objectifs" : "Déplier les objectifs"
            }
            className="hidden rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground md:inline-flex"
          >
            <ChevronRight
              className={cn(
                "size-4 transition-transform",
                open && "rotate-90",
              )}
            />
          </button>
        </div>

        {open ? (
          <div className="mt-1 hidden flex-col gap-0.5 md:flex md:pl-4">
            {objectifs.length > 0 ? (
              objectifs.map((objectif) => {
                const href = `/objectifs/${objectif.id}`;
                return (
                  <Link
                    key={objectif.id}
                    href={href}
                    className={cn(
                      "truncate rounded-lg px-3 py-1.5 text-sm transition-colors",
                      pathname === href
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                    )}
                  >
                    {objectif.nom}
                  </Link>
                );
              })
            ) : (
              <p className="px-3 py-1.5 text-xs text-muted-foreground">
                Aucun objectif actif.
              </p>
            )}

            <Link
              href="/objectifs/nouveau"
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition-colors",
                pathname === "/objectifs/nouveau"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
            >
              <Plus className="size-3.5 shrink-0" />
              Ajouter un objectif
            </Link>
          </div>
        ) : null}
      </div>
    </nav>
  );
}
