import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/business-data-mode";
import { getDemoDashboardData } from "@/lib/demo-dashboard";

export async function GET() {
    if (!isDemoMode())
        return NextResponse.json(
            {
                error: "The shared dashboard data service is not configured in database mode.",
            },
            { status: 503 },
        );
    const dashboard = await getDemoDashboardData();
    if (!dashboard)
        return NextResponse.json(
            { error: "Demo user is unavailable." },
            { status: 503 },
        );
    return NextResponse.json(dashboard);
}
