"use client";

import { useSyncExternalStore } from "react";

function subscribe(callback: () => void) {
  const interval = setInterval(callback, 60_000);
  return () => clearInterval(interval);
}

/** Minute courante (epoch / 60000) — bucketée pour limiter les re-rendus. */
function getSnapshot(): number | null {
  return Math.floor(Date.now() / 60_000);
}

/** Côté serveur : pas de ligne (évite tout mismatch d'hydratation). */
function getServerSnapshot(): number | null {
  return null;
}

export function NowLine({
  startHour,
  endHour,
  hourHeight,
}: {
  startHour: number;
  endHour: number;
  hourHeight: number;
}) {
  const minuteBucket = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  if (minuteBucket === null) return null;

  const now = new Date(minuteBucket * 60_000);
  const minutes = now.getHours() * 60 + now.getMinutes();
  if (minutes < startHour * 60 || minutes > endHour * 60) return null;

  const top = (minutes / 60 - startHour) * hourHeight;
  const label = now.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className="pointer-events-none absolute right-0 left-14 z-20 flex items-center"
      style={{ top }}
      aria-hidden
    >
      <span className="-ml-14 w-14 pr-2 text-right text-[10px] font-medium tabular-nums text-red-500">
        {label}
      </span>
      <span className="size-2 shrink-0 rounded-full bg-red-500" />
      <span className="h-px flex-1 bg-red-500/70" />
    </div>
  );
}
