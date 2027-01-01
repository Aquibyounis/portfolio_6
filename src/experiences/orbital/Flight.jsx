import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { gsap } from "gsap";
import * as T from "three";
import { rooms, screens as terminals, hall, categories, airlock } from "./route";
import { loadStation, dispose, display } from "./station";
import { sky, glove } from "./exterior";

export default function Flight({ pilot, ready, failed }) {
    const { scene, camera, gl, advance } = useThree();
    useEffect(() => {
        const signal = new AbortController();
        const canvas = gl.domElement;
        const world = new T.Group();
        const helmet = new T.Group();
        camera.add(helmet);
        scene.add(world, camera);
        camera.up.set(0, 0, 1);
        const point = new T.PointLight(0xfff4dc, 4, 7, 1.6);
        const sun = new T.DirectionalLight(0xfff6dc, 1.65);
        sun.position.set(4, -8, 11);
        const fill = new T.HemisphereLight(0xe0ebff, 0x9c9fa8, 1.08);
        fill.position.set(0, 0, 1);
        const space = sky();
        const pane = new T.Mesh(new T.CircleGeometry(2.035, 6), space.material.clone());
        pane.material.side = T.FrontSide;
        pane.material.depthWrite = true;
        pane.rotation.x = Math.PI / 2;
        pane.scale.y = 0.893;
        pane.position.set(0, 62.86, 0);
        world.add(pane);
        const bulkhead = new T.Mesh(
            new T.BoxGeometry(4, 0.14, 3.9),
            new T.MeshStandardMaterial({ color: 0x8c989e, metalness: 0.42, roughness: 0.47 }),
        );
        bulkhead.geometry.translate(7, 21, 0);
        bulkhead.geometry.computeBoundingBox();
        world.add(bulkhead);
        const rail = new T.Mesh(
            new T.CylinderGeometry(0.035, 0.035, 3.34, 16),
            new T.MeshStandardMaterial({ color: 0xb66e24 }),
        );
        rail.position.set(0.99, 17, -0.45);
        world.add(rail);
        const mate = rail.clone();
        mate.position.x = -0.99;
        world.add(mate);
        space.renderOrder = 50;
        world.add(point, sun, fill, space);
        const hands = [glove(-1), glove(1)];
        helmet.add(...hands);
        const screens = terminals.map(display);
        const locks = [23, 53].map((y) => {
            const a = Math.PI / 2;
            const plate = display(
                {
                    screen: [1.89, y, 0],
                    angle: a,
                    title: y === 53 ? "EVA lock" : "Project deck",
                    lines: ["Press E or tap to open"],
                    lock: true,
                },
                1,
            );
            plate.scale.setScalar(0.53);
            return plate;
        });
        world.add(...locks);
        world.add(...screens);
        const ray = new T.Raycaster();
        const pointer = new T.Vector2();
        const p = pilot.current;
        const direction = new T.Vector3();
        let tick, drag;
        const panning = (e) => {
            if (!drag || e.pointerId !== drag.id) return;
            const x = e.clientX - drag.x,
                y = e.clientY - drag.y;
            if (!drag.moved && Math.hypot(x, y) < 4) return;
            p.look(-x * 0.003, -y * 0.003);
            drag = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: true };
        };
        const press = (e) => {
            if (!p.loaded || e.button !== 0) return;
            canvas.setPointerCapture(e.pointerId);
            drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
        };
        const release = (e) => {
            if (!drag || e.pointerId !== drag.id) return;
            const click = !drag.moved;
            drag = null;
            if (!click || e.type === "pointercancel") return;
            const rect = canvas.getBoundingClientRect();
            pointer.set(
                ((e.clientX - rect.left) / rect.width) * 2 - 1,
                1 - ((e.clientY - rect.top) / rect.height) * 2,
            );
            ray.setFromCamera(pointer, camera);
            const hit = ray.intersectObjects([...screens, ...locks.filter((l) => l.visible)])[0];
            if (!hit || hit.distance > 5.8) return;
            if (locks.includes(hit.object)) {
                p.toggle();
                return;
            }
            const room = terminals[screens.indexOf(hit.object)];
            if (room === rooms[0] || room === hall) {
                const options = room === hall ? rooms.slice(1, 8) : categories.slice(1);
                const row = Math.floor(((1 - hit.uv.y) * 680 - 196) / 60);
                const choice = options[row * 2 + Number(hit.uv.x > 0.5)];
                if (choice) p.select(choice);
                else p.read(room);
            } else p.read(room);
        };
        const handler = {
            pointerdown: press,
            pointermove: panning,
            pointerup: release,
            pointercancel: release,
            webglcontextlost: failed,
        };
        for (const [event, fn] of Object.entries(handler)) canvas.addEventListener(event, fn);
        loadStation(signal.signal)
            .then(({ station, doors, chunks, floaters }) => {
                if (signal.signal.aborted) {
                    dispose(station);
                    return;
                }
                world.add(station);
                chunks.push(bulkhead);
                Object.assign(p, { doors, chunks, loaded: true });
                ready();
                let renderTime = 0;
                tick = (time, dt) => {
                    const seconds = Math.min(0.075, dt / 1000);
                    const pad = navigator.getGamepads?.()?.find(Boolean);
                    p.step(seconds, pad);
                    const { x, y, z } = p.position,
                        t = p.elapsed;
                    const drift = 0.012 * Math.sin(t * 1.22);
                    const heading = p.yaw,
                        angle = p.pitch;
                    camera.position.set(x, y, z + drift);
                    const screen = terminals.find(
                        (r) => camera.position.distanceToSquared(direction.fromArray(r.screen)) < 16,
                    );
                    camera.fov = T.MathUtils.damp(
                        camera.fov,
                        74 + (screen ? Math.max(0, Math.min(40, (1 - camera.aspect) * 80)) : 0),
                        3,
                        seconds,
                    );
                    camera.updateProjectionMatrix();
                    direction.set(
                        -Math.sin(heading) * Math.cos(angle),
                        Math.cos(heading) * Math.cos(angle),
                        Math.sin(angle),
                    );
                    camera.lookAt(direction.add(camera.position));
                    camera.rotateZ(drift * 0.42 + (p.alarm ? 0.12 * Math.sin(time * 10) : 0));
                    space.position.copy(camera.position);
                    space.material.uniforms.outside.value = T.MathUtils.smoothstep(z, 3, 18);
                    point.position.copy(camera.position);
                    const observatory = T.MathUtils.smoothstep(y, 55, 59);
                    point.intensity = 4 - 2.4 * observatory;
                    fill.intensity = 1.08 - 0.61 * observatory;
                    point.color.set(p.alarm ? 0xff3311 : 0xfff4dc);
                    for (const [mesh, i] of floaters) {
                        mesh.position.z = 0.084 * Math.sin(time * 0.79 + i);
                        mesh.position.x = 0.038 * Math.sin(time * 0.6 + i);
                    }
                    locks[0].visible = !p.opened.has("2:23");
                    locks[1].visible = !p.opened.has("2:53");
                    for (const mesh of chunks)
                        mesh.visible =
                            z > 2 ||
                            (y > 52 && x > 7) ||
                            mesh.geometry.boundingBox.distanceToPoint(camera.position) < 17;
                    let animating = false;
                    for (const d of doors) {
                        const distance = d.center.distanceTo(p.position);
                        const open = (!d.locked || p.opened.has(d.id)) && distance < 1.99;
                        d.slide = T.MathUtils.damp(d.slide, open ? 1 : 0, 3, seconds);
                        animating ||= Math.abs(d.slide - Number(open)) > 0.005;
                        const slide = d.slide * 1.04 * d.sign;
                        d.mesh.position.set(slide * Math.cos(d.a), -slide * Math.sin(d.a), 0);
                    }
                    if (!p.draw && !animating && !p.alarm && time - renderTime < 0.085) return;
                    renderTime = time;
                    p.draw = false;
                    hands.forEach((h, j) => {
                        const side = j ? 1 : -1;
                        const grip = Math.abs(x) < 0.16 && y > 12.8 && y < 16.3 && z < 1;
                        const pull = grip ? Math.sin(((y - 12.8) * Math.PI) / 3.5) ** 2 : 0;
                        const reach = Math.sin(t * 2.7 + j * Math.PI);
                        h.position.set(
                            side * (0.246 + 0.044 * reach),
                            -0.254 + 0.033 * reach,
                            -0.42 - reach * 0.048,
                        );
                        if (pull) {
                            const target = camera.worldToLocal(
                                new T.Vector3(side * 0.99, Math.min(18.3, y + 1.55), -0.4),
                            );
                            h.position.lerp(target, pull);
                        }
                        h.rotation.set(0.26 + 0.13 * reach, -side * 0.18, side * 0.13);
                        h.userData.fingers.forEach((finger) => (finger.rotation.x = -0.23 - pull * 0.96));
                        h.visible = p.at < airlock + 5;
                        h.scale.setScalar(0.85);
                        h.position.y -= 0.032;
                    });
                    advance(time, false);
                };
                gsap.ticker.add(tick);
            })
            .catch((e) => {
                if (!signal.signal.aborted) {
                    console.error(e);
                    failed();
                }
            });
        return () => {
            signal.abort();
            if (tick) gsap.ticker.remove(tick);
            for (const [event, fn] of Object.entries(handler)) canvas.removeEventListener(event, fn);
            p.loaded = false;
            camera.remove(helmet);
            scene.remove(world, camera);
            dispose(helmet);
            dispose(world);
        };
    }, [advance, camera, failed, gl, pilot, ready, scene]);
    return null;
}
