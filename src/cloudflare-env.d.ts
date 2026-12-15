import type { BrowserWorker } from "@cloudflare/puppeteer";

declare global {
    interface CloudflareEnv {
        BROWSER: BrowserWorker;
        CEASIUN_PRIVATE_FILES: R2Bucket;
    }
}

export {};
