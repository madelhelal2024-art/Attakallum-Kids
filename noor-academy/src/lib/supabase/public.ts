import "server-only";
import { createClient } from "@supabase/supabase-js";
import { publicEnv } from "@/lib/env";
import type { Database } from "./database.types";

/**
 * Cookie-less client for public, cacheable reads (catalogue, plans).
 * Runs as the `anon` role, so RLS only exposes published rows.
 */
export function createPublicClient() {
  return createClient<Database>(publicEnv.supabaseUrl(), publicEnv.supabasePublishableKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
