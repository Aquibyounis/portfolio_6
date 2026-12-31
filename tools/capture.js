import { chromium } from "playwright";
import process from "node:process";
const browser = await chromium.launch();
const folder = "docs/film/";
try {
    const images = [];
    for (const width of [1366, 390]) {
        const mobile = width === 390;
        const context = await browser.newContext({
            viewport: { width, height: mobile ? 844 : 800 },
            reducedMotion: mobile ? "reduce" : "no-preference",
        });
        const p = await context.newPage();
        p.on("pageerror", (e) => console.log(e.message));
        p.on("console", (m) => {
            if (m.type() === "error") console.log(m.text().slice(0, 200));
        });
        await p.goto(process.argv[2] || "http://localhost:5173/");
        await p.waitForTimeout(2400);
        for (const i of mobile
            ? [0, 1, 2, 3, 4, 5, 6, 7, 8]
            : [0, 0.26, 1, 1.32, 2, 2.32, 3, 3.29, 4, 4.63, 5, 5.24, 6, 6.29, 7, 7.5, 8]) {
            await p.evaluate((i) => {
                const a = document.querySelectorAll("section")[Math.floor(i)];
                scrollTo(0, a.offsetTop + (i % 1) * a.offsetHeight);
            }, i);
            await p.waitForTimeout(400);
            if (!i)
                console.log(
                    await p.evaluate(() => [
                        document.querySelector("canvas")?.dataset.camera,
                        document.documentElement.scrollWidth,
                    ]),
                );
            const data = await p.screenshot({ path: folder + width + "-" + i + ".jpg", quality: 87 });
            images.push(
                '<img width="' +
                    (mobile ? 135 : 325) +
                    '" src="data:image/jpeg;base64,' +
                    data.toString("base64") +
                    '">',
            );
        }
        if (!mobile)
            console.log(
                await p.evaluate(async () => {
                    let a = [];
                    for (let i = 0; i < 25; i++) a.push(await new Promise(requestAnimationFrame));
                    return {
                        ms: (a.at(-1) - a[0]) / 24,
                        canvas: document.querySelector("canvas")?.dataset.camera,
                    };
                }),
            );
        await context.close();
    }
    const sheet = await browser.newPage({ viewport: { width: 990, height: 500 } });
    await sheet.setContent('<body style="margin:0;background:black">' + images.join("") + "</body>");
    await sheet.screenshot({ path: folder + "overview.jpg", fullPage: true });
} finally {
    await browser.close();
}
