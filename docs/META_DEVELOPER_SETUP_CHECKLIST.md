# Meta Developer Setup Checklist

Use this checklist before enabling external Instagram or Messenger accounts. The application code alone does not grant access to customer assets.

For the WhatsApp Marketing Messages Ads Insights panel, configure a numeric Meta ad account ID in WhatsApp settings and ensure the saved token has `ads_read` access to that account. The dashboard report is at ad-account level; it does not attribute Ads Insights totals to a specific CRM broadcast. A missing ID or rejected/unavailable Meta request leaves the report unavailable rather than fabricating campaign results.

## Meta app and business

- [ ] Configure account-scoped credentials in CRM Settings → Channels → Meta Developer app settings. Enter Meta-issued app ID/secret, optional Instagram-specific credentials, and the stable public CRM origin. The callback URL is derived from that origin. App secrets and webhook verify tokens are encrypted and never returned by the settings API; blank secret fields preserve existing values. A webhook verify token can be generated in the panel and is displayed only once.

- [ ] Create or select the Meta Developer App owned by the organization that will operate the CRM.
- [ ] Add only the products needed for the intended channels: WhatsApp, Instagram API, and/or Messenger.
- [ ] Set the app's public privacy policy, data deletion instructions/callback, terms, and contact details.
- [ ] Configure app domains and HTTPS OAuth redirect URIs for the deployed hostname.
- [ ] Configure `META_APP_ID`, `META_APP_SECRET`, and the chosen `META_GRAPH_API_VERSION` in the server-side secret manager. Never put secrets in client bundles or source control.
- [ ] Configure `META_OAUTH_REDIRECT_URI` as the exact same-origin callback `https://<NEXT_PUBLIC_SITE_URL-host>/crm/api/meta/oauth/callback` and register it in the Meta app. `NEXT_PUBLIC_SITE_URL` must use that same origin.
- [ ] For separate Instagram app credentials, configure `META_INSTAGRAM_APP_ID` and `META_INSTAGRAM_APP_SECRET`; otherwise the Instagram flow falls back to `META_APP_ID` and `META_APP_SECRET`.
- [ ] Configure `BETTER_AUTH_SECRET` for OAuth state signing and a valid `ENCRYPTION_KEY` accepted by the existing WACRM AES-256-GCM encryption helper. Do not rotate an in-use key without a token/data re-encryption plan.
- [ ] Configure `META_WEBHOOK_VERIFY_TOKEN` as a strong random secret. Register the webhook callback `https://<NEXT_PUBLIC_SITE_URL-host>/crm/api/meta/webhooks` and this verify token in the Meta app.
- [ ] Subscribe the app webhook to the Instagram and Page fields required for the selected features, including message, delivery, read/seen, echo, and comment events where the channel/product supports them. The callback verifies the request using `META_INSTAGRAM_APP_SECRET` (Instagram) or `META_APP_SECRET` (Page/Messenger).
- [ ] Schedule `/crm/api/meta/webhooks/cron` with the `x-cron-secret` header set to `AUTOMATION_CRON_SECRET` so comment and direct-message events that could not finish in the immediate post-response window are retried. Do not expose the cron secret in a public URL.
- [ ] Local readiness audit (2026-11-24): local `.env.local` now has a valid generated `ENCRYPTION_KEY`, `META_WEBHOOK_VERIFY_TOKEN`, and `AUTOMATION_CRON_SECRET`. A read-only database check found no local encrypted WhatsApp token rows or Meta connections before generating the encryption key. The pre-existing `.env` key still has the wrong format; Next's `.env.local` override is required locally. No Meta App ID or real public deployment origin is available yet. No existing secret values were displayed.
- [ ] Confirm the required Business Portfolio ownership and business verification for the selected product and customer-asset model.
- [ ] If onboarding assets belonging to other businesses, confirm Meta Tech Provider requirements and business/access verification separately from App Review.

## WhatsApp Business Platform

- [ ] Link the intended WhatsApp Business Account and phone number to the Meta app.
- [ ] Grant only the required `whatsapp_business_messaging` and `whatsapp_business_management` access.
- [ ] Configure the app webhook callback and verify token; subscribe the WABA to the app and the required message/status/template fields.
- [ ] Ensure the app has the right access level for the businesses that will use it.
- [ ] Confirm approved message templates, opt-in collection, customer-service windows, rate/quality limits, and number registration.
- [ ] Check the WABA's current `marketing_messages_onboarding_status` in CRM settings. Meta says to prefer this field; `marketing_messages_lite_api_status` is deprecated from Graph API v24.0 onward. A connected Cloud API credential does not imply Marketing Messages API access.
- [ ] Before enabling the WhatsApp Marketing Messages API, obtain the required app/asset access, complete the applicable partner or business onboarding flow and accept the terms, then confirm the WABA is `ONBOARDED`. Request marketing insights access only if conversion reporting is being integrated. See Meta's [current onboarding guide](https://developers.facebook.com/documentation/business-messaging/whatsapp/marketing-messages/onboarding/).
- The campaign composer can select Meta's `/marketing_messages` delivery for WhatsApp campaigns. The server requires a fresh `ONBOARDED` check and current CRM WhatsApp marketing consent for recipients; status lookup failures do not fall back to Cloud API. This code path still needs an authorized onboarded WABA test, and Meta conversion reporting is not integrated.

