# Roles and Permissions

Demo mode simulates CRM scopes using synthetic team identities for local testing. It does not create authenticated employee accounts or bypass Better Auth in production.

## Current state

`User.role` is a nullable string, not a database enum. Better Auth disables client-provided role updates. The authenticated account roles are `admin`, `user`, and `client`; the Better Auth `client` role has no administrative permissions. Provisioning a Client account is restricted to the Super Admin and links it to a `ClientOrganization` through `ClientMembership`. Other business/team role labels (Manager, Employee, Affiliate Marketer, and job specializations) remain descriptive UI fields and do not grant backend permissions. A bootstrap flag protects the Super Admin account.

Existing user-management routes are restricted to the protected Super Admin. The team projects API currently allows Super Admin, Admin, Manager, and Employee, illustrating why each module needs an explicit policy rather than a generic team gate.

## CRM policy for the first vertical slice

| Role                                        | CRM access                                                      |
| ------------------------------------------- | --------------------------------------------------------------- |
| Super Admin, Admin                          | Full read/write, assignment, and conversion                     |
| Manager                                     | Team pipeline visibility and management                         |
| Sales Representative                        | Assigned inquiries/leads and related follow-ups                 |
| Other employees, Affiliate Marketer, Client | No internal CRM access unless a later explicit policy grants it |

## Client portal boundary

Client accounts are redirected away from `/dashboard` before internal dashboard providers mount. `/client-portal` resolves the organization only from the signed-in user's server-side membership and currently displays shared project names/status/update dates. It does not expose CRM, employee management, invoices, quotations, private notes, or internal dashboard APIs. Client password changes are mandatory on first login after admin provisioning; no skip action is provided. Password recovery remains available through the existing secure reset flow.

Sessions have a hard 24-hour lifetime with refresh disabled, so activity cannot extend a session past one day. Users must authenticate again after expiry.

Sales & Business Development employee category alone does not grant CRM access. A user's role and active status are checked server-side. Query scoping must enforce assignment restrictions even when a caller changes a record ID. Public intake has no authenticated CRM privileges and accepts only validated public fields.

## Required controls

- Centralize actor resolution and authorization; apply it to every API operation and server-rendered CRM page.
- Use organization membership to scope any future client portal records; never trust a client-supplied organization or account ID.
- Audit assignment changes and conversions with actor, target, action, timestamp, and safe summary.
- Keep private notes internal and omit them from public response shapes.
- Extend this policy before adding finance, employee, or client portal actions.
