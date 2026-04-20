import type { Metadata } from "next";

import { RootProviders } from "@/components/providers/root-providers";

import "./globals.css";

export const metadata: Metadata = {
  title: "Finanzas AR",
  description:
    "MVP para gestión de finanzas personales en Argentina con tarjetas, billeteras virtuales e insights.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full">
      <body className="min-h-full bg-background text-foreground">
        <RootProviders>{children}</RootProviders>
      </body>
    </html>
  );
}
