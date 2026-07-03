"use client";

import { useState } from "react";

/**
 * Sélecteur d'heure forcé en 24h (heures + minutes), indépendant de la locale
 * du navigateur — contrairement à `<input type="time">` natif qui peut
 * s'afficher en AM/PM. Émet la valeur combinée `HH:mm` via un input caché.
 */

const selectClass =
  "h-9 rounded-lg border border-input bg-transparent px-2 text-sm tabular-nums outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTE_STEP = Array.from({ length: 12 }, (_, i) =>
  String(i * 5).padStart(2, "0"),
);

export function TimePicker24({
  name,
  id,
  defaultValue,
  required,
}: {
  name: string;
  id?: string;
  defaultValue?: string;
  required?: boolean;
}) {
  const initialHour = defaultValue ? defaultValue.slice(0, 2) : "";
  const initialMinute = defaultValue ? defaultValue.slice(3, 5) : "";

  const [hour, setHour] = useState(initialHour);
  const [minute, setMinute] = useState(initialMinute);

  // Conserve une minute personnalisée (non multiple de 5) déjà enregistrée.
  const minutes =
    initialMinute && !MINUTE_STEP.includes(initialMinute)
      ? [...MINUTE_STEP, initialMinute].sort()
      : MINUTE_STEP;

  const value = hour && minute ? `${hour}:${minute}` : "";

  return (
    <div className="flex items-center gap-1">
      <select
        id={id}
        aria-label="Heures"
        className={selectClass}
        value={hour}
        onChange={(e) => setHour(e.target.value)}
        required={required}
      >
        <option value="">--</option>
        {HOURS.map((h) => (
          <option key={h} value={h}>
            {h}
          </option>
        ))}
      </select>
      <span className="text-muted-foreground">:</span>
      <select
        aria-label="Minutes"
        className={selectClass}
        value={minute}
        onChange={(e) => setMinute(e.target.value)}
        required={required}
      >
        <option value="">--</option>
        {minutes.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>
      <input type="hidden" name={name} value={value} />
    </div>
  );
}
