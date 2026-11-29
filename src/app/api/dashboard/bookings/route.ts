import { NextResponse } from "next/server";
import { hasDashboardAccess } from "@/lib/dashboard-auth.server";
import { getBookingFeed } from "@/lib/google-calendar-bookings";

export const dynamic = "force-dynamic";

export async function GET() {
    if (!(await hasDashboardAccess()))
        return NextResponse.json(
            { error: "Sign in to view bookings." },
            { status: 401 },
        );
    try {
        return NextResponse.json(await getBookingFeed(), {
            headers: { "Cache-Control": "no-store" },
        });
    } catch (error) {
        console.error("Unable to load Google Calendar bookings:", error);
        return NextResponse.json(
            {
                connected: false,
                error:
                    error instanceof Error
                        ? error.message
                        : "Bookings could not be loaded.",
            },
            { status: 502 },
        );
    }
}
