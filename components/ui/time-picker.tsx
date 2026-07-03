"use client";

import { useState } from "react";

import { Input } from "@/components/ui/input";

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

function useTimeValue(
  defaultValue: string | undefined,
  onChange?: (value: string) => void,
) {
  const initialHour = defaultValue ? defaultValue.slice(0, 2) : "";
  const initialMinute = defaultValue ? defaultValue.slice(3, 5) : "";

  const [hour, setHour] = useState(initialHour);
  const [minute, setMinute] = useState(initialMinute);

  const minutes =
    initialMinute && !MINUTE_STEP.includes(initialMinute)
      ? [...MINUTE_STEP, initialMinute].sort()
      : MINUTE_STEP;

  const value = hour && minute ? `${hour}:${minute}` : "";

  function updateHour(next: string) {
    setHour(next);
    const nextValue = next && minute ? `${next}:${minute}` : "";
    onChange?.(nextValue);
  }

  function updateMinute(next: string) {
    setMinute(next);
    const nextValue = hour && next ? `${hour}:${next}` : "";
    onChange?.(nextValue);
  }

  return { hour, minute, minutes, value, updateHour, updateMinute };
}

export function TimePicker24({
  name,
  id,
  defaultValue,
  required,
  onChange,
}: {
  /** Nom du champ caché soumis au formulaire. Omis si le parent gère la valeur. */
  name?: string;
  id?: string;
  defaultValue?: string;
  required?: boolean;
  onChange?: (value: string) => void;
}) {
  const { hour, minute, minutes, value, updateHour, updateMinute } =
    useTimeValue(defaultValue, onChange);

  return (
    <div className="flex items-center gap-1">
      <select
        id={id}
        aria-label="Heures"
        className={selectClass}
        value={hour}
        onChange={(e) => updateHour(e.target.value)}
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
        onChange={(e) => updateMinute(e.target.value)}
        required={required}
      >
        <option value="">--</option>
        {minutes.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>
      {name ? <input type="hidden" name={name} value={value} /> : null}
    </div>
  );
}

/** Date (`YYYY-MM-DD`) + heure 24h combinées en `YYYY-MM-DDTHH:mm` pour les formulaires. */
export function DateTimePicker24({
  name,
  id,
  defaultValue,
  required,
}: {
  name: string;
  id?: string;
  /** ISO ou `YYYY-MM-DDTHH:mm`. */
  defaultValue?: string;
  required?: boolean;
}) {
  const parsedDate = defaultValue
    ? defaultValue.includes("T")
      ? defaultValue.slice(0, 10)
      : formatIsoDate(defaultValue)
    : "";
  const parsedTime = defaultValue?.includes("T")
    ? defaultValue.slice(11, 16)
    : "";

  const [date, setDate] = useState(parsedDate);
  const [time, setTime] = useState(parsedTime);

  const value = date && time ? `${date}T${time}` : "";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        id={id}
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required={required}
        className="w-fit"
      />
      <TimePicker24
        defaultValue={parsedTime || undefined}
        required={required}
        onChange={setTime}
      />
      <input type="hidden" name={name} value={value} />
    </div>
  );
}

function formatIsoDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
