import { AnimationMixer, LoopOnce, MeshToonMaterial } from "three";
export const slots = ["base", "soul-reaper", "shikai", "bankai", "hollow", "vasto-lorde", "mugetsu"];
export const beats = [
    [0, 0, "OpenEyes"],
    [0.3, 0, "Idle"],
    [0.63, 0, "Walk"],
    [1, 0, "Run"],
    [1.27, 0, "Sprint"],
    [1.45, 0, "FlashStep"],
    [1.56, 1, "Draw"],
    [1.84, 2, "Release"],
    [2, 2, "Stance"],
    [2.33, 2, "Prepare"],
    [2.68, 3, "Transform"],
    [3, 3, "Look"],
    [3.53, 4, "Mask"],
    [4, 4, "Reach"],
    [4.32, 4, "Dash"],
    [4.52, 4, "Dodge"],
    [4.63, 4, "Block"],
    [4.71, 4, "Jump"],
    [4.79, 4, "Rotate"],
    [4.9, 4, "Clash"],
    [5, 4, "Charge"],
    [5.09, 4, "Lunge"],
    [5.13, 4, "Swing"],
    [5.16, 4, "Cast"],
    [5.24, 4, "Land"],
    [5.32, 4, "Recover"],
    [6, 4, "Stance"],
    [6.53, 5, "Ascend"],
    [7, 5, "Look"],
    [7.49, 6, "Final"],
];
export function sampleCue(p) {
    const i = Math.max(
        0,
        beats.findLastIndex((k) => k[0] <= p),
    );
    const [start, slot, clip] = beats[i],
        end = beats[i + 1]?.[0] ?? 8;
    const phase = Math.max(0, Math.min(1, (p - start) / (end - start)));
    const arc = (a, b) => Math.sin(Math.PI * Math.min(1, Math.max(0, (p - a) / (b - a))));
    const previous = beats[i - 1];
    return {
        slot: slots[slot],
        clip,
        phase,
        from: previous?.[1] === slot ? previous[2] : null,
        x: arc(0.63, 1.56) * 1.2 - arc(4.32, 4.71),
        y: arc(4.71, 5) * 1.65 + arc(5.09, 5.24) * 0.42,
        z: arc(5.09, 5.24) * 0.31,
        yaw: arc(4.79, 4.9) * 0.65,
    };
}
export function bindActor({ scene, animations }) {
    const mixer = new AnimationMixer(scene);
    const actions = new Map(
        animations.map((clip) => {
            const action = mixer.clipAction(clip).setLoop(LoopOnce, 1);
            action.clampWhenFinished = true;
            action.paused = true;
            action.play();
            return [clip.name, action];
        }),
    );
    const materials = new Map();
    function toon(m) {
        if (!materials.has(m))
            materials.set(
                m,
                new MeshToonMaterial({
                    color: m.color,
                    map: m.map,
                    alphaTest: m.alphaTest,
                    side: m.side,
                    transparent: m.transparent,
                    opacity: m.opacity,
                }),
            );
        return materials.get(m);
    }
    scene.traverse((mesh) => {
        if (mesh.isMesh)
            mesh.material = Array.isArray(mesh.material) ? mesh.material.map(toon) : toon(mesh.material);
    });
    return {
        scene,
        sample({ clip, phase, from }) {
            const mix = actions.has(from) ? Math.min(1, phase * 6) : 1;
            for (const [name, a] of actions) {
                a.enabled = name === clip || name === from;
                a.setEffectiveWeight(name === clip ? mix : 1 - mix);
                a.time = (name === from ? 1 : phase) * a.getClip().duration;
            }
            mixer.update(0);
        },
        dispose() {
            mixer.stopAllAction();
            mixer.uncacheRoot(scene);
            scene.traverse((m) => m.geometry?.dispose());
            for (const [m, t] of materials) {
                for (const v of Object.values(m)) if (v?.isTexture) v.dispose();
                m.dispose();
                t.dispose();
            }
        },
    };
}
