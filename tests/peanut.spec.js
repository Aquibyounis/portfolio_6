import { test, expect } from "@playwright/test";
test("Peanut renders replies, shares a session and links into research", async ({ page }) => {
    const sessions = [];
    await page.route("**/chat", (route) => {
        const body = route.request().postDataJSON();
        sessions.push(body.session_id);
        return route.fulfill({
            contentType: "text/plain",
            body: "**Campus study**\n\n- Faster answers\n\n|Model|Seconds|\n|---|---|\n|Llama|13.7|\n\n<script>bad()</script>",
        });
    });
    await page.goto("/");
    await page.getByRole("button", { name: "Meet Peanut" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "Explain Campus RAG" }).click();
    await expect(dialog.getByRole("table")).toContainText("13.7");
    await expect(dialog.locator("script")).toHaveCount(0);
    await dialog.getByRole("textbox").fill("Tell me about the paper");
    await dialog.getByRole("textbox").press("Enter");
    await expect(dialog.getByRole("table")).toHaveCount(2);
    expect(sessions[0]).toBeTruthy();
    expect(sessions[0]).toBe(sessions[1]);
    await dialog
        .getByRole("link", { name: /View Research/ })
        .last()
        .click();
    await expect(page.getByRole("table", { name: /How we designed/ }).getByRole("row")).toHaveCount(6);
    await expect(page.getByRole("table", { name: "Model comparison" })).toBeVisible();
});
test("Peanut has a local fallback and the page menu sits at the right edge", async ({ page }) => {
    await page.route("**/chat", (route) => route.abort());
    await page.goto("/certificates");
    const menu = page.getByRole("button", { name: "Page menu" });
    const island = page.getByRole("navigation");
    await expect(menu).toBeVisible();
    const a = await menu.boundingBox(),
        b = await island.boundingBox();
    expect(a.x - b.x - b.width).toBeGreaterThan(0);
    expect(page.viewportSize().width - a.x - a.width).toBeLessThanOrEqual(72);
    await page.getByRole("button", { name: "Ask Peanut" }).click();
    await page.getByRole("button", { name: "Show certificates" }).click();
    await expect(page.getByRole("log")).toContainText("Cloud Foundations");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("hero question opens once and the scroll button preserves drafts", async ({ page }) => {
    const messages = [];
    await page.route("**/chat", (route) => {
        messages.push(route.request().postDataJSON().message);
        return route.fulfill({ contentType: "text/plain", body: "**Here is an answer.**" });
    });
    await page.goto("/");
    const hero = page.getByRole("textbox", { name: "Ask Peanut about Aquib" });
    const dialog = page.getByRole("dialog");
    const launcher = page.getByRole("form", { name: "Peanut assistant" });
    await expect(hero).toBeVisible();
    const bounds = await launcher.boundingBox();
    expect(Math.abs(bounds.x + bounds.width / 2 - page.viewportSize().width / 2)).toBeLessThan(2);
    await hero.fill("Tell me about research");
    await hero.press("Enter");
    await expect(dialog.getByText("Here is an answer.")).toBeVisible();
    expect(messages).toHaveLength(1);
    await page.keyboard.press("Escape");
    await hero.fill("Tell me about skills");
    await page.getByRole("button", { name: "Send to Peanut" }).click();
    await expect(dialog.getByText("Here is an answer.")).toHaveCount(2);
    expect(messages).toHaveLength(2);
    await page.keyboard.press("Escape");
    await hero.fill("A draft");
    await page.evaluate(() => scrollTo(0, 300));
    await expect(launcher).toHaveAttribute("data-compact", "true");
    await page.getByRole("button", { name: "Ask Peanut", exact: true }).click();
    await expect(dialog.getByRole("textbox")).toHaveValue("A draft");
    await page.keyboard.press("Escape");
    await page.evaluate(() => scrollTo(0, 0));
    await expect(hero).toHaveValue("A draft");
});
test("skill cards are half width and the outline follows the pointer", async ({ page }) => {
    await page.goto("/");
    const row = page.locator(".skill-row").first();
    const width = await row.evaluate((el) => el.clientWidth);
    const card = await row.getByRole("listitem").first().boundingBox();
    expect(Math.abs(card.width - Math.max(120, Math.min(280, width * 0.195)))).toBeLessThan(1);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    const signature = page.getByRole("img", { name: "Aquib Younis", exact: true });
    await signature.hover();
    await expect(signature.locator(".outline-light")).toHaveCSS("opacity", "1");
    await expect(signature.locator(".outline-light")).toHaveCSS("mask-image", /70px/);
    expect(await signature.evaluate((el) => el.getBoundingClientRect().bottom)).toBeCloseTo(
        page.viewportSize().height,
        0,
    );
});
