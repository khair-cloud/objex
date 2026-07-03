import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Lock } from "lucide-react";

import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Connexion · Objex",
};

export default async function ConnexionPage() {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (await verifySessionToken(token)) {
    redirect("/");
  }

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <div className="flex size-11 items-center justify-center rounded-xl border bg-muted text-foreground">
            <Lock className="size-5" aria-hidden />
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-semibold tracking-tight">Objex</h1>
            <p className="text-sm text-muted-foreground">
              Accès protégé. Entre ton mot de passe pour continuer.
            </p>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
