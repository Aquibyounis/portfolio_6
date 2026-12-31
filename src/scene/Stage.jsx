import { useEffect, useMemo, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { frameCamera } from "./bleach/camera";
import basinUrl from "../assets/bleach/basin.glb?url";
import { useLoader } from "@react-three/fiber";
import { Color, Vector3 } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { update } from "./store";
import { sampleCue, bindActor } from "./bleach/character";
import { vertexShader, fragmentShader } from "./bleach/effects";
const assets = import.meta.env.MODEL_FILES;
function Shot({ shot }) {
    const { nodes } = useLoader(GLTFLoader, basinUrl);
    const { camera, size, advance, gl, scene } = useThree();
    const ash = useRef(),
        light = useRef();
    const narrow = size.width < 760;
    const dust = useMemo(
        () =>
            Float32Array.from(
                { length: 3 * (narrow ? 70 : 240) },
                (_, i) => Math.sin(i * 91.47 + i * i) * [3, 2, 1][i % 3],
            ),
        [narrow],
    );
    const uniforms = useMemo(
        () => ({ clock: { value: 0 }, progress: { value: 0 }, tint: { value: new Color("#ff6135") } }),
        [],
    );
    useEffect(
        () => bindStage(shot, camera, gl, size, advance, scene, narrow, uniforms, ash, light),
        [shot, camera, gl, size, advance, scene, narrow, uniforms],
    );
    return (
        <>
            <fog attach="fog" args={["#261627", 5, 26]} />
            <mesh name="Basin" geometry={nodes.Basin.geometry} position={[0, -1.1, 0]}>
                <meshToonMaterial color="#483245" transparent />
            </mesh>
            <hemisphereLight intensity={1.4} />
            <directionalLight ref={light} position={[-3, 4, 4]} />
            <points ref={ash}>
                <bufferGeometry>
                    <bufferAttribute attach="attributes-position" args={[dust, 3]} />
                </bufferGeometry>
                <pointsMaterial transparent opacity={0.76} />
            </points>
            <mesh name="Energy" frustumCulled={false} renderOrder={5}>
                <planeGeometry args={[2, 2]} />
                <shaderMaterial
                    transparent
                    depthWrite={false}
                    depthTest={false}
                    uniforms={uniforms}
                    vertexShader={vertexShader}
                    fragmentShader={fragmentShader}
                />
            </mesh>
        </>
    );
}
export default function Stage(props) {
    return (
        <div className="stage">
            <Canvas
                frameloop="never"
                dpr={[1, innerWidth < 760 ? 1 : 1.4]}
                gl={{ alpha: true, antialias: false }}
            >
                <Shot {...props} />
            </Canvas>
        </div>
    );
}

function bindStage(shot, camera, gl, size, advance, scene, narrow, uniforms, ash, light) {
    const state = shot.current,
        canvas = gl.domElement;
    const lost = (e) => {
        e.preventDefault();
        update({ asset: "fallback" });
    };
    canvas.addEventListener("webglcontextlost", lost);
    let alive = true,
        previous;
    const actors = new Map();
    let last = 0,
        slow = 0,
        lastPose = -1,
        lastPointer;
    const target = new Vector3();
    const basin = scene.getObjectByName("Basin");
    const energy = scene.getObjectByName("Energy");
    state.render = (time) => {
        const p = state.progress;
        if (p === lastPose && lastPointer === state.pointer) return;
        lastPointer = state.pointer;
        if (time - last > 0.047 && time - last < 1 && ++slow === 5) {
            gl.setPixelRatio(0.65);
            canvas.closest(".frame").classList.add("economy");
        }
        lastPose = p;
        last = time;
        const cue = sampleCue(p);
        const pulse = Math.sin(p * Math.PI) ** 2;
        const hit = Math.max(0, 1 - Math.abs(p - 5.16) * 9);
        frameCamera(camera, target, p, state.pointer);
        basin.visible = p > 2.35;
        basin.material.opacity = Math.min(0.86, Math.max(0, (p - 2.35) * 2));
        if (previous !== cue.slot) {
            previous = cue.slot;
            const file = "ichigo-" + cue.slot + ".glb";
            const load = assets.includes(file);
            if (load && !actors.has(cue.slot)) {
                actors.set(cue.slot, null);
                new GLTFLoader()
                    .loadAsync("/models/bleach/" + file)
                    .then((data) => {
                        const actor = bindActor(data);
                        if (!alive) return actor.dispose();
                        actors.set(cue.slot, actor);
                        scene.add(actor.scene);
                        lastPose = -1;
                    })
                    .catch(() => {
                        canvas.dataset.actor = "failed";
                    });
            }
        }
        for (const [key, actor] of actors) {
            if (!actor) continue;
            actor.scene.visible = key === cue.slot;
            if (actor.scene.visible) {
                actor.sample(cue);
                actor.scene.position.set(cue.x, -1 + cue.y, cue.z);
                actor.scene.rotation.y = cue.yaw;
            }
        }
        light.current.intensity = 2 + pulse * 4;
        ash.current.rotation.z = p * 1.8;
        ash.current.material.size = 0.012 + pulse * 0.014;
        ash.current.material.color.set(p > 7.5 ? "#888888" : "#ffae82");
        uniforms.progress.value = p;
        uniforms.clock.value = p * 7;
        if (energy) energy.visible = pulse > 0.025 || hit > 0 || p > 7.3;
        advance(time, false);
        const z = camera.position.z.toFixed(3);
        if (canvas.dataset.camera !== z) canvas.dataset.camera = z;
    };
    state.render(0);
    update({ asset: "ready" });
    return () => {
        alive = false;
        canvas.closest(".frame")?.classList.remove("economy");
        state.render = null;
        canvas.removeEventListener("webglcontextlost", lost);
        for (const actor of actors.values())
            if (actor) {
                scene.remove(actor.scene);
                actor.dispose();
            }
    };
}
