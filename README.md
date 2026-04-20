# Finanzas AR

MVP de gestión de finanzas personales pensado para Argentina, construido con `Next.js 16`, `React 19`, `TailwindCSS`, `Supabase` y `Recharts`.

## Qué incluye

- Auth con email usando Supabase Auth
- Dashboard mensual con ingresos, gastos, balance y gráfico por categoría
- CRUD de movimientos con inflación opcional
- Categorías editables
- Tarjetas con consumos en cuotas y cálculo de pagos pendientes
- Billeteras virtuales con saldo y rendimiento mensual estimado
- Alertas de vencimiento, gasto elevado y bajo saldo
- Insights automáticos y proyección del próximo mes
- Modo demo persistido en `localStorage` si todavía no configuraste Supabase

## Stack

- `Next.js App Router`
- `React 19`
- `TailwindCSS v4`
- `Supabase`
- `Recharts`
- `Vercel`

## Estructura

```text
src/
  app/
    (app)/
      alerts/
      cards/
      dashboard/
      transactions/
      wallets/
    auth/
  components/
    alerts/
    auth/
    cards/
    dashboard/
    layout/
    providers/
    transactions/
    ui/
    wallets/
  lib/
    finance.ts
    demo-data.ts
    env.ts
    supabase/
    types.ts
supabase/
  schema.sql
  seed.sql
```

## Cómo correrlo

1. Instalá dependencias:

```bash
npm install
```

2. Creá tu archivo de entorno:

```bash
cp .env.example .env.local
```

3. Cargá tus credenciales:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
```

4. En Supabase SQL Editor ejecutá [supabase/schema.sql](/C:/Users/maty/Desktop/web%20full%20finanzas/supabase/schema.sql).

5. Levantá el proyecto:

```bash
npm run dev
```

6. Abrí `http://localhost:3000` y registrá tu primer usuario desde `/auth`.

7. Si querés cargar datos de ejemplo, volvé al SQL Editor y ejecutá [supabase/seed.sql](/C:/Users/maty/Desktop/web%20full%20finanzas/supabase/seed.sql).

## Configuración en Supabase

Antes de probar login con email, dejá esto configurado en tu proyecto:

1. `Authentication` → `Providers` → `Email`
2. Activá `Enable Email provider`
3. Si querés entrar más rápido en local, podés desactivar `Confirm email`
4. `Authentication` → `URL Configuration`
5. `Site URL`: `http://localhost:3000`
6. `Redirect URLs`: agregá `http://localhost:3000/**`

Después:

1. Ejecutá [supabase/schema.sql](/C:/Users/maty/Desktop/web%20full%20finanzas/supabase/schema.sql)
2. Levantá la app con `npm run dev`
3. Registrate desde `http://localhost:3000/auth`
4. Si querés datos de ejemplo, ejecutá [supabase/seed.sql](/C:/Users/maty/Desktop/web%20full%20finanzas/supabase/seed.sql)

## Deploy en Vercel

- Importá el repo en Vercel
- Agregá las mismas variables `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- Deploy sin configuración extra

## Notas

- Si no configurás Supabase, la app igual abre en modo demo con datos persistidos en el navegador.
- Para producción conviene sumar confirmación de email, recuperación de contraseña y tests E2E.
