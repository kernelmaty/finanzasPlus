import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import {
  hasSupabaseCredentials,
  supabasePublicKey,
  supabaseUrl,
} from "@/lib/env";

export async function getSupabaseServerClient() {
  if (!hasSupabaseCredentials) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(
    supabaseUrl,
    supabasePublicKey,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // The server helper is optional in this MVP and may run in a
            // read-only request context while rendering.
          }
        },
      },
    },
  );
}
