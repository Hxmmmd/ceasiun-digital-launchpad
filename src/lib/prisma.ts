import "dotenv/config";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../../generated/prisma/client";

// Use Neon's serverless driver for app traffic, including Cloudflare Workers.
// Prisma's CLI config keeps using the direct DATABASE_URL for schema operations.
const connectionString =
    process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL || "";

const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

export { prisma };
