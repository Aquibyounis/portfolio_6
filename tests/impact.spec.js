import { test, expect } from "@playwright/test";
test("impact ring reverses and stays off for reduced motion", async ({ page }, info) => {
    await page.goto("/");
    const ring = page.locator(".impact-wave");
    await expect(page.getByRole("heading")).toHaveCount(9);
    for (const p of [5.18, 5.75, 5.18, 5]) {
        await page.evaluate((t) => {
            const s = document.getElementById("scene-5");
            scrollTo(0, s.offsetTop + (t - 5) * s.offsetHeight);
        }, p);
        if (p === 5.18 && info.project.name === "desktop") await expect(ring).toBeVisible();
        else await expect(ring).toBeHidden();
    }
    const project = page.getByRole("link", { name: /Fresher Nav/ });
    await project.focus();
    await expect(project).toBeFocused();
    await expect(project).toHaveAttribute("href", /VIT_AP_COMPASS/);
});
