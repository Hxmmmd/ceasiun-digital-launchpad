// Transitional compatibility path for WACRM modules. Authentication and
// database access are provided by Team Better Auth + the Prisma API adapter.
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient as createPrismaClient } from "@wacrm/lib/prisma-data/client";

export function createClient() {
  // Legacy CRM modules still use Supabase's fluent query typings while their
  // requests are routed to the Team-authenticated Prisma endpoint.
  return createPrismaClient() as unknown as SupabaseClient;
}
