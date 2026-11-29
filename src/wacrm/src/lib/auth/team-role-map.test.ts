import { describe, expect, it } from "vitest";
import { teamRoleAllowsWacrmRole, teamRoleCeiling } from "./team-role-map";

describe("Team to WACRM role mapping", () => {
  it("grants each Team role a fixed maximum CRM role", () => {
    expect(teamRoleCeiling("Super Admin")).toBe("owner");
    expect(teamRoleCeiling("Admin")).toBe("admin");
    expect(teamRoleCeiling("Manager")).toBe("agent");
    expect(teamRoleCeiling("Sales Representative")).toBe("agent");
    expect(teamRoleCeiling("Employee")).toBeNull();
  });

  it("rejects CRM privileges above the Team role", () => {
    expect(teamRoleAllowsWacrmRole("Manager", "viewer")).toBe(true);
    expect(teamRoleAllowsWacrmRole("Manager", "agent")).toBe(true);
    expect(teamRoleAllowsWacrmRole("Manager", "admin")).toBe(false);
    expect(teamRoleAllowsWacrmRole("Admin", "owner")).toBe(false);
    expect(teamRoleAllowsWacrmRole("Super Admin", "owner")).toBe(true);
  });
});
