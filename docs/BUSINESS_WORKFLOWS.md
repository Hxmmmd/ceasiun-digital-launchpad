# Business Workflows

## Inquiry to client

1. A prospect submits a validated public inquiry. Store contact details, organization when known, country, requested services, description, source, and creation time.
2. Authorized staff review, assign, respond, record internal notes, and create follow-up reminders. An inquiry remains distinct from a qualified lead.
3. Convert a qualified inquiry to one lead while retaining original inquiry data and history. Repeated conversion must not create duplicates.
4. Sales staff manage pipeline stage (New, Contacted, Qualified, Discovery, Proposal Sent, Negotiation, Won, Lost, On Hold) independently from Cold/Warm/Hot temperature. Record expected value/date and lost reason where applicable.
5. Convert a Won lead to a client account associated with a company and contacts. Preserve source and conversion history, and make the resulting client available to project setup.
6. Link projects to a stable client account and organization identifier; retain legacy organization text while existing data is transitioned.

## Follow-up and schedule

Follow-ups belong to an inquiry or lead, have an owner and due time, and can be completed or rescheduled. Overdue and upcoming reminders should be visible to the owner and authorized managers. Calendar integration is a later slice after shared scheduling/visibility policy is defined.

Bookings are external customer appointments and remain separate from the general business Calendar agenda. The current Bookings page reads timed Google Calendar events server-side using configured OAuth refresh-token credentials and a title/description keyword plus external-attendee filter. Without credentials, it shows labelled sample bookings. See `GOOGLE_CALENDAR_BOOKINGS_SETUP.md` for setup and matching limits.

## Delivery and finance dependencies

Client account -> contracted service/engagement -> project(s) -> tasks/milestones/deliverables -> client-visible reporting. Quotations and generated invoices are documents; accounting requires separate verified journal, receivable/payable, payment, tax, and reporting workflows linked to the same client identity.
