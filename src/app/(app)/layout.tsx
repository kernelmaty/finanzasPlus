import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { AuthGuard } from "@/components/layout/auth-guard";
import { FinanceProvider } from "@/components/providers/finance-provider";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <FinanceProvider>
        <AppShell>{children}</AppShell>
      </FinanceProvider>
    </AuthGuard>
  );
}
