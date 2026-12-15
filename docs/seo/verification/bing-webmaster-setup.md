# Bing Webmaster Tools Setup — Ceasiun

---

## Steps to Verify

1. Go to [Bing Webmaster Tools](https://www.bing.com/webmasters)
2. Sign in with a Microsoft account
3. Add site: enter `https://ceasiun.com`
4. Choose "Auto-verify via Google Search Console" if GSC is already verified — this is the fastest path
   - OR choose XML file method: download `BingSiteAuth.xml`, place in `/public/`, redeploy

**Recommended:** Use the GSC auto-import path — it imports your sitemap and verifies in one step.

---

## After Verification

1. Submit sitemap: `https://ceasiun.com/sitemap.xml`
2. Check Crawl → Crawl Control — ensure Bingbot is not rate-limited too aggressively
3. Enable "Crawl Notifications" for crawl errors

---

## robots.ts Already Allows Bingbot

```ts
{ userAgent: "Bingbot", allow: "/" },
```

No action needed on robots.txt.

---

## Why Bing/Copilot Matters for AI Search

Bing powers Microsoft Copilot. Getting Ceasiun indexed in Bing feeds directly into Copilot AI answers. Combined with the `llms.txt` file and OAI-SearchBot access in `robots.ts`, this ensures Ceasiun content is discoverable across ChatGPT Search (which also uses Bing) and Copilot.
