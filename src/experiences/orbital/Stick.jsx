import { useRef } from "react";
export default function Stick({ onMove, axis, label }) {
    const pad = useRef();
    function move(e) {
        const el = e.currentTarget;
        if (e.type === "pointerdown") el.setPointerCapture(e.pointerId);
        if (!el.hasPointerCapture(e.pointerId)) return;
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2,
            y = e.clientY - r.top - r.height / 2;
        const scale = Math.max(r.width * 0.34, Math.hypot(x, y));
        onMove([x / scale, ((axis === "stick" ? -1 : 1) * y) / scale]);
        pad.current.style.transform =
            "translate(" + (x / scale) * r.width * 0.29 + "px," + (y / scale) * r.height * 0.29 + "px)";
    }
    function stop() {
        onMove([0, 0]);
        pad.current.style.transform = "";
    }
    return (
        <div className={"thrust " + axis}>
            <button
                aria-label={label + " joystick"}
                onPointerDown={move}
                onPointerMove={move}
                onLostPointerCapture={stop}
                onPointerUp={stop}
                onPointerCancel={stop}
            >
                <i ref={pad} />
            </button>
            <span>{label}</span>
        </div>
    );
}
