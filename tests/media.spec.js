import { test, expect } from "@playwright/test";
test("gallery wraps, drags and enlarges the selected certificate", async ({ page }) => {
    await page.goto("/certificates");
    const gallery = page.getByRole("region", { name: "Certificate gallery" });
    await expect(gallery.getByRole("article").getByRole("img")).toHaveCount(7);
    await gallery.getByRole("button", { name: "Previous certificate" }).click();
    await expect(gallery.getByRole("button", { name: "Go to Cloud Foundations" })).toHaveAttribute(
        "aria-current",
        "true",
    );
    await gallery.getByRole("button", { name: "Inspect" }).click();
    await expect(page.getByRole("dialog").getByRole("img")).toBeVisible();
    await page.keyboard.press("Escape");
    await page.keyboard.press("ArrowRight");
    await expect(gallery.getByRole("button", { name: "Go to Generative AI Professional" })).toHaveAttribute(
        "aria-current",
        "true",
    );
    const stage = await page.locator(".gallery-stage").boundingBox();
    const x = stage.width / 2,
        y = stage.y + stage.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.wheel(0, 120);
    await expect(gallery.getByRole("button", { name: "Go to MERN Full Stack" })).toHaveAttribute(
        "aria-current",
        "true",
    );
    await page.waitForTimeout(650);
    await page.mouse.down();
    await page.mouse.move(x - Math.min(355, stage.width * 0.39), y, { steps: 8 });
    await page.mouse.up();
    await expect(gallery.getByRole("button", { name: "Go to MongoDB" })).toHaveAttribute(
        "aria-current",
        "true",
    );
    await expect(page.getByRole("dialog")).toHaveCount(0);
});
test("research pages and uploaded event evidence render", async ({ page }) => {
    await page.goto("/research");
    const preview = page.getByRole("region", { name: "Paper preview" });
    await expect(preview.getByRole("img")).toHaveAttribute("data-page", "1");
    await page.getByRole("button", { name: "Next paper page" }).click();
    await expect(preview.getByRole("img")).toHaveAttribute("data-page", "2");
    await page.getByRole("button", { name: "Zoom paper" }).click();
    expect(await preview.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    for (const [path, label] of [
        ["research", "Presentation certificate"],
        ["hackathons", "Supervity AI Hackathon participation certificate"],
    ]) {
        if (path === "hackathons") await page.goto("/hackathons");
        const image = page.getByRole("img", { name: label });
        await image.scrollIntoViewIfNeeded();
        await image.evaluate((el) => el.decode());
    }
});
test("direct destinations and persistent project particles", async ({ page }) => {
    await page.goto("/projects");
    const destinations = await page
        .getByRole("article")
        .getByRole("link")
        .evaluateAll((links) => links.map((a) => a.href));
    expect(destinations).toEqual(
        [
            "OCEANAI_assignment1",
            "VIT_AP_COMPASS_MODEL2",
            "VirtualAstronaut",
            "Smart_Notes_AI",
            "https://drive.google.com/drive/folders/12Hhw37UvApFXi1A5-Z6bDI8NH2ZUJyq5",
            "Shop-EZ",
        ].map((str) => (str.startsWith("https") ? str : "https://github.com/Aquibyounis/" + str)),
    );
    await page.goto("/");
    const next = page.getByRole("button", { name: "Next project" });
    const dots = page.locator(".artwork canvas");
    await dots.evaluate((el) => (el.dataset.original = "yes"));
    const reduced = await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
    for (const [i, pair] of ["At", "ea", "ae"].entries()) {
        if (i) await next.click();
        await expect(dots).toHaveAttribute("data-original", "yes");
        if (!reduced) {
            const glyphs = page.locator("#work h3 .travel-letter");
            await expect.poll(() => glyphs.allTextContents().then((chars) => chars.join(""))).toBe(pair);
            await page.evaluate(() => {
                const rect = document.querySelector("#work h3").getBoundingClientRect();
                const start = scrollY + rect.top + rect.height / 2 - innerHeight * 0.4;
                scrollTo(0, start + 0.77 * (document.querySelector("#lab").offsetTop - start));
            });
            await expect
                .poll(() =>
                    glyphs.evaluateAll((els) => {
                        const targets = [...document.querySelectorAll("#lab h2 div, #lab h2 span")].filter(
                            (el) => !el.children.length,
                        );
                        const first = targets.find((el) => el.textContent === "P");
                        if (!first || Number(first.style.opacity) <= 0 || Number(first.style.opacity) >= 1)
                            return false;
                        return (
                            els.length === 2 &&
                            els.every((el) => {
                                const end = targets.find(
                                    (char) => char.textContent === el.textContent.toLowerCase(),
                                );
                                if (!end || end.style.opacity !== "0") return false;
                                const from = el.parentElement.getBoundingClientRect(),
                                    to = end.getBoundingClientRect(),
                                    actual = el.getBoundingClientRect();
                                const x = (rect) => rect.left + rect.width / 2,
                                    y = (rect) => rect.top + rect.height / 2;
                                const progress = (x(actual) - x(from)) / (x(to) - x(from));
                                return (
                                    Math.abs(progress - 0.77) < 0.065 &&
                                    Math.abs(y(actual) - y(from) - progress * (y(to) - y(from))) < 10 &&
                                    actual.height <= Math.max(from.height, to.height) + 1
                                );
                            })
                        );
                    }),
                )
                .toBe(true);
            await page.locator("#work").evaluate((el) => scrollTo(0, el.offsetTop));
            await expect.poll(() => glyphs.first().evaluate((el) => el.style.transform)).toBe("");
        }
    }
});
