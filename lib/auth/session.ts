/**
 * Session "mot de passe unique" (cf. architecture.md §4).
 *
 * Pas de table de sessions : le cookie contient un HMAC-SHA256 du mot de passe,
 * clé par SESSION_SECRET. On le recalcule pour vérifier. Si le mot de passe ou
 * le secret change, les anciens cookies deviennent invalides.
 *
 * Ce module est volontairement sans dépendance à `next/headers` afin de rester
 * importable depuis le middleware (Edge runtime). Il s'appuie uniquement sur la
 * Web Crypto API (`crypto.subtle`), disponible côté Edge comme côté Node.
 */

export const SESSION_COOKIE_NAME = "objex_session";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 365; // ~1 an (confort d'usage quotidien)

const encoder = new TextEncoder();

function requireEnv(name: "APP_PASSWORD" | "SESSION_SECRET"): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} doit être défini dans .env.local`);
  }
  return value;
}

function bufferToHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Comparaison à temps constant pour éviter les attaques temporelles. */
function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

async function hmacHex(message: string, key: string): Promise<string> {
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    cryptoKey,
    encoder.encode(message),
  );
  return bufferToHex(signature);
}

/** Jeton de session = HMAC(mot de passe, clé = secret). */
export async function createSessionToken(): Promise<string> {
  return hmacHex(requireEnv("APP_PASSWORD"), requireEnv("SESSION_SECRET"));
}

/** Vérifie le mot de passe saisi face à APP_PASSWORD (temps constant). */
export function verifyAppPassword(input: string): boolean {
  return constantTimeEqual(input, requireEnv("APP_PASSWORD"));
}

/** Vérifie qu'un jeton de cookie correspond au jeton attendu. */
export async function verifySessionToken(
  token: string | undefined | null,
): Promise<boolean> {
  if (!token) return false;
  const expected = await createSessionToken();
  return constantTimeEqual(token, expected);
}

/** Attributs du cookie de session (httpOnly, signé, longue durée). */
export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}
