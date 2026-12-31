import { test, expect } from "@playwright/test";
test("production excludes the design study", async ({ page }) => {
    await page.goto("/design-system");
    await expect(page.getByRole("main")).toBeEmpty();
});
test("editorial grid, fonts, native scroll and keyboard interaction", async ({ page }, info) => {
    await page.goto("http://127.0.0.1:5174/design-system");
    const button = page.getByRole("button", { name: "Toggle guides" });
    await expect(button).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    for (const name of ["Playfair Display", "Manrope", "JetBrains Mono"]) {
        expect(
            await page.evaluate(
                (font) =>
                    Array.from(document.fonts).some(
                        (face) => face.family.replaceAll('"', "") === font && face.status === "loaded",
                    ),
                name,
            ),
        ).toBe(true);
    }
    const reduce = info.project.use.reducedMotion === "reduce";
    await expect(button).toHaveCSS("transition-duration", reduce ? "0s" : "0.2s");
    await expect(page.getByRole("link")).toHaveCSS("transition-duration", reduce ? "0s" : "0.3s");
    await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
    await page.keyboard.press("Tab");
    await expect(button).toBeFocused();
    await expect(button).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Enter");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    for (const width of [page.viewportSize().width, 320, 767, 768, 1023, 1024, 1920]) {
        await page.setViewportSize({ width, height: 850 });
        const grid = page.locator("[data-grid]");
        const cols = width >= 1024 ? 12 : width >= 768 ? 8 : 4;
        await expect(grid.locator(":scope > :visible")).toHaveCount(cols);
        expect(await grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length)).toBe(
            cols,
        );
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    const defaults = await page.evaluate(() => {
        const img = document.createElement("img");
        document.body.append(img);
        const style = getComputedStyle(img);
        const result = [style.maxWidth, style.boxSizing];
        img.remove();
        return result;
    });
    expect(defaults).toEqual(["100%", "border-box"]);
});
