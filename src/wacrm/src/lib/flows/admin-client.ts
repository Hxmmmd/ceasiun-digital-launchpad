import "server-only";
import { createWacrmPrismaDataClient } from "@/lib/wacrm-prisma-data.server";

/** System client for signed webhooks and background jobs. */
export function supabaseAdmin() {
  return createWacrmPrismaDataClient({
    teamUserId: "",
    teamRole: "Super Admin",
    accountId: "",
    accountRole: "owner",
    system: true,
  });
}
