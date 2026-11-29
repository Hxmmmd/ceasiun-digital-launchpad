import { NextResponse, type NextRequest } from "next/server";

const legacyDestinations: Array<[string, string]> = [
    ["/crm/dashboard", "/dashboard"],
    ["/crm/inbox", "/dashboard/customer-operations/inbox"],
    ["/crm/notifications", "/dashboard/customer-operations/notifications"],
    ["/crm/contacts", "/dashboard/customer-operations/contacts"],
    ["/crm/pipelines", "/dashboard/customer-operations/pipeline"],
    ["/crm/broadcasts", "/dashboard/customer-operations/broadcasts"],
    ["/crm/automations", "/dashboard/customer-operations/automations"],
    ["/crm/flows", "/dashboard/customer-operations/flows"],
    ["/crm/agents", "/dashboard/customer-operations/agents"],
    ["/crm/settings", "/dashboard/customer-operations/settings"],
    ["/crm", "/dashboard"],
];

/**
 * Keep legacy CRM URLs working in the Edge Middleware runtime supported by
 * OpenNext. Session checks remain in the dashboard layout and API handlers.
 */
export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const normalizedPath = pathname.toLowerCase();
    const legacyPage = legacyDestinations.find(([source]) =>
        source === "/crm"
            ? normalizedPath === source
            : normalizedPath === source ||
              normalizedPath.startsWith(`${source}/`),
    );

    if (legacyPage) {
        const url = request.nextUrl.clone();
        url.pathname = `${legacyPage[1]}${pathname.slice(legacyPage[0].length)}`;
        return NextResponse.redirect(url, 308);
    }

    const inviteMatch = pathname.match(/^\/crm\/join\/([^/]+)\/?$/i);
    if (inviteMatch) {
        const url = request.nextUrl.clone();
        url.pathname = `/dashboard/customer-operations/join/${inviteMatch[1]}`;
        return NextResponse.redirect(url, 308);
    }

    if (
        normalizedPath === "/crm/forgot-password" ||
        normalizedPath === "/crm/reset-password"
    ) {
        const url = request.nextUrl.clone();
        url.pathname =
            normalizedPath === "/crm/forgot-password"
                ? "/auth/forgot-password"
                : "/auth/reset-password";
        return NextResponse.redirect(url, 307);
    }

    if (
        ["/crm/login", "/crm/signup", "/crm/auth/callback"].some(
            (path) =>
                normalizedPath === path ||
                normalizedPath.startsWith(`${path}/`),
        )
    ) {
        const url = request.nextUrl.clone();
        url.pathname = "/auth";
        url.search = "";
        return NextResponse.redirect(url, 307);
    }

    return NextResponse.next({ request });
}

export const config = {
    // Next's matcher syntax is case-sensitive. The broad matcher lets the
    // redirect logic retain legacy case-insensitive CRM URLs while excluding
    // framework assets and common public images.
    matcher: [
        "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    ],
};
