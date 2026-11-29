import puppeteer from "puppeteer";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const URL = "http://localhost:3000";

const viewports = [
    { name: "Desktop 1440", w: 1440, h: 900 },
    { name: "Laptop 1280", w: 1280, h: 800 },
    { name: "Tablet 1024", w: 1024, h: 768 },
    { name: "Tablet Portrait 768", w: 768, h: 1024 },
    { name: "Mobile 375", w: 375, h: 812 },
    { name: "Narrow Mobile 320", w: 320, h: 568 },
];

async function scrollToServices(page) {
    // Scroll to the services section
    await page.evaluate(() => {
        const el =
            document.querySelector(".services-desktop-grid") ||
            document.querySelector(".services-carousel-stage") ||
            document.querySelector(".services-showcase-container");
        if (el) el.scrollIntoView({ behavior: "instant", block: "start" });
    });
    await new Promise(r => setTimeout(r, 400));
}

async function run() {
    const browser = await puppeteer.launch({
        executablePath: CHROME,
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const results = [];

    for (const vp of viewports) {
        const page = await browser.newPage();
        await page.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: 1 });
        await page.goto(URL, { waitUntil: "networkidle2", timeout: 15000 });
        await new Promise(r => setTimeout(r, 800));

        await scrollToServices(page);

        const info = await page.evaluate((w) => {
            const grid = document.querySelector(".services-desktop-grid");
            const carousel = document.querySelector(".services-carousel-stage");
            const track = document.querySelector(".services-carousel-track");
            const cards = document.querySelectorAll(".service-list-card-static");
            const navBtns = document.querySelectorAll(".services-nav-btn");
            const progressRail = document.querySelector(".services-progress-rail");

            // Desktop: check grid columns
            let gridCols = null;
            if (grid) {
                const style = getComputedStyle(grid);
                gridCols = style.gridTemplateColumns;
            }

            // Mobile: check if track overflows
            let trackWidth = null;
            let stageWidth = null;
            if (track && carousel) {
                trackWidth = track.getBoundingClientRect().width;
                stageWidth = carousel.getBoundingClientRect().width;
            }

            // Check all cards Y positions (should all be on same baseline in carousel)
            const cardBoxes = Array.from(cards).map(c => {
                const r = c.getBoundingClientRect();
                return { top: r.top, bottom: r.bottom, left: r.left, width: r.width };
            });

            return {
                viewport: w,
                hasGrid: !!grid,
                hasCarousel: !!carousel,
                gridCols,
                trackWidth,
                stageWidth,
                cardCount: cards.length,
                navBtnCount: navBtns.length,
                hasProgressRail: !!progressRail,
                // first 3 card widths to check consistency
                cardWidths: cardBoxes.slice(0, 3).map(b => Math.round(b.width)),
                // carousel: all cards should have same top (they're in a flex row)
                cardTops: cardBoxes.slice(0, 3).map(b => Math.round(b.top)),
            };
        }, vp.w);

        // Take screenshot
        const shotPath = path.join(__dirname, `services-${vp.name.replace(/\s/g, "-")}.png`);
        await page.screenshot({ path: shotPath, fullPage: false });

        results.push({ viewport: vp.name, ...info, screenshot: shotPath });
        await page.close();
    }

    // Test carousel navigation smoothness (mobile)
    const mobilePage = await browser.newPage();
    await mobilePage.setViewport({ width: 375, height: 812, deviceScaleFactor: 1 });
    await mobilePage.goto(URL, { waitUntil: "networkidle2", timeout: 15000 });
    await new Promise(r => setTimeout(r, 800));
    await scrollToServices(mobilePage);

    // Click next 3 times and record card positions
    const navTest = [];
    for (let i = 0; i < 3; i++) {
        const before = await mobilePage.evaluate(() => {
            const track = document.querySelector(".services-carousel-track");
            if (!track) return null;
            return { transform: getComputedStyle(track).transform, top: track.getBoundingClientRect().top };
        });

        await mobilePage.click(".services-nav-btn.next");
        await new Promise(r => setTimeout(r, 500));

        const after = await mobilePage.evaluate(() => {
            const track = document.querySelector(".services-carousel-track");
            if (!track) return null;
            return { transform: getComputedStyle(track).transform, top: track.getBoundingClientRect().top };
        });

        navTest.push({ step: i + 1, before, after, topDelta: after && before ? after.top - before.top : null });
    }

    // Screenshot after navigation
    const navShotPath = path.join(__dirname, "services-mobile-nav-test.png");
    await mobilePage.screenshot({ path: navShotPath });
    await mobilePage.close();

    await browser.close();

    console.log("\n=== SERVICES SECTION VIEWPORT TESTS ===\n");
    for (const r of results) {
        const isDesktop = r.viewport.includes("Desktop") || r.viewport.includes("Laptop") || r.viewport.includes("1024");
        console.log(`[${r.viewport}]`);
        console.log(`  Mode: ${r.hasGrid ? "GRID ✓" : ""} ${r.hasCarousel ? "CAROUSEL ✓" : ""}`);
        if (r.hasGrid) {
            console.log(`  Grid columns: ${r.gridCols}`);
        }
        if (r.hasCarousel) {
            console.log(`  Stage width: ${r.stageWidth}px | Track width: ${r.trackWidth}px`);
        }
        console.log(`  Cards: ${r.cardCount} | Nav buttons: ${r.navBtnCount}`);
        console.log(`  Card widths (first 3): ${r.cardWidths.join(", ")}`);
        if (r.hasCarousel) {
            console.log(`  Card tops (should be same): ${r.cardTops.join(", ")}`);
        }
        console.log(`  Screenshot: ${r.screenshot}`);
        console.log();
    }

    console.log("=== CAROUSEL NAVIGATION TEST (mobile 375px) ===");
    for (const n of navTest) {
        const verticalDrift = Math.abs(n.topDelta ?? 0);
        const stable = verticalDrift < 2;
        console.log(`  Step ${n.step}: topDelta=${n.topDelta}px ${stable ? "✓ STABLE" : "⚠ VERTICAL DRIFT: " + n.topDelta + "px"}`);
    }
    console.log(`  Nav screenshot: ${navShotPath}`);
}

run().catch(e => { console.error(e); process.exit(1); });