## Instagram

Keep the existing /crm/api/meta/webhooks/cron scheduled in deployment. It refreshes still-valid Instagram Login tokens inside their final seven days; Meta requires the token to be at least 24 hours old and the app to have instagram_business_basic. Expired or revoked tokens require account reconnection. See Meta's [Business Login and token refresh guide](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/business-login).

The channel settings Disconnect action removes the token from this CRM and preserves local history; it does not revoke the app grant at Meta. The account owner must also remove the app through Meta's account settings to revoke that authorization.

- [ ] Confirm the account is an eligible Instagram Professional account.
- [ ] Choose Instagram Login for the Instagram-only product path, or Facebook Login for Business where Page-linked API coverage is required.
- [ ] For Instagram Login, request only needed scopes such as `instagram_business_basic`, `instagram_business_manage_messages`, and `instagram_business_manage_comments`.
- [ ] Configure the appropriate callback URI, OAuth state validation, token handling, and webhook subscriptions.
- [ ] Subscribe the Instagram account to supported webhook fields and confirm required Page subscriptions/business eligibility for the selected flow.
- [ ] Complete App Review/Advanced Access for access to accounts outside app roles and for webhook fields that require it.
- [ ] Validate comment, private-reply, messaging-window, media-type, ads, live, and Reels support for each feature before enabling it.

## Facebook Messenger and Page comments

- [ ] Select the Facebook Page and ensure the connecting user has the Page tasks required for messaging and moderation.
- [ ] Request only the needed permissions, including `pages_manage_engagement` for Page comment replies/moderation and, depending on enabled features, `pages_messaging`, `pages_manage_metadata`, `pages_read_engagement`, `pages_read_user_content` for Page post/comment history import, and `pages_show_list`. The inbox ownership refresh also needs the Page's `MESSAGING` task and Conversation Routing enabled; Meta returns `is_owner` only when routing is enabled.
- [ ] Subscribe the Page to Messenger message/status and Page Feed/comment webhook fields used by the CRM.
- [ ] Complete App Review and Advanced Access before onboarding external Pages where Meta requires it.
- [ ] Validate the standard messaging window and each eligible exception, comment private-reply timing, and the one-private-reply limit.
- [ ] Treat Marketing Messages as a separate opt-in product with its own eligibility and cadence controls; do not use it as general bulk messaging.
- [ ] Before enabling campaigns, validate the current Marketing Messages on Messenger and Instagram product documentation, eligibility/partner access for this app and each connected asset, required opt-in mechanism, platform-issued token webhook/API lifecycle, per-recipient send cadence, unsubscribe handling, and delivery/reporting fields with Meta test assets. The CRM now has a customer-facing signed consent form and API consent intake, but neither issues Meta platform tokens. Do not use the legacy Messenger `notification_messages` Recurring Notifications flow for a new integration.

## Verification before production

- [ ] Use Meta test users, test Pages, test Instagram Professional accounts, and controlled WhatsApp recipients.
- [ ] Test OAuth state/CSRF rejection, revoked/expired tokens, missing permissions, disconnect, webhook signatures, duplicate events, and retries.
- [ ] Verify connected accounts, selected Page tasks, granted scopes, token expiry/refresh behavior, and disconnect/revocation handling with Meta test assets before enabling customer accounts.
- [ ] Confirm each signed webhook event is durably queued once, duplicate deliveries do not create duplicate event records, and failed persistence returns a retryable response to Meta.
- [ ] Confirm the app does not expose access tokens in HTML, client bundles, logs, diagnostics responses, or error messages.
- [ ] Confirm the deployment's webhook URL is publicly reachable over HTTPS and matches the Meta app configuration.
- [ ] Review current Meta product documentation and changelogs again before release; API versions and access requirements change.

## Separate processes

Business verification, Tech Provider verification/access verification, App Review/Advanced Access, and Meta Verified subscriptions are distinct. A Meta Verified subscription does not grant API permissions or replace app review.
