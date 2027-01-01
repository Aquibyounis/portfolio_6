import { chromium } from "playwright";
import process from "node:process";
const browser = await chromium.launch();
try {
    const context = await browser.newContext({
        viewport: { width: 1200, height: 750 },
        recordVideo: { dir: "test-results/video", size: { width: 960, height: 600 } },
    });
    const page = await context.newPage();
    const video = page.video();
    await page.goto(process.argv[2] || "http://localhost:5173/");
    await page.waitForTimeout(1800);
    await page.evaluate(async () => {
        for (const section of [...document.querySelectorAll("section,footer")].slice(1)) {
            const end = Math.min(
                section.getBoundingClientRect().top + scrollY,
                document.documentElement.scrollHeight - innerHeight,
            );
            const start = scrollY,
                t = performance.now();
            await new Promise((resolve) => {
                function step(now) {
                    const progress = Math.min(1, (now - t) / 2100);
                    scrollTo(0, start + (end - start) * progress);
                    if (progress < 1) requestAnimationFrame(step);
                    else resolve();
                }
                requestAnimationFrame(step);
            });
            await new Promise((r) => setTimeout(r, 700));
        }
    });
    await context.close();
    await video.saveAs("docs/review/scroll.webm");
} finally {
    await browser.close();
}
