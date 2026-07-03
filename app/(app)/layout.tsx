import Link from "next/link";

import { getObjectifs } from "@/lib/actions/objectifs";
import { SidebarNav } from "./sidebar-nav";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const objectifs = await getObjectifs("actif");

  return (
    <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col md:flex-row">
      <aside className="shrink-0 border-b p-3 md:w-56 md:border-r md:border-b-0 md:px-3 md:py-6">
        <Link
          href="/"
          className="mb-0 hidden px-3 text-base font-semibold tracking-tight md:mb-6 md:block"
        >
          Objex
        </Link>
        <SidebarNav
          objectifs={objectifs.map((o) => ({ id: o.id, nom: o.nom }))}
        />
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
