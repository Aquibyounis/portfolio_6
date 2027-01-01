import { lazy, Suspense, Component, useState, useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { Pause, Play, RotateCw } from "lucide-react";
const Sculpture = lazy(() => import("./Sculpture"));
function Wire() {
    return (
        <svg
            className="size-full"
            viewBox="-230 -230 460 460"
            fill="none"
            stroke="currentColor"
            strokeWidth=".95"
        >
            {Array.from({ length: 128 }, (_, i) => (
                <ellipse
                    key={i}
                    rx="76"
                    ry="32"
                    transform={
                        "rotate(" + (i * 360) / 128 + ") translate(132 0) rotate(" + (i * 540) / 128 + ")"
                    }
                />
            ))}
        </svg>
    );
}
class Guard extends Component {
    state = { error: false };
    static getDerivedStateFromError() {
        return { error: true };
    }
    componentDidCatch() {
        this.props.onFailure();
    }
    render() {
        return this.state.error ? <Wire /> : this.props.children;
    }
}
export default function Instrument({ clock, reduced }) {
    const [failed, setFailed] = useState(() => !document.createElement("canvas").getContext("webgl2"));
    const [paused, setPaused] = useState(false);
    const figure = useRef(null),
        gesture = useRef({ last: -Infinity }),
        portal = useRef(null);
    const { contextSafe } = useGSAP(
        () => {
            function reset() {
                portal.current?.revert();
                portal.current = null;
                gesture.current.last = -Infinity;
            }
            window.addEventListener("pageshow", reset);
            return () => window.removeEventListener("pageshow", reset);
        },
        { scope: figure },
    );
    const enter = () =>
        contextSafe(() => {
            if (portal.current) return;
            const go = () => location.assign("/?theme=orbital");
            if (reduced) {
                go();
                return;
            }
            const spiral = figure.current.querySelector(".object");
            const bounds = spiral.getBoundingClientRect();
            const x = innerWidth / 2 - bounds.left - bounds.width / 2;
            const y = innerHeight / 2 - bounds.top - bounds.height / 2;
            const tunnel = figure.current.querySelector(".vortex");
            portal.current = gsap
                .timeline({ onComplete: go })
                .set(figure.current, { zIndex: 90 })
                .set(tunnel, { visibility: "visible", x: -x, y: -y })
                .to(spiral, { scale: 7, rotation: 228, x, y, ease: "power3.in", duration: 1.05 }, 0)
                .to(
                    tunnel,
                    { x: 0, y: 0, rotation: -145, scale: 1, opacity: 1, duration: 1.06, ease: "power3.in" },
                    0,
                )
                .to(tunnel, { background: "#010509", duration: 0.16 }, 1);
        })();
    function activate(e) {
        const g = gesture.current;
        if (g.dragged && e.detail !== 0) return;
        if (e.detail === 0 || e.timeStamp - g.last < 600) {
            enter();
            return;
        }
        g.last = e.timeStamp;
    }
    const stop = () => setFailed(true);
    return (
        <div className="figure" ref={figure}>
            <div className="vortex" aria-hidden="true" />
            <div className="instrument">
                <div className="guides" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                </div>
                <div
                    className="object"
                    role="button"
                    tabIndex={0}
                    aria-label="Enter the space station"
                    onClick={activate}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            enter();
                        }
                    }}
                    onPointerMove={(e) => {
                        const g = gesture.current;
                        if (
                            e.currentTarget.hasPointerCapture(e.pointerId) &&
                            Math.hypot(e.clientX - g.x, e.clientY - g.y) > 8
                        ) {
                            g.dragged = true;
                            g.last = -Infinity;
                        }
                        const r = e.currentTarget.getBoundingClientRect();
                        Object.assign(clock.current, {
                            x: (e.clientX - r.left) / r.width - 0.5,
                            y: (e.clientY - r.top) / r.height - 0.5,
                            drag:
                                clock.current.drag +
                                (e.currentTarget.hasPointerCapture(e.pointerId) ? e.movementX * 0.012 : 0),
                        });
                    }}
                    onPointerDown={(e) => {
                        Object.assign(gesture.current, { x: e.clientX, y: e.clientY, dragged: false });
                        e.currentTarget.setPointerCapture(e.pointerId);
                    }}
                    onPointerLeave={() => {
                        Object.assign(clock.current, { x: 0, y: 0 });
                    }}
                >
                    {failed ? (
                        <Wire />
                    ) : (
                        <Guard onFailure={stop}>
                            <Suspense fallback={<Wire />}>
                                <Sculpture clock={clock} onFailure={stop} />
                            </Suspense>
                        </Guard>
                    )}
                </div>
            </div>
            <div className="caption meta flex items-center justify-end">
                <span className="mr-auto max-w-[32ch] text-left font-sans text-[13px] leading-snug font-semibold tracking-normal normal-case">
                    Click the spiral twice to get pulled into the space station.
                </span>
                {!failed && (
                    <div className="flex">
                        <button
                            aria-label="Rotate sculpture"
                            onClick={() => Object.assign(clock.current, { drag: clock.current.drag + 0.33 })}
                        >
                            <RotateCw size={15} />
                        </button>
                        {!reduced && (
                            <button
                                aria-label={paused ? "Play rotation" : "Pause rotation"}
                                onClick={() => {
                                    Object.assign(clock.current, { paused: !paused });
                                    setPaused(!paused);
                                }}
                            >
                                {paused ? <Play size={15} /> : <Pause size={15} />}
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
