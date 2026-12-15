# Google Calendar Bookings Setup

The dashboard now has a Bookings page that is separate from the business Calendar agenda. The integration reads Google Calendar events server-side and does not write to Google or store a second copy of bookings.

## Configure a read-only connection

Create or select a Google Cloud project, enable the Google Calendar API, create an OAuth 2.0 Web application client, and authorize the calendar owner for offline access with this least-privilege scope:

`https://www.googleapis.com/auth/calendar.events.readonly`

Obtain a refresh token for that authorization and add these values to the server environment (for local development, `.env.local`):

```dotenv
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REFRESH_TOKEN=
GOOGLE_CALENDAR_ID=primary
BUSINESS_TIME_ZONE=Asia/Karachi
GOOGLE_BOOKING_TITLE_KEYWORDS=appointment,booking,consultation,discovery call,intro call
```

Keep client secrets and refresh tokens server-only. Restart the application after changing them. `GOOGLE_CALENDAR_ID` can be `primary` or the calendar's ID. Customize the comma-separated title/description terms to match the appointment schedule names used by the business.

The server refreshes short-lived OAuth access tokens using Google's token endpoint, then reads event details and links from the Calendar Events API. It requests a rolling one-year past and future window and removes duplicate event IDs from each response. The integration classifies only timed default events that have a non-self guest and match one of the configured appointment terms. This avoids showing ordinary agenda events by default; review the terms against the actual Google appointment schedule titles when connecting the account.

## What users see

- With no credentials configured, the page displays fictional sample appointments with a visible **Demo data** label and a clear disconnected message.
- With configured credentials, it displays Google events that pass the booking filter. Changes and cancellations are reflected on refresh from Google.
- Authorization or API failures show an error; they do not silently fall back to sample bookings while claiming Google is connected.
- The page uses `BUSINESS_TIME_ZONE` for date filters and display. Missing guest contact fields remain blank or say they were not provided.

The repository has no prior Google Calendar OAuth integration. Calendar remains its existing agenda screen and is not populated from the Bookings feed.

Official references: [Google Calendar Events list](https://developers.google.com/workspace/calendar/api/v3/reference/events/list), [Google OAuth web-server flow and offline refresh tokens](https://developers.google.com/identity/protocols/oauth2/web-server), and [Google OAuth scopes](https://developers.google.com/identity/protocols/oauth2/scopes).
