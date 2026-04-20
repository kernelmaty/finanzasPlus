"use client";

import { useEffect, useState } from "react";
import { ArrowRight, DatabaseZap, LogIn, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AuthPanel() {
  const router = useRouter();
  const { configured, session, error, signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("demo@finanzas-ar.app");
  const [password, setPassword] = useState("Finanzas123!");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (session) {
      router.replace("/dashboard");
    }
  }, [router, session]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);

    const action = mode === "login" ? signIn : signUp;
    const result = await action(email, password);

    if (result.error) {
      setFeedback(result.error);
    } else if (mode === "register") {
      setFeedback(
        "Cuenta creada. Si activaste confirmación por email, revisá tu bandeja antes de entrar.",
      );
    } else {
      router.replace("/dashboard");
    }

    setSubmitting(false);
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-10">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(15,118,110,0.15),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(37,99,235,0.14),transparent_32%)]" />
      <div className="relative grid w-full max-w-6xl gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="glass-panel fintech-ring soft-grid rounded-[38px] border border-white/70 p-8 md:p-10">
          <Badge variant="info">Fintech UX · Mobile first</Badge>
          <h1 className="mt-6 max-w-xl text-5xl font-semibold tracking-tight text-balance text-foreground">
            Finanzas personales diseñadas para cuotas, inflación y billeteras ARS.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted">
            Este MVP combina dashboard, movimientos, tarjetas, cuentas virtuales y
            proyección del próximo mes en una sola experiencia.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              "Resumen del mes, gastos por categoría e insights automáticos.",
              "Tarjetas con consumo en cuotas y cuánto pagás este mes.",
              "Billeteras virtuales con saldo y rendimiento estimado.",
            ].map((item) => (
              <div
                key={item}
                className="rounded-[28px] border border-white/70 bg-white/60 p-5 text-sm text-muted"
              >
                {item}
              </div>
            ))}
          </div>
        </section>

        <Card className="rounded-[38px]">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">
                  {mode === "login" ? "Ingresar" : "Crear cuenta"}
                </CardTitle>
                <CardDescription>
                  {configured
                    ? "Usá Supabase Auth con email y contraseña."
                    : "Sin env vars, podés entrar al modo demo y recorrer toda la UI."}
                </CardDescription>
              </div>
              <Badge variant={configured ? "positive" : "warning"}>
                {configured ? "Auth listo" : "Demo mode"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-2 rounded-[24px] border bg-white/70 p-2">
              <button
                type="button"
                onClick={() => setMode("login")}
                className={`rounded-2xl px-4 py-3 text-sm font-medium transition ${
                  mode === "login"
                    ? "bg-primary text-white shadow-[0_12px_24px_rgba(15,118,110,0.18)]"
                    : "text-muted"
                }`}
              >
                <LogIn className="mr-2 inline size-4" />
                Login
              </button>
              <button
                type="button"
                onClick={() => setMode("register")}
                className={`rounded-2xl px-4 py-3 text-sm font-medium transition ${
                  mode === "register"
                    ? "bg-secondary text-white shadow-[0_12px_24px_rgba(37,99,235,0.18)]"
                    : "text-muted"
                }`}
              >
                <UserPlus className="mr-2 inline size-4" />
                Registro
              </button>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="vos@tuapp.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="password">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Mínimo 8 caracteres"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </div>

              {(feedback || error) && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
                  {feedback || error}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={submitting}>
                {mode === "login" ? "Entrar" : "Crear cuenta"}
                <ArrowRight className="size-4" />
              </Button>
            </form>

            {!configured ? (
              <div className="rounded-[28px] border border-dashed border-border bg-white/60 p-5">
                <div className="flex items-start gap-3">
                  <div className="rounded-2xl bg-secondary/10 p-3 text-secondary">
                    <DatabaseZap className="size-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Entrar en modo demo
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      La app funciona con datos locales hasta que conectes tu proyecto de
                      Supabase.
                    </p>
                  </div>
                </div>
                <Button
                  variant="secondary"
                  className="mt-4 w-full"
                  onClick={() => router.push("/dashboard")}
                >
                  Abrir dashboard demo
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
