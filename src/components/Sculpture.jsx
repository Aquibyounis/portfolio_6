import { Canvas, useThree } from "@react-three/fiber";
import { useRef, useEffect, useMemo } from "react";
import { BufferGeometry, Float32BufferAttribute, DoubleSide } from "three";

// Sweep each rib along a short interval of the twisted ring.
// The radial contour and its two end caps share a single indexed draw.
function createRibbon(count) {
    const positions = [],
        indices = [],
        shade = [];
    const TAU = Math.PI * 2;
    function point(t, j, edge) {
        const angle = (j * TAU) / 48,
            twist = t * 1.5 + 0.32;
        const u = 0.68 * Math.cos(angle),
            v = 0.31 * Math.sin(angle);
        const r = 1.19 + Math.cos(twist) * u - Math.sin(twist) * v;
        const z = 0.31 * Math.sin(t * 2 + 0.4) + Math.sin(twist) * u + Math.cos(twist) * v;
        positions.push(r * Math.cos(t), r * Math.sin(t), z);
        shade.push(edge);
    }
    for (let i = 0; i < count; i++) {
        const start = (i * TAU) / count,
            end = ((i + 0.68) * TAU) / count;
        for (let k = 0; k < 2; k++) {
            const offset = shade.length;
            for (let j = 0; j < 48; j++) point(k ? end : start, j, 0.66);
            for (let j = 1; j < 47; j++) indices.push(offset, offset + j, offset + j + 1);
        }
        const offset = shade.length;
        for (let j = 0; j < 48; j++) {
            point(start, j, 1);
            point(end, j, 1);
            const a = offset + j * 2,
                b = offset + ((j + 1) % 48) * 2;
            indices.push(a, a + 1, b, b, a + 1, b + 1);
        }
    }
    const g = new BufferGeometry();
    g.setIndex(indices);
    g.setAttribute("position", new Float32BufferAttribute(positions, 3));
    g.setAttribute("shade", new Float32BufferAttribute(shade, 1));
    g.computeVertexNormals();
    return g;
}
const vertexShader = `
attribute float shade;
varying vec3 n;
varying vec3 p;
varying float side;
void main(){
n=normalize(normalMatrix*normal);
side=shade;
p=(modelViewMatrix*vec4(position,1.)).xyz;
gl_Position=projectionMatrix*vec4(p,1.);
}`;
const fragmentShader = `
varying vec3 n;
varying vec3 p;
varying float side;
void main(){
vec3 normal=normalize(n);
vec3 r=reflect(normalize(p),normal);
float band=r.y+.35*r.x;
float bright=smoothstep(-.62,.7,band);
float studio= .14+.74*bright+.45*exp(-20.*abs(band+.55))-.63*exp(-9.*abs(band-.22))+.46*exp(-12.*abs(r.x+.56));
float rim=pow(1.-abs(dot(normal,normalize(p))),3.);
vec3 silver=vec3(.97,.986,1.)*clamp(studio*side+.28*rim,.045,1.);
silver+=vec3(.01,.02,.04)*bright;
gl_FragColor=vec4(silver,1.);
}`;
function connect(clock, mesh, camera, advance, gl) {
    const state = clock.current;
    let last = 0,
        previous = "",
        spin = 0,
        slow = 0;
    camera.position.z = 5;
    const draw = (t) => {
        const key = [
            state.phase,
            state.compact,
            state.x,
            state.y,
            state.drag,
            state.paused,
            state.reduced,
        ].join();
        if ((state.paused || state.reduced) && previous === key) return;
        const dt = t - last;
        if (dt > 0 && dt < 0.038 && previous === key) return;
        if (dt > 0.065 && dt < 1) slow++;
        const dpr = state.compact ? 0.45 : slow >= 5 ? 0.85 : Math.min(devicePixelRatio, 1.65);
        if (gl.getPixelRatio() !== dpr) gl.setPixelRatio(dpr);
        if (!state.paused && !state.reduced) spin += Math.min(0.06, dt) * 0.09;
        last = t;
        previous = key;
        const { phase, x, y, drag, reduced } = state;
        camera.position.set(phase * 0.6, 0.2 * phase, 5 + phase * 0.55);
        camera.lookAt(0, 0, 0);
        mesh.rotation.set(
            0.65 + (reduced ? 0 : y * 0.24) + phase * 0.9,
            -0.46 + (reduced ? 0 : x * 0.36) + drag,
            0.34 + spin + phase * 0.85,
        );
        advance(t, false);
    };
    state.draw = draw;
    draw(0);
    return () => {
        state.draw = null;
    };
}
function Ribbon({ clock }) {
    const { camera, advance, gl, size } = useThree();
    const ref = useRef(null);
    const small = size.width < 500;
    const geometry = useMemo(() => createRibbon(small ? 104 : 152), [small]);
    useEffect(() => connect(clock, ref.current, camera, advance, gl), [clock, camera, advance, gl, size]);
    return (
        <mesh ref={ref} geometry={geometry}>
            <shaderMaterial side={DoubleSide} vertexShader={vertexShader} fragmentShader={fragmentShader} />
        </mesh>
    );
}
export default function Sculpture({ clock, onFailure }) {
    return (
        <Canvas
            camera={{ fov: 46 }}
            resize={{ offsetSize: true, scroll: false }}
            frameloop="never"
            dpr={[1, 1.65]}
            gl={{ antialias: true, alpha: true }}
            onCreated={({ gl }) =>
                gl.domElement.addEventListener("webglcontextlost", onFailure, { once: true })
            }
        >
            <Ribbon clock={clock} />
        </Canvas>
    );
}
