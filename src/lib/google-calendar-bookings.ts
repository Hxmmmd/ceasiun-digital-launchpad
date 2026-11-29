export type Booking = {
    id: string;
    title: string;
    clientName: string;
    email: string;
    phone: string;
    start: string;
    end: string;
    status: "Confirmed" | "Tentative" | "Cancelled";
    source: "Google" | "Demo";
    details: string;
    eventUrl: string;
};

type CalendarEvent = {
    id?: string;
    summary?: string;
    description?: string;
    status?: string;
    eventType?: string;
    htmlLink?: string;
    start?: { dateTime?: string; date?: string };
    end?: { dateTime?: string; date?: string };
    organizer?: { email?: string };
    attendees?: Array<{
        email?: string;
        displayName?: string;
        self?: boolean;
        resource?: boolean;
        responseStatus?: string;
    }>;
};

const timezone = process.env.BUSINESS_TIME_ZONE || "Asia/Karachi";
const requiredGoogleSettings = [
    "GOOGLE_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
    "GOOGLE_REFRESH_TOKEN",
    "GOOGLE_CALENDAR_ID",
] as const;

export function hasGoogleCalendarCredentials() {
    return requiredGoogleSettings.every((name) => Boolean(process.env[name]));
}

function demoBookings(): Booking[] {
    const now = Date.now();
    const record = (
        id: string,
        title: string,
        clientName: string,
        email: string,
        startOffset: number,
        duration: number,
        status: Booking["status"],
        details: string,
    ): Booking => ({
        id,
        title,
        clientName,
        email,
        phone: "",
        start: new Date(now + startOffset).toISOString(),
        end: new Date(now + startOffset + duration).toISOString(),
        status,
        source: "Demo",
        details,
        eventUrl: "",
    });
    return [
        record(
            "demo-booking-today",
            "Website discovery appointment",
            "Amina Sheikh",
            "amina@saffron.example",
            60 * 60 * 1000,
            45 * 60 * 1000,
            "Confirmed",
            "Fictional sample booking. Google Calendar is not connected.",
        ),
        record(
            "demo-booking-upcoming",
            "Brand consultation",
            "Dawood Rafi",
            "dawood@orbit.example",
            26 * 60 * 60 * 1000,
            30 * 60 * 1000,
            "Tentative",
            "Fictional sample booking. Google Calendar is not connected.",
        ),
        record(
            "demo-booking-past",
            "Project intake call",
            "Mina Patel",
            "mina@northstar.example",
            -26 * 60 * 60 * 1000,
            60 * 60 * 1000,
            "Confirmed",
            "Fictional sample booking. Google Calendar is not connected.",
        ),
    ];
}

function isBookingEvent(event: CalendarEvent) {
    if (event.eventType && event.eventType !== "default") return false;
    const organizer = event.organizer?.email?.toLowerCase();
    const guests = (event.attendees || []).filter(
        (attendee) =>
            attendee.email &&
            !attendee.self &&
            !attendee.resource &&
            attendee.email.toLowerCase() !== organizer &&
            attendee.responseStatus !== "declined",
    );
    if (!guests.length) return false;
    const keywords = (
        process.env.GOOGLE_BOOKING_TITLE_KEYWORDS ||
        "appointment,booking,consultation,discovery call,intro call"
    )
        .split(",")
        .map((keyword) => keyword.trim().toLowerCase())
        .filter(Boolean);
    const searchable =
        `${event.summary || ""} ${event.description || ""}`.toLowerCase();
    return keywords.some((keyword) => searchable.includes(keyword));
}

function parsePhone(description: string) {
    const match = description.match(
        /(?:phone|mobile|tel)\s*[:-]?\s*(\+?[\d ()-]{7,20})/i,
    );
    return match?.[1]?.trim() || "";
}

function mapGoogleBooking(event: CalendarEvent): Booking | null {
    if (
        !event.id ||
        !event.start?.dateTime ||
        !event.end?.dateTime ||
        !isBookingEvent(event)
    )
        return null;
    const guests = (event.attendees || []).filter(
        (attendee) =>
            attendee.email &&
            !attendee.self &&
            !attendee.resource &&
            attendee.responseStatus !== "declined",
    );
    const client = guests[0];
    const start = event.start.dateTime;
    const end = event.end.dateTime;
    return {
        id: event.id,
        title: event.summary || "Client appointment",
        clientName:
            client?.displayName || client?.email?.split("@")[0] || "Client",
        email: client?.email || "",
        phone: parsePhone(event.description || ""),
        start,
        end,
        status:
            event.status === "cancelled"
                ? "Cancelled"
                : event.status === "tentative"
                  ? "Tentative"
                  : "Confirmed",
        source: "Google",
        details: event.description || "No additional details provided.",
        eventUrl: event.htmlLink || "",
    };
}

export async function getBookingFeed(): Promise<{
    connected: boolean;
    source: "Google" | "Demo";
    timezone: string;
    bookings: Booking[];
}> {
    if (!hasGoogleCalendarCredentials())
        return {
            connected: false,
            source: "Demo",
            timezone,
            bookings: demoBookings(),
        };

    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
            client_id: process.env.GOOGLE_CLIENT_ID!,
            client_secret: process.env.GOOGLE_CLIENT_SECRET!,
            refresh_token: process.env.GOOGLE_REFRESH_TOKEN!,
            grant_type: "refresh_token",
        }),
        cache: "no-store",
    });
    if (!tokenResponse.ok)
        throw new Error("Google Calendar authorization failed.");
    const token = (await tokenResponse.json()) as { access_token?: string };
    if (!token.access_token)
        throw new Error("Google did not return an access token.");

    const query = new URLSearchParams({
        timeMin: new Date(Date.now() - 365 * 86400000).toISOString(),
        timeMax: new Date(Date.now() + 365 * 86400000).toISOString(),
        singleEvents: "true",
        showDeleted: "true",
        orderBy: "startTime",
        maxResults: "2500",
    });
    const calendarId = encodeURIComponent(process.env.GOOGLE_CALENDAR_ID!);
    const unique = new Map<string, Booking>();
    let pageToken: string | undefined;
    do {
        if (pageToken) query.set("pageToken", pageToken);
        else query.delete("pageToken");
        const eventsResponse = await fetch(
            `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events?${query}`,
            {
                headers: { Authorization: `Bearer ${token.access_token}` },
                cache: "no-store",
            },
        );
        if (!eventsResponse.ok)
            throw new Error("Google Calendar bookings could not be loaded.");
        const payload = (await eventsResponse.json()) as {
            items?: CalendarEvent[];
            nextPageToken?: string;
        };
        for (const event of payload.items || []) {
            const booking = mapGoogleBooking(event);
            if (booking) unique.set(booking.id, booking);
        }
        pageToken = payload.nextPageToken;
    } while (pageToken);
    return {
        connected: true,
        source: "Google",
        timezone,
        bookings: [...unique.values()],
    };
}
