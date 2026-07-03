/**
 * Couleur stable par Objectif, dérivée de son id (pas de stockage en base).
 * On hashe l'id en une teinte HSL ; saturation/luminosité fixes pour une
 * palette cohérente. Les valeurs utilisent l'alpha pour rester lisibles en
 * thème clair comme sombre.
 */
export interface ObjectifColor {
  /** Fond discret du bloc. */
  background: string;
  /** Bordure du bloc. */
  border: string;
  /** Pastille pleine (accent fort). */
  dot: string;
}

function hashToHue(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) % 360;
  }
  return hash;
}

export function objectifColor(id: string): ObjectifColor {
  const hue = hashToHue(id);
  return {
    background: `hsl(${hue} 70% 50% / 0.12)`,
    border: `hsl(${hue} 70% 50% / 0.45)`,
    dot: `hsl(${hue} 70% 55%)`,
  };
}
