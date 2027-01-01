import { Vector3, Raycaster, MathUtils } from "three";
import { flight, course, airlock, end, stops } from "./route.js";
const { clamp, damp } = MathUtils;
const points = flight.map((k) => new Vector3(...k));
const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const dead = (v) => (Math.abs(v || 0) < 0.16 ? 0 : v);
const poseDistance = (a, b) => a.distanceToSquared(b);
export function createPilot() {
    const position = points[0].clone(),
        velocity = new Vector3();
    const p = {
        position,
        velocity,
        yaw: 0,
        pitch: 0.2,
        stick: [0, 0],
        aim: [0, 0],
        held: new Set(),
        rise: 0,
        elapsed: 0,
        at: 0,
        target: 0,
        mode: "Berth",
        opened: new Set(),
        speed: 1,
        draw: true,
        checkpoint: 0,
    };
    const ray = new Raycaster();
    const desired = new Vector3(),
        delta = new Vector3(),
        direction = new Vector3();
    const near = [];
    function refresh() {
        near.length = 0;
        for (const mesh of p.chunks || [])
            if (mesh.geometry.boundingBox.distanceToPoint(position) < 1.2) near.push(mesh);
        for (const door of p.doors || [])
            if (!p.opened.has(door.id) && door.center.distanceTo(position) < 2) near.push(door.mesh);
    }
    function clear(vec, dist, meshes) {
        if (dist < 0.002) return true;
        ray.set(position, direction.copy(vec).normalize());
        ray.far = dist;
        return !ray.intersectObjects(meshes, false).length;
    }
    function nearest() {
        return (
            points
                .map((pt, i) => [i, poseDistance(position, pt)])
                .sort((a, b) => a[1] - b[1])
                .find(
                    ([i, d]) =>
                        d < 0.04 ||
                        clear(delta.subVectors(points[i], position), Math.sqrt(d), p.chunks || []),
                )?.[0] ?? p.at
        );
    }
    let path = [],
        queue = [],
        anchor = null,
        free = false,
        braking = false,
        prevButton = false;
    const manual = () => {
        path = [];
        queue = [];
        anchor = null;
        free = true;
        braking = false;
        p.mode = "Free flight";
        p.target = p.at;
    };
    p.manual = manual;
    p.stop = () => {
        manual();
        velocity.set(0, 0, 0);
        p.mode = "Holding";
    };
    p.look = (dx, dy) => {
        manual();
        p.yaw -= dx;
        p.pitch = clamp(p.pitch - dy, -1.47, 1.47);
        p.draw = true;
    };
    function route(to, guided) {
        const start = free ? nearest() : p.at;
        const next = clamp(Math.round(to), 0, end);
        path = guided
            ? Array.from(
                  { length: Math.abs(next - start) + 1 },
                  (_, i) => start + i * Math.sign(next - start),
              )
            : course(start, next);
        if (position.distanceTo(points[start]) < 0.09) path.shift();
        p.target = next;
        p.mode = path.length ? "Guided" : "Holding";
        free = false;
        braking = false;
    }
    p.go = (to) => {
        if (p.elapsed < 3.7) {
            queue = [to];
            return;
        }
        route(to, false);
    };
    p.scroll = (sign) => {
        if (p.elapsed < 3.7) return;
        if (p.mode === "Guided" && path.length && Math.sign(p.target - p.at) === sign) return;
        const start = free ? nearest() : p.at;
        route(start + sign, true);
    };
    p.jump = (to) => {
        if (!flight[to]) return;
        p.stop();
        p.elapsed = Math.max(4, p.elapsed);
        p.checkpoint = to;
        p.target = to;
        p.held.clear();
        p.lock = null;
        if (flight[to][0] > 2 && flight[to][1] < 32) p.opened.add("2:23");
        if (to > airlock) p.opened.add("2:53");
        p.recover();
    };
    p.recover = () => {
        p.stop();
        p.at = p.checkpoint;
        p.target = p.at;
        free = false;
        position.copy(points[p.at]);
        p.yaw = flight[p.at][3];
        p.pitch = flight[p.at][4];
        p.draw = true;
    };
    p.toggle = () => {
        if (!p.lock) return false;
        p.opened.add(p.lock.id);
        p.draw = true;
        p.lock = null;
        return true;
    };
    p.step = (dt, pad) => {
        if (p.paused || p.alarm) return;
        p.elapsed += dt;
        const keys = p.held,
            axis = (a, b) => Number(keys.has(a)) - Number(keys.has(b));
        const sx = p.stick[0] + axis("d", "a") + dead(pad?.axes[0]);
        const sy = p.stick[1] + axis("w", "s") + axis("arrowup", "arrowdown") - dead(pad?.axes[1]);
        const rise =
            p.rise + axis(" ", "shift") + (pad?.buttons[5]?.value || 0) - (pad?.buttons[4]?.value || 0);
        const dx = p.aim[0] + axis("arrowright", "arrowleft") + dead(pad?.axes[2]);
        const dy = p.aim[1] + dead(pad?.axes[3]);
        const press = !!pad?.buttons[0]?.pressed;
        if (press && !prevButton) p.interact?.();
        prevButton = press;
        if (p.elapsed < 3.7) {
            const f = MathUtils.smootherstep(p.elapsed, 0.4, 3.7);
            position.lerpVectors(points[0], points[1], f);
            p.pitch = 0.2 * (1 - f);
            p.draw = true;
            p.at = 1;
            return;
        }
        if (queue.length) {
            const to = queue[0];
            queue = [];
            route(to, false);
        }
        if (dx || dy) p.look(dx * dt * 1.28, dy * dt * 1.02);
        if (sx || sy || rise) manual();
        if (p.mode === "Berth") p.mode = "Free flight";
        const lock = p.doors?.find(
            (d) => d.locked && !p.opened.has(d.id) && d.center.distanceTo(position) < 2.25,
        );
        p.lock = lock;
        const speed = p.speed * 1.1;
        desired.set(0, 0, 0);
        if (free) {
            const sin = Math.sin(p.yaw),
                cos = Math.cos(p.yaw),
                level = Math.cos(p.pitch);
            desired.set(
                cos * sx - sin * sy * level,
                sin * sx + cos * sy * level,
                sy * Math.sin(p.pitch) + rise,
            );
            desired.clampLength(0, 1).multiplyScalar(speed * 1.35);
        } else if (path.length) {
            const next = path[0],
                pose = flight[next];
            delta.subVectors(points[next], position);
            const distance = delta.length();
            const blocked =
                lock &&
                delta.dot(direction.subVectors(lock.center, position)) > 0 &&
                lock.center.distanceTo(position) < 1.98;
            const difference = turn(p.yaw, pose[3]);
            const rate = dt * 0.82 * speed;
            p.yaw += clamp(difference * dt * 2.1, -rate, rate);
            p.pitch += clamp((pose[4] - p.pitch) * dt * 2.1, -rate, rate);
            if (blocked) {
                p.mode = "Unlock • E";
            } else {
                p.mode = path.length ? "Guided" : "Holding";
                const limit = next > airlock + 5 ? Math.max(45, distance * 1.25) : 1.54 * speed;
                desired
                    .copy(delta)
                    .normalize()
                    .multiplyScalar(
                        Math.min(limit, distance * 1.7) * (Math.abs(difference) > 1.3 ? 0.38 : 1),
                    );
                if (distance < 0.085 && Math.abs(difference) < 0.18) {
                    p.at = path.shift();
                    if (stops.some((r) => r.at === p.at)) p.checkpoint = p.at;
                    if (!path.length) {
                        p.mode = "Holding";
                        anchor = pose;
                        braking = true;
                    }
                }
            }
        } else if (braking && anchor) {
            p.yaw += turn(p.yaw, anchor[3]) * (1 - Math.exp(-dt * 3));
            p.pitch = damp(p.pitch, anchor[4], 3, dt);
        }
        velocity.lerp(desired, 1 - Math.exp(-dt * (free ? 4 : 5)));
        if (velocity.lengthSq() > 0.00001) {
            if (free) {
                refresh();
                for (const axis of ["x", "y", "z"]) {
                    const v = velocity[axis] * dt;
                    delta.set(0, 0, 0);
                    delta[axis] = v;
                    if (clear(delta, 0.17 + Math.abs(v), near)) position[axis] += v;
                    else velocity[axis] = 0;
                }
            } else position.addScaledVector(velocity, dt);
            p.draw = true;
        }
        if (!free && path.length) p.draw = true;
    };
    return p;
}
