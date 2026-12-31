import { test, expect } from "@playwright/test";
import { Bone, AnimationClip, NumberKeyframeTrack } from "three";
import { bindActor, sampleCue } from "../src/scene/bleach/character";
test("paused bone tracks seek in either direction", () => {
    const scene = new Bone();
    const animations = ["Draw", "Stance"].map(
        (name) => new AnimationClip(name, 2, [new NumberKeyframeTrack(".position[x]", [0, 2], [0, 4])]),
    );
    const actor = bindActor({ scene, animations });
    for (const phase of [0, 0.35, 0.99, 0.35, 0]) {
        actor.sample({ clip: "Draw", phase });
        expect(scene.position.x).toBeCloseTo(phase * 4);
    }
    actor.dispose();
    expect([0, 1.56, 1.84, 2.68, 3.53, 5.16, 6.53, 7.49].map((t) => sampleCue(t).slot)).toEqual([
        "base",
        "soul-reaper",
        "shikai",
        "bankai",
        "hollow",
        "hollow",
        "vasto-lorde",
        "mugetsu",
    ]);
});
