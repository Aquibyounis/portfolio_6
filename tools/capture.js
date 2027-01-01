import { chromium } from "playwright";
import process from "node:process";
const browser = await chromium.launch();
const folder = "docs/review/";
try {
    const sheets = [];
    for (const width of [1440, 390]) {
        const mobile = width === 390;
        const page = await browser.newPage({
            viewport: { width, height: mobile ? 844 : 900 },
            reducedMotion: mobile ? "reduce" : "no-preference",
        });
        page.on("pageerror", (e) => console.error(e));
        await page.goto(process.argv[2] || "http://localhost:4173/");
        await page.waitForSelector("h1");
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(1800);
        await page.getByRole("button", { name: "Ask Peanut" }).click();
        await page.getByRole("dialog").waitFor();
        await page.screenshot({ path: folder + width + "-peanut.jpg", quality: 92 });
        await page.keyboard.press("Escape");
        await page.getByRole("button", { name: "Page menu" }).click();
        await page.waitForTimeout(800);
        await page.screenshot({ path: folder + width + "-menu.jpg", quality: 92 });
        await page.keyboard.press("Escape");
        await page.waitForTimeout(600);
        for (const name of ["home", "island", "about", "experience", "skills", "work", "lab", "contact"]) {
            if (name === "island") await page.locator(".island:not(.page-menu) button").click();
            else if (name === "contact")
                await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
            else await page.locator("#" + name).evaluate((el) => scrollTo(0, el.offsetTop));
            await page.waitForTimeout(720);
            const data = await page.screenshot({ path: folder + width + "-" + name + ".jpg", quality: 92 });
            sheets.push(
                '<img width="' +
                    (mobile ? 148 : 352) +
                    '" src="data:image/jpeg;base64,' +
                    data.toString("base64") +
                    '">',
            );
            if (name === "experience") {
                for (const [i, role] of ["role", "internship"].entries()) {
                    const summary = page.locator(".event summary").nth(i);
                    await summary.click();
                    await page.waitForTimeout(800);
                    await summary.evaluate((el) =>
                        scrollTo(0, scrollY + el.getBoundingClientRect().top - 90),
                    );
                    await page.waitForTimeout(400);
                    await page.screenshot({ path: folder + width + "-" + role + ".jpg", quality: 92 });
                    await summary.click();
                }
            }
            if (!mobile && ["experience", "skills", "work"].includes(name)) {
                await page.evaluate((name) => {
                    const source = document.querySelector("#" + name + (name === "work" ? " h3" : " h2"));
                    const rect = source.getBoundingClientRect();
                    const start =
                        scrollY + rect.top + rect.height / 2 - innerHeight * (name === "work" ? 0.4 : 0.27);
                    const end = document.getElementById(
                        { experience: "skills", skills: "work", work: "lab" }[name],
                    ).offsetTop;
                    scrollTo(0, start + (end - start) * 0.77);
                }, name);
                await page.waitForTimeout(450);
                await page.screenshot({ path: folder + width + "-" + name + "-letters.jpg", quality: 92 });
            }
            if (name === "island") await page.keyboard.press("Escape");
        }
        for (const path of ["projects", "research", "hackathons", "certificates"]) {
            await page.goto(new URL("/" + path, page.url()).href);
            await page.waitForSelector("article");
            await page.evaluate(() => document.fonts.ready);
            await page.waitForTimeout(1500);
            await page.screenshot({ path: folder + width + "-" + path + ".jpg", quality: 92 });
            if (path === "research" || path === "hackathons") {
                if (path === "research") {
                    const paper = page.locator('canvas[data-page="1"]');
                    await paper.evaluate((el) => el.scrollIntoView({ block: "center" }));
                    await page.screenshot({ path: folder + width + "-pdf.jpg", quality: 92 });
                    const table = page.locator(".study-steps");
                    await table.evaluate((el) => el.scrollIntoView({ block: "center" }));
                    await page.screenshot({ path: folder + width + "-campus.jpg", quality: 92 });
                }
                const toggle = page.locator(".entry-toggle").first();
                await toggle.click();
                await toggle.evaluate((el) => el.scrollIntoView({ block: "start" }));
                await page.evaluate(() => scrollBy(0, -105));
                await page.waitForTimeout(1200);
                await page.screenshot({ path: folder + width + "-" + path + "-detail.jpg", quality: 92 });
            }
        }
        await page.close();
    }
    const sheet = await browser.newPage({ viewport: { width: 1070, height: 500 } });
    await sheet.setContent(
        '<body style="margin:0;background:#ccc;display:flex;align-items:flex-start;gap:2px;flex-wrap:wrap">' +
            sheets.join("") +
            "</body>",
    );
    await sheet.screenshot({ path: folder + "overview.jpg", fullPage: true, quality: 93 });
} finally {
    await browser.close();
}
