import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getEnv } from "@/lib/env";

// Server-only, cookie-free client for public reads. Keeping cookies and
// request headers out of this client lets public pages stay statically
// rendered and revalidated with ISR.
let publicClient: ReturnType<typeof createClient> | null = null;

export function createPublicClient() {
  if (publicClient) {
    return publicClient;
  }

  const {
    NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  } = getEnv();

  publicClient = createClient(
    NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );

  return publicClient;
}
