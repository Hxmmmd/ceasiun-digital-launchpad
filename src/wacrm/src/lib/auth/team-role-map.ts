import { roleRank, type AccountRole } from "./roles";

/** Maximum WACRM privilege a Team role may receive through the session bridge. */
export function teamRoleCeiling(teamRole: string | null | undefined): AccountRole | null {
  switch (teamRole) {
    case "admin":
      return "admin";
    case "Super Admin":
      return "owner";
    case "Admin":
      return "admin";
    case "Manager":
    case "Sales Representative":
      return "agent";
    default:
      return null;
  }
}

/** Fail closed if the linked WACRM account would exceed the Team role. */
export function teamRoleAllowsWacrmRole(
  teamRole: string | null | undefined,
  wacrmRole: AccountRole,
): boolean {
  const ceiling = teamRoleCeiling(teamRole);
  return ceiling !== null && roleRank(wacrmRole) <= roleRank(ceiling);
}
