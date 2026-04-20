"use client";

import { useState } from "react";
import { X } from "lucide-react";

import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-[1600px] gap-4 lg:grid-cols-[290px_minmax(0,1fr)]">
        <div className="glass-panel fintech-ring hidden rounded-[36px] border border-white/70 p-6 lg:block">
          <Sidebar />
        </div>

        <div className="animate-rise rounded-[36px] border border-white/70 bg-white/28 p-4 sm:p-6 lg:p-8">
          <Topbar onMenuClick={() => setMenuOpen(true)} />
          <main className="space-y-6">{children}</main>
        </div>
      </div>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/30"
            onClick={() => setMenuOpen(false)}
            aria-label="Cerrar menú"
          />
          <div className="glass-panel absolute inset-y-0 left-0 w-[88%] max-w-sm border-r border-white/60 p-6">
            <div className="mb-5 flex justify-end">
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="rounded-2xl border bg-white/80 p-3"
                aria-label="Cerrar navegación"
              >
                <X className="size-5" />
              </button>
            </div>
            <Sidebar onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
