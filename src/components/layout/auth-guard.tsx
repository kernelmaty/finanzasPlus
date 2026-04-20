"use client";

import { useEffect } from "react";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/providers/auth-provider";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { configured, loading, session } = useAuth();

  useEffect(() => {
    if (!loading && configured && !session) {
      router.replace("/auth");
    }
  }, [configured, loading, router, session]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="glass-panel fintech-ring flex max-w-sm flex-col items-center gap-4 rounded-[32px] border border-white/60 px-8 py-10 text-center">
          <div className="rounded-2xl bg-primary/10 p-3 text-primary">
            <LoaderCircle className="size-6 animate-spin" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Cargando tu espacio</h2>
            <p className="mt-2 text-sm text-muted">
              Estamos validando la sesión y preparando tus finanzas.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (configured && !session) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="glass-panel fintech-ring flex max-w-sm flex-col items-center gap-4 rounded-[32px] border border-white/60 px-8 py-10 text-center">
          <div className="rounded-2xl bg-secondary/10 p-3 text-secondary">
            <ShieldCheck className="size-6" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Redirigiendo al acceso</h2>
            <p className="mt-2 text-sm text-muted">
              Necesitás iniciar sesión para sincronizar datos reales con Supabase.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
