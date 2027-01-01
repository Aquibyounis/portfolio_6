import { test, expect } from "@playwright/test";
test("island opens with keyboard, closes with escape and navigates", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation");
    const toggle = nav.getByRole("button");
    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Tab");
    await expect(nav.getByRole("link", { name: "Home" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(toggle).toBeFocused();
    await toggle.click();
    await page.mouse.click(7, 350);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    for (const name of ["Work", "Lab", "Contact", "Home"]) {
        await toggle.click();
        await nav.getByRole("link", { name, exact: true }).click();
        await expect(toggle).toHaveAttribute("aria-expanded", "false");
        await expect(toggle).toContainText(name);
        await expect(page.locator("#" + name.toLowerCase())).toBeInViewport({ ratio: 0.42 });
    }
});
test("scroll sync, reverse and motion preference teardown", async ({ page }, info) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    const toggle = page.getByRole("navigation").getByRole("button");
    for (const name of ["About", "Skills", "Experience", "Work", "Lab", "Contact", "About", "Home"]) {
        await page.locator("#" + name.toLowerCase()).evaluate((el) => scrollTo(0, el.offsetTop));
        await expect(toggle).toContainText(name);
    }
    for (const reducedMotion of ["reduce", "no-preference", "reduce"]) {
        await page.emulateMedia({ reducedMotion });
        await expect(page.locator("html")).toHaveClass(reducedMotion === "reduce" ? /^(?!.*lenis)/ : /lenis/);
        await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    }
    await expect(page.locator(".object canvas")).toHaveCount(1, { timeout: 12000 });
    await expect(page.getByRole("button", { name: "Pause rotation" })).toHaveCount(0);
    if (info.project.name === "desktop") {
        await page.emulateMedia({ reducedMotion: "no-preference" });
        await page.getByRole("button", { name: "Pause rotation" }).click();
        await expect(page.getByRole("button", { name: "Play rotation" })).toBeVisible();
    }
    expect(errors).toEqual([]);
});
test("profile details, work controls and lab", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Skills" }).click();
    await expect(page.locator("#about").getByText(/NumPy/)).toBeVisible();
    await page.getByRole("button", { name: "Education" }).click();
    await expect(page.getByText(/Amaravati/)).toBeVisible();
    await page.locator(".event summary").first().click();
    await expect(page.getByText(/deployed the redesigned/)).toBeVisible();
    await expect(page.getByText(/sales interface and helped develop a new gift voucher/)).toBeVisible();
    await page.locator(".event summary").last().click();
    await expect(page.getByText(/custom frontend and backend/)).toBeVisible();
    await expect(page.getByText(/shopping carts, coupons and user profiles/)).toBeVisible();
    await expect(page.getByText(/enrollments and interests/)).toBeVisible();
    await expect(page.getByRole("link", { name: /Visit company/ }).last()).toHaveAttribute(
        "href",
        "https://cyberwarfare.live",
    );
    const next = page.getByRole("button", { name: "Next project" });
    await next.click();
    await expect(page.getByRole("heading", { name: "Fresher Nav" })).toBeVisible();
    await page.getByText("Case notes").click();
    await expect(page.getByText(/Campus information/)).toBeVisible();
    await expect(page.getByRole("link", { name: /View repository/ })).toHaveAttribute("href", /COMPASS/);
    await next.click();
    await next.click();
    await expect(page.getByRole("heading", { name: "Autonomous QA" })).toBeVisible();
    await page.getByRole("button", { name: "Previous project" }).click();
    await expect(page.getByRole("heading", { name: "Commander NOVA" })).toBeVisible();
    await page.getByRole("button", { name: "Memory" }).click();
    await expect(page.getByText(/useful context/)).toBeVisible();
    await expect(page.getByRole("link", { name: /aquibyounis2/ })).toHaveAttribute("href", /^mailto:/);
});
test("static fallback and responsive grid", async ({ page }) => {
    await page.addInitScript(() => {
        HTMLCanvasElement.prototype.getContext = () => null;
    });
    await page.goto("/");
    await expect(page.locator(".object svg")).toHaveCount(1);
    await expect(page.locator(".artwork svg")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 2 })).toHaveCount(6);
    for (const width of [320, 375, 768, 1024, 1280, 1920]) {
        await page.setViewportSize({ width, height: 820 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
});
test("page menu, collection navigation and skills", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Next skill group" }).click();
    await expect(page.getByRole("listitem").filter({ hasText: "LangGraph" })).toBeVisible();
    for (const [title, unit, second, first] of [["Projects", "project", "Fresher Nav", "Autonomous QA"]]) {
        await page.getByRole("button", { name: "Page menu" }).click();
        await page.getByRole("link", { name: title, exact: true }).click();
        await page.getByRole("button", { name: "Next " + unit }).click();
        await expect(page.getByRole("heading", { name: second })).toBeInViewport();
        await page.getByRole("navigation").getByRole("button").click();
        await page.getByRole("navigation").getByRole("link", { name: first }).click();
        await expect(page.getByRole("heading", { name: first })).toBeInViewport();
    }
});
test("detail diagrams and external destinations", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Page menu" });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await page.locator(".event summary").first().click();
    await expect(page.locator(".event[open] .flow-steps li")).toHaveCount(3);
    await expect(page.getByRole("link", { name: "Visit company" })).toHaveAttribute("target", "_blank");
    for (const [path, name, label] of [
        ["research", "Campus RAG", "Study design"],
        ["hackathons", "AI Hackathon", "Venue"],
    ]) {
        await page.goto("/" + path);
        const entry = page.getByRole("button", { name, exact: true });
        await entry.click();
        await expect(page.getByText(label)).toBeVisible();
        if (path === "research")
            await expect(page.getByRole("table", { name: "Model comparison" })).toContainText("13.7");
        await entry.click();
        await expect(page.getByText(label)).toHaveCount(0);
    }
});
test("each graphic lands in its own section and reverses", async ({ page }, info) => {
    await page.goto("/");
    await expect(page.locator(".skill-row")).toHaveCount(2);
    await expect(page.locator(".skill-card:not([aria-hidden]) svg")).toHaveCount(7);
    if (info.project.name !== "desktop") return;
    const jump = async (id) => page.locator("#" + id).evaluate((el) => scrollTo(0, el.offsetTop));
    const landed = async (shape, target) =>
        expect
            .poll(() =>
                page.evaluate(
                    ([a, b]) => {
                        const from = document.querySelector(a).getBoundingClientRect(),
                            to = document.querySelector(b).getBoundingClientRect();
                        return Math.hypot(from.left - to.left, from.top - to.top);
                    },
                    [shape, target],
                ),
            )
            .toBeLessThan(3);
    await jump("about");
    await expect(page.locator(".instrument")).toBeInViewport();
    await jump("lab");
    await expect(page.locator(".instrument")).not.toBeInViewport();
    await expect(page.locator(".project-stack, .stack-dock")).toHaveCount(0);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await landed(".peanut-orbit svg", ".footer-dock");
    await jump("work");
    await landed(".peanut-orbit svg", ".peanut-orbit");
    await expect(page.locator(".artwork")).toHaveCSS("background-image", "none");
    await jump("home");
    await expect(page.locator(".instrument")).toBeInViewport();
});
test("skill rows autoplay in opposite directions and reverse on upward scroll", async ({ page }, info) => {
    await page.goto("/");
    await page.locator("#skills").evaluate((el) => scrollTo(0, el.offsetTop));
    const rows = page.locator(".skill-row");
    const positions = () => rows.evaluateAll((els) => els.map((el) => el.scrollLeft));
    if (info.project.name !== "desktop") {
        await expect(page.getByRole("button", { name: "Pause skill carousel" })).toHaveCount(0);
        return;
    }
    await expect.poll(async () => (await positions())[0]).toBeGreaterThan(0);
    async function directions() {
        const a = await positions();
        await page.waitForTimeout(180);
        return (await positions()).map((x, i) => Math.sign(x - a[i]));
    }
    await expect.poll(directions).toEqual([-1, 1]);
    await page.evaluate(() => scrollBy(0, -70));
    await expect.poll(directions).toEqual([1, -1]);
    await page.getByRole("button", { name: "Pause skill carousel" }).click();
    await expect.poll(directions).toEqual([0, 0]);
});

test("credential and project archives", async ({ page }) => {
    await page.goto("/projects");
    await expect(page.getByRole("article")).toHaveCount(7);
    await page.getByRole("button", { name: "Page menu" }).click();
    await page.getByRole("link", { name: "Certificates", exact: true }).click();
    await expect(page.getByRole("article")).toHaveCount(7);
    await expect(page.getByRole("heading", { name: "Cloud Foundations" })).toBeVisible();
});
