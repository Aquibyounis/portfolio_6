import { chromium } from "playwright";
import process from "node:process";
const browser = await chromium.launch();
try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 800 } });
    await page.goto(process.argv[2] || "http://localhost:4173/");
    await page.waitForSelector(".object canvas");
    await page.waitForTimeout(1300);
    const sample = await page.evaluate(async () => {
        const times = [];
        const sections = document.querySelectorAll("section");
        for (let n = 0; n <= 48; n++) {
            const t = (n * (sections.length - 1)) / 48;
            const section = sections[Math.floor(t)];
            scrollTo(
                0,
                n === 48
                    ? document.documentElement.scrollHeight
                    : section.offsetTop + (t % 1) * section.offsetHeight,
            );
            times.push(await new Promise(requestAnimationFrame));
        }
        const intervals = times
            .slice(1)
            .map((time, i) => time - times[i])
            .sort((a, b) => a - b);
        const canvas = document.querySelector(".object canvas");
        return {
            medianMs: intervals[24],
            p95Ms: intervals[45],
            meanMs: (times[48] - times[0]) / 48,
            heapMiB: performance.memory?.usedJSHeapSize / 1048576,
            resources: performance.getEntriesByType("resource").reduce((a, r) => a + r.transferSize, 0),
            drawingBuffer: [canvas.width, canvas.height],
        };
    });
    console.log(JSON.stringify(sample));
} finally {
    await browser.close();
}
