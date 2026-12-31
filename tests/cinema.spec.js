import { test, expect } from "@playwright/test";
test("island keyboard, selection and return", async ({ page }) => {
    await page.goto("/");
    const trigger = page.locator(".switch");
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: /Bleach.*Scene/ })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    for (const name of ["One Piece", "Naruto", "Bleach"]) {
        await trigger.click();
        const option = page.locator(".choice button").filter({ hasText: name });
        await expect(option).toBeVisible();
        await option.click();
        await expect(trigger).toContainText(name);
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
        await expect(trigger).toBeFocused();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
            page.viewportSize().width,
        );
    }
});
test("stage camera follows and reverses scroll or stays still", async ({ page }, info) => {
    await page.goto("/");
    const canvas = page.locator(".stage canvas");
    if (info.project.use.reducedMotion === "reduce") {
        await expect(canvas).toHaveCount(0);
        return;
    }
    await expect(canvas).toHaveAttribute("data-camera", "0.560", { timeout: 15000 });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

    await expect(canvas).toHaveAttribute("data-camera", "14.000");
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(canvas).toHaveAttribute("data-camera", "0.560");
});
test("static fallback keeps content and choices", async ({ page }) => {
    await page.addInitScript(() => {
        HTMLCanvasElement.prototype.getContext = () => null;
    });
    await page.goto("/");
    await expect(page.getByText(/Static scene/)).toBeVisible();
    await expect(page.getByRole("link", { name: /Explore/ })).toBeVisible();
    await page.setViewportSize({ width: 320, height: 650 });
    await page.locator(".switch").click();
    await expect(page.getByText("Naruto")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("chapters, skills, project links and motion teardown", async ({ page }, info) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await expect(page.getByRole("heading")).toHaveCount(9);
    for (const n of [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1, 0]) {
        await page.evaluate((n) => scrollTo(0, document.querySelectorAll("section")[n].offsetTop), n);
        await expect(page.locator(".switch")).toContainText("0" + (n + 1));
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
            page.viewportSize().width,
        );
    }
    await page.locator(".switch").click();
    await page.getByRole("link", { name: "Hollow", exact: true }).click();
    await expect(page.locator(".switch")).toContainText("05");
    const skill = page.locator("section summary").first();
    await skill.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("section details").first()).toHaveAttribute("open", "");
    const project = page.getByRole("link", { name: /Fresher Nav/ });
    await project.focus();
    await expect(project).toHaveAttribute("href", /VIT_AP_COMPASS/);
    if (info.project.name === "desktop") {
        await page.locator(".switch").click();
        await page.getByRole("button", { name: /Reduce motion/ }).click();
        await expect(page.locator("canvas")).toHaveCount(0);
        await expect(page.getByRole("heading")).toHaveCount(9);
    }
    expect(errors).toEqual([]);
});

test("intermediate camera and cut reverse to the same frame", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "Motion path");
    await page.goto("/");
    const canvas = page.locator("canvas");
    await expect(canvas).toHaveAttribute("data-camera", "0.560");
    async function seek(progress) {
        await page.evaluate(
            (t) =>
                scrollTo(
                    0,
                    document.querySelectorAll("section")[Math.floor(t)].offsetTop + (t % 1) * innerHeight,
                ),
            progress,
        );
        const z = progress === 1 ? 3 : progress === 5.16 ? 0.72 : 7;
        await expect(canvas).toHaveAttribute("data-camera", z.toFixed(3));
    }
    await seek(1);
    await seek(5.16);
    await expect(page.locator(".cut")).toBeVisible();
    await seek(6);
    await expect(page.locator(".cut")).toBeHidden();
    await seek(5.16);
    await expect(page.locator(".cut")).toBeVisible();
    await seek(1);
    await canvas.evaluate((el) => el.dispatchEvent(new Event("webglcontextlost", { cancelable: true })));
    await expect(page.getByText("Static scene")).toBeVisible();
    await expect(canvas).toHaveCount(0);
});
test("visitor controls sound and skips motion", async ({ page }) => {
    await page.goto("/");
    await page.locator(".switch").click();
    const sound = page.getByRole("button", { name: /Sound/ });
    await expect(sound).toHaveAttribute("aria-pressed", "false");
    await sound.click();
    await expect(sound).toHaveAttribute("aria-pressed", "true");
    await sound.click();
    await page.getByRole("button", { name: "Skip cinema" }).click();
    await expect(page.locator("canvas")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: /About me/ })).toBeInViewport();
});
