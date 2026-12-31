import { expect, test } from "@playwright/test";

test("the app mounts and fills the viewport without horizontal overflow", async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/");
    const main = page.getByRole("main");
    await expect(main).toBeVisible();
    await expect(main).toHaveCSS("min-height", page.viewportSize().height + "px");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        page.viewportSize().width,
    );
    expect(errors).toEqual([]);
});
