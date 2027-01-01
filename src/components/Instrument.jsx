import { lazy, Suspense, Component, useState } from "react";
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
    const stop = () => setFailed(true);
    return (
        <div className="figure">
            <div className="instrument">
                <div className="guides" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                </div>
                <div
                    className="object"
                    aria-hidden="true"
                    onPointerMove={(e) => {
                        const r = e.currentTarget.getBoundingClientRect();
                        Object.assign(clock.current, {
                            x: (e.clientX - r.left) / r.width - 0.5,
                            y: (e.clientY - r.top) / r.height - 0.5,
                            drag:
                                clock.current.drag +
                                (e.currentTarget.hasPointerCapture(e.pointerId) ? e.movementX * 0.012 : 0),
                        });
                    }}
                    onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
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
