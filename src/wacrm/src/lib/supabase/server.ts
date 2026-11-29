import "server-only";
import { createWacrmTeamClient } from "@/lib/wacrm-team-identity.server";

/** Server-side CRM operations use the active Team cookie and the Prisma store. */
export async function createClient() {
  const { supabase } = await createWacrmTeamClient();
  return supabase;
}
