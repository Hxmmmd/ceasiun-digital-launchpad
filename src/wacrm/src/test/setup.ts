// Isolated deterministic secrets for unit tests. Never use these in a deployed app.
import { vi } from "vitest";

process.env.ENCRYPTION_KEY =
  "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
process.env.META_APP_SECRET = "unit-test-meta-app-secret";

// Route tests call handlers directly, outside Next's request async store.
// Replace only the host identity boundary while preserving each test's
// mocked Supabase client, role, and account data.
vi.mock("@/lib/wacrm-team-identity.server", async () => {
  const { createClient } = await import("@wacrm/lib/supabase/server");

  class WacrmTeamIdentityError extends Error {
    constructor(message: string, readonly status: 401 | 403 | 409 | 503 = 403) {
      super(message);
      this.name = "WacrmTeamIdentityError";
    }
  }

  async function createWacrmTeamClient() {
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) throw new WacrmTeamIdentityError("Sign in required.", 401);
    return {
      identity: {
        teamUserId: user.id,
        teamRole: "Super Admin",
        email: user.email ?? "test@example.com",
        teamName: user.user_metadata?.full_name ?? "Test User",
        supabaseUserId: user.id,
        accountId: "acct-1",
      },
      supabase,
      user,
    };
  }

  async function resolveTeamActor() {
    const { user } = (await createWacrmTeamClient());
    return {
      teamUserId: user.id,
      teamRole: "Super Admin",
      email: user.email ?? "test@example.com",
      teamName: user.user_metadata?.full_name ?? "Test User",
    };
  }

  return {
    WacrmTeamIdentityError,
    createWacrmTeamClient,
    resolveTeamActor,
    resolveWacrmTeamIdentity: async () => (await createWacrmTeamClient()).identity,
  };
});
