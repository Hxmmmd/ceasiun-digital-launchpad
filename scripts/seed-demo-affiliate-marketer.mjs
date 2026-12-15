import dotenv from "dotenv";
import { randomUUID } from "node:crypto";
import pg from "pg";
import { hashPassword } from "better-auth/crypto";

dotenv.config({ path: ".env.local" });
dotenv.config();

const email = "affiliate.demo@ceasiun.example";
const password = process.env.DEMO_AFFILIATE_PASSWORD || "AffDemo!2026#Local";
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required.");
const databaseHost = new URL(connectionString).hostname;
if (!["localhost", "127.0.0.1", "::1"].includes(databaseHost)) {
    throw new Error("Demo account seeding is restricted to a localhost database.");
}

const client = new pg.Client({ connectionString });
await client.connect();
try {
    await client.query("BEGIN");
    const existing = await client.query(
        'SELECT id, role FROM "user" WHERE LOWER(email) = $1 FOR UPDATE',
        [email],
    );
    if (existing.rows[0]) {
        if (existing.rows[0].role !== "Affiliate Marketer") {
            throw new Error("The demo email is already used by a different account type.");
        }
        await client.query("COMMIT");
        process.stdout.write(`Demo Affiliate Marketer already exists: ${email}\n`);
    } else {
        const userId = randomUUID();
        const now = new Date();
        const passwordHash = await hashPassword(password);
        await client.query(
            'INSERT INTO "user" (id, name, email, "emailVerified", "createdAt", "updatedAt", phone, role, "isActive") VALUES ($1, $2, $3, TRUE, $4, $4, $5, $6, TRUE)',
            [userId, "Demo Affiliate Marketer", email, now, "+923001234567", "Affiliate Marketer"],
        );
        await client.query(
            'INSERT INTO "account" (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, $6, $6)',
            [randomUUID(), userId, "credential", userId, passwordHash, now],
        );
        await client.query(
            'INSERT INTO user_profile (id, "userId", "firstName", "lastName", "addressLine", city, country, notes, "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $9)',
            [randomUUID(), userId, "Demo", "Affiliate Marketer", "1 Demo Street", "Lahore", "Pakistan", "Local demo account for the Affiliate Marketer role.", now],
        );
        await client.query(
            'INSERT INTO user_audit_log (id, "actorId", "targetUserId", action, summary) VALUES ($1, $2, $2, $3, $4)',
            [randomUUID(), userId, "account.demo_seeded", "Created local demo Affiliate Marketer account."],
        );
        await client.query("COMMIT");
        process.stdout.write(`Created local demo Affiliate Marketer: ${email}\nInitial password: ${password}\n`);
    }
} catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
} finally {
    await client.end();
}
