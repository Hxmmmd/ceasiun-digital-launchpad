import { NextResponse, type NextRequest } from "next/server";

/** Legacy WACRM URLs route into the Team dashboard; auth is checked by its
 * Better Auth session boundary and the protected CRM API handlers. */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const legacyDestinations: Array<[string, string]> = [
    ["/crm", "/dashboard"],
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
  ];
  const legacyPage = legacyDestinations.find(([source]) =>
    source === "/crm" ? pathname === source : pathname === source || pathname.startsWith(`${source}/`),
  );
  if (legacyPage) {
    const url = request.nextUrl.clone();
    url.pathname = `${legacyPage[1]}${pathname.slice(legacyPage[0].length)}`;
    return NextResponse.redirect(url, 308);
  }

  const inviteMatch = pathname.match(/^\/crm\/join\/([^/]+)\/?$/);
  if (inviteMatch) {
    const url = request.nextUrl.clone();
    url.pathname = `/dashboard/customer-operations/join/${inviteMatch[1]}`;
    return NextResponse.redirect(url, 308);
  }
  if (pathname === "/crm/forgot-password" || pathname === "/crm/reset-password") {
    const url = request.nextUrl.clone();
    url.pathname = pathname === "/crm/forgot-password" ? "/auth/forgot-password" : "/auth/reset-password";
    return NextResponse.redirect(url, 307);
  }
  if (["/crm/login", "/crm/signup", "/crm/auth/callback"].some((path) => pathname.startsWith(path))) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth";
    url.search = "";
    return NextResponse.redirect(url, 307);
  }
  return NextResponse.next({ request });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
