import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
const tau = Math.PI * 2;
const count = 1800;
function shape(i, t) {
    const u = (i % 60) / 59,
        v = Math.floor(i / 60) / 29;
    const theta = u * tau + t * 0.35;
    const depth = Math.sin(theta);
    const lat = Math.acos(2 * v - 1),
        r = Math.sin(lat);
    const wave = Math.sin(u * 7.5 + v * 3 + t);
    return [
        [
            (u - 0.5) * 460 + (v - 0.5) * 115,
            (v - 0.5) * 207 + wave * 48 + Math.cos(u * 12 - t) * 12,
            0.65 + 0.35 * wave,
        ],
        [
            Math.cos(theta) * (97 + 151 * v),
            Math.sin(theta) * (42 + 65 * v) + Math.sin(v * 6 + t) * 50 + Math.cos(theta * 3 + t) * 10,
            0.55 + 0.45 * depth,
        ],
        [Math.cos(theta) * r * 163, Math.cos(lat) * 163, 0.55 + 0.45 * r * depth],
    ];
}
export default function ProjectDots({ index, reduced }) {
    const redraw = useRef(null);
    const canvas = useRef(null),
        weights = useRef({ a: 1, b: 0, c: 0 });
    useGSAP(
        () => {
            const el = canvas.current,
                ctx = el.getContext("2d");
            if (!ctx) return;
            const blend = weights.current;
            let visible = false;
            function draw(t) {
                if (!visible && !reduced) return;
                ctx.clearRect(0, 0, 660, 460);
                ctx.save();
                ctx.translate(330, 230);
                ctx.rotate(-0.26 + blend.b * 0.48);
                for (let i = 0; i < count; i++) {
                    const [a, b, c] = shape(i, t);
                    const x = a[0] * blend.a + b[0] * blend.b + c[0] * blend.c;
                    const y = a[1] * blend.a + b[1] * blend.b + c[1] * blend.c;
                    const z = a[2] * blend.a + b[2] * blend.b + c[2] * blend.c;
                    ctx.globalAlpha = 0.32 + 0.66 * z;
                    ctx.fillStyle = i % 43 === 0 ? "#fff" : "#112f69";
                    ctx.beginPath();
                    ctx.arc(x, y, 0.82 + 1.47 * z, 0, tau);
                    ctx.fill();
                }
                ctx.restore();
            }
            redraw.current = draw;
            ctx.scale(2, 2);
            const observer = new IntersectionObserver(([entry]) => {
                visible = entry.isIntersecting;
            });
            observer.observe(el);
            if (!reduced) gsap.ticker.add(draw);
            else draw(0);
            return () => {
                observer.disconnect();
                gsap.ticker.remove(draw);
                redraw.current = null;
                ctx.resetTransform();
            };
        },
        { scope: canvas, dependencies: [reduced], revertOnUpdate: true },
    );
    useGSAP(
        () => {
            const next = { a: Number(index === 0), b: Number(index === 1), c: Number(index === 2) };
            if (reduced) {
                Object.assign(weights.current, next);
                redraw.current?.(0);
            } else
                gsap.to(weights.current, { ...next, duration: 1.12, ease: "power3.inOut", overwrite: true });
        },
        { scope: canvas, dependencies: [index, reduced] },
    );
    return <canvas ref={canvas} width="1320" height="920" className="size-full" aria-hidden="true" />;
}
