import { test, expect } from "@playwright/test";
test("Orbital records and Editorial switch", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByRole("button", { name: "Page menu" }).click();
    await expect(page.getByRole("link", { name: /ORBITAL|EDITORIAL/ })).toHaveCount(0);
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Enter the space station" }).dblclick();
    await expect(page.getByRole("heading", { name: "Mission control" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Autonomous QA" })).toBeVisible();
    await page.getByRole("button", { name: "Next", exact: false }).click();
    await expect(page.getByRole("img", { name: "MERN Full Stack" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Page menu" })).toHaveCount(0);
    await page.getByRole("button", { name: "Station map" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Earth observatory" }).click();
    await page.getByRole("link", { name: "Exit" }).click();
    await expect(page).toHaveURL("/#home");
});
test("Station fallback after asset failure", async ({ page }) => {
    await page.route("**/orbital/expedition.bin", (route) => route.abort());
    await page.goto("/?theme=orbital");
    await expect(page.getByRole("heading", { name: "Communications" })).toBeVisible({ timeout: 15000 });
});
import { readFile } from "node:fs/promises";
import { Raycaster, Vector3 } from "three";
import { createPilot } from "../src/experiences/orbital/pilot.js";
import { flight, links, stops, rooms, categories, hall, course } from "../src/experiences/orbital/route.js";
import { loadStation, dispose } from "../src/experiences/orbital/station.js";

test("A flight starts at rest and can be interrupted by joystick or brake", () => {
    const p = createPilot();
    for (let i = 0; i < 300; i++) p.step(1 / 60);
    const start = p.position.clone();
    p.step(0.05);
    expect(p.position.distanceTo(start)).toBe(0);
    p.go(hall.at);
    for (let i = 0; i < 180; i++) {
        p.step(1 / 60);
        expect(p.velocity.length()).toBeLessThan(1.695);
    }
    p.stick = [1, 0];
    p.step(0.05);
    expect(p.mode).toBe("Free flight");
    p.stick = [0, 0];
    p.stop();
    const held = p.position.clone();
    p.step(0.05);
    expect(held.distanceTo(p.position)).toBe(0);
    p.scroll(1);
    expect(p.target).toBeLessThan(6);
});
test("Projects use the concourse and all routes clear the fixed hull", async () => {
    test.skip(test.info().project.name !== "desktop", "Shared mesh");
    expect(categories).toContain(hall);
    for (const project of rooms.slice(1, 8)) {
        expect(categories).not.toContain(project);
        expect(course(hall.at, project.at).length).toBeGreaterThan(3);
    }
    const file = await readFile("public/orbital/expedition.bin");
    const { station, chunks } = await loadStation(
        new AbortController().signal,
        "data:application/octet-stream;base64," + file.toString("base64"),
    );
    const ray = new Raycaster();
    const points = flight.map((k) => new Vector3(...k));
    for (const [i, origin] of points.entries()) {
        for (const j of links[i]) {
            if (j < i) continue;
            const target = points[j],
                dist = target.distanceTo(origin);
            if (dist < 0.001) continue;
            ray.set(origin, target.clone().sub(origin).normalize());
            ray.far = dist;
            expect(ray.intersectObjects(chunks, false).length, "blocked path " + i + " to " + j).toBe(0);
        }
    }
    dispose(station);
    const p = createPilot();
    for (const stop of stops) {
        p.go(stop.at);
        for (let i = 0; i < 30000 && p.at !== stop.at; i++) p.step(1 / 60);
        expect(p.at, stop.title).toBe(stop.at);
    }
});
