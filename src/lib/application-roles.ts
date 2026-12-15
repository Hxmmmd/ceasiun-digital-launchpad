export const PRIMARY_ROLES = [
    "SUPER_ADMIN",
    "TEAM",
    "CLIENT",
    "AFFILIATE_MARKETER",
] as const;

export type PrimaryRole = (typeof PRIMARY_ROLES)[number];

export const TEAM_DESIGNATIONS = [
    "MANAGER",
    "GRAPHIC_DESIGNER",
    "WEB_DEVELOPER",
    "MARKETER",
    "SEO_SPECIALIST",
] as const;

export type TeamDesignation = (typeof TEAM_DESIGNATIONS)[number];

export type RoleIdentity = {
    primaryRole?: string | null;
    role?: string | null;
    isBootstrapAdmin?: boolean | null;
};

/** Legacy user accounts remain unclassified until explicitly migrated. */
export function resolvePrimaryRole(user: RoleIdentity): PrimaryRole | null {
    if (user.isBootstrapAdmin || user.role === "admin") return "SUPER_ADMIN";
    if (PRIMARY_ROLES.includes(user.primaryRole as PrimaryRole))
        return user.primaryRole as PrimaryRole;
    if (user.role === "client") return "CLIENT";
    return null;
}
