import { Vector3, Quaternion, Matrix4 } from "three";
// Beat, eye, focus, vertical FOV, roll in radians
export const shots = [
    [0, 0, 0.76, 0.56, 0, 0.76, 0, 24, 0],
    [0.44, 0, 0.15, 4, 0, 0.15, 0, 39, 0],
    [0.75, -2, 2, 7, 0, 0, 0, 50, -0.05],
    [1, -4, 0.1, 3, 0, 0, 0, 42, 0],
    [1.46, -1, -0.48, -3, 0, 0.1, 0, 53, 0.11],
    [1.8, 1, 0.71, -1, 0, 0.4, 1, 44, 0.07],
    [2, 3, 0.42, 2, 0, 0.22, 0, 38, -0.08],
    [2.35, 1, 0.12, 1, 0, 0.32, 0, 32, 0.15],
    [2.68, -2, 1, 2, 0, 0.4, 0, 40, 0],
    [3, -0.2, -0.6, 3, 0, 0.18, 0, 54, -0.07],
    [3.35, 2, 3, 6, 0, 0, 0, 30, 0.06],
    [3.72, 0.25, 0.71, 1, 0, 0.71, 0, 39, 0],
    [4, 0, 0.76, 0.48, 0, 0.76, 0, 29, 0],
    [4.22, 0, 0.55, 1.8, 0, 0.5, 0, 50, -0.08],
    [4.5, -6, 2, 7, 0, 0, 0, 48, 0.12],
    [4.63, -1, 0.16, 2, 0, 0.2, 0, 60, -0.15],
    [4.78, 4, -0.45, 2, 0, 1, 0, 49, 0.17],
    [4.9, 2, 5, 1, 0, 0, 0, 55, -0.22],
    [5, 0, 0.6, 4, 0, 0.3, 0, 40, 0],
    [5.11, -0.45, 0.35, 1, 0, 0.25, 0, 60, 0.19],
    [5.16, 0, 0.55, 0.72, 0, 0.55, 0, 68, -0.14],
    [5.27, 1, -0.38, 4, 0, 0.25, 0, 52, 0.06],
    [6, 0, 1, 7, 0, 0.4, 0, 38, 0],
    [6.55, 4, 3, 6, 0, 0.25, 0, 42, 0.07],
    [7, 0, -0.5, 4, 0, 0.5, 0, 54, 0],
    [7.45, -2, 0.55, 1, 0, 0.45, 0, 39, -0.18],
    [7.63, 0, 0.55, 1, 0, 0.45, 0, 38, 0],
    [8, 0, 4, 14, 0, 0, 0, 45, 0],
];
const up = new Vector3(0, 1, 0);
const keys = shots.map(([p, x, y, z, a, b, c, fov, roll]) => {
    const eye = new Vector3(x, y, z),
        aim = new Vector3(a, b, c);
    const rotation = new Quaternion()
        .setFromRotationMatrix(new Matrix4().lookAt(eye, aim, up))
        .multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), roll));
    return { p, eye, aim, fov, rotation };
});
export function frameCamera(camera, target, p, pointer = 0) {
    const i = Math.max(
        0,
        keys.findLastIndex((k) => k.p <= p),
    );
    const a = keys[i],
        b = keys[i + 1] || a;
    const u = (p - a.p) / (b.p - a.p || 1),
        t = u * u * (3 - 2 * u);
    camera.position.lerpVectors(a.eye, b.eye, t);
    target.lerpVectors(a.aim, b.aim, t);
    camera.quaternion.slerpQuaternions(a.rotation, b.rotation, t);
    camera.fov = a.fov + (b.fov - a.fov) * t;
    camera.focus = camera.position.distanceTo(target);
    camera.position.x += pointer * 0.065;
    camera.position.y += 0.04 * Math.sin(p * 251) * Math.max(0, 1 - Math.abs(p - 5.16) * 12);
    camera.updateProjectionMatrix();
}
