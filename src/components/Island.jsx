import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { motion, useMotionValue, useSpring } from "motion/react";
import { ChevronDown } from "lucide-react";
import { toggleSound } from "../scene/bleach/sound";
import { chapters } from "../data/portfolio";
import { worlds, update, useWorld } from "../scene/store";

gsap.registerPlugin(MorphSVGPlugin);
function Choice({ name, index, select }) {
    const { active, reduced } = useWorld();
    const x = useMotionValue(0),
        y = useMotionValue(0);
    const sx = useSpring(x, { stiffness: 260, damping: 18 }),
        sy = useSpring(y, { stiffness: 260, damping: 18 });
    return (
        <div className="choice">
            <motion.button
                type="button"
                data-world={index}
                aria-pressed={active === name}
                onClick={() => select(name)}
                style={reduced ? {} : { x: sx, y: sy }}
                onPointerMove={(event) => {
                    if (reduced || event.pointerType !== "mouse") return;
                    const rect = event.currentTarget.getBoundingClientRect();
                    x.set((event.clientX - rect.left - rect.width / 2) * 0.11);
                    y.set((event.clientY - rect.top - rect.height / 2) * 0.1);
                }}
                onPointerLeave={() => {
                    x.set(0);
                    y.set(0);
                }}
                whileTap={reduced ? {} : { scale: 0.94 }}
            >
                <span className="emblem" aria-hidden="true">
                    {["//", "~", "+"][index]}
                </span>
                <strong>{name}</strong>
                <small>{index ? "Future preview" : "Scene 01-09"}</small>
                {active === name && <motion.i layoutId={reduced ? undefined : "current"} />}
            </motion.button>
        </div>
    );
}
export default function Island() {
    const { active, open, reduced, chapter, audio } = useWorld();
    const scope = useRef(null),
        trigger = useRef(null),
        timeline = useRef(null);
    function close() {
        update({ open: false });
        trigger.current.focus({ preventScroll: true });
    }
    useGSAP(
        () => {
            const el = scope.current;
            const tl = gsap.timeline({
                paused: true,
                onComplete: () => update({ transitioning: false }),
                onReverseComplete: () => update({ transitioning: false }),
            });
            tl.to(el, { width: 490, height: 412, borderRadius: 38, duration: 0.52, ease: "back.out(1.18)" })
                .to(
                    ".liquid",
                    {
                        morphSVG:
                            "M100 0 H400 Q500 0 500 53 C500 154 335 143 250 194 C165 143 0 154 0 53 Q0 0 100 0 Z",
                        duration: 0.19,
                        ease: "power2.in",
                    },
                    0,
                )
                .to(
                    ".liquid",
                    {
                        morphSVG:
                            "M45 0 H455 Q500 0 500 42 C500 210 500 210 250 210 C0 210 0 210 0 42 Q0 0 45 0 Z",
                        duration: 0.32,
                        ease: "power3.out",
                    },
                    0.19,
                )
                .fromTo(
                    ".choice",
                    { opacity: 0, y: -18, scale: 0.78 },
                    { opacity: 1, y: 0, scale: 1, duration: 0.34, stagger: 0.06, ease: "back.out(1.5)" },
                    0.15,
                );
            timeline.current = tl;
            function outside(e) {
                if (!el.contains(e.target)) update({ open: false });
            }
            document.addEventListener("pointerdown", outside);
            return () => document.removeEventListener("pointerdown", outside);
        },
        { scope },
    );
    useGSAP(
        () => {
            const tl = timeline.current;
            if (reduced) {
                tl.progress(open ? 1 : 0).pause();
                update({ transitioning: false });
            } else if (open) {
                update({ transitioning: true });
                tl.timeScale(1).play();
            } else if (tl.progress() > 0) {
                update({ transitioning: true });
                tl.timeScale(1.45).reverse();
            }
            if (open) scope.current.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
        },
        { scope, dependencies: [open, reduced] },
    );
    return (
        <nav
            className="island"
            ref={scope}
            aria-label="Universe"
            onKeyDown={(e) => {
                if (e.key === "Escape") close();
            }}
            onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) update({ open: false });
            }}
        >
            <svg className="island-fluid" aria-hidden="true" viewBox="0 0 500 210" preserveAspectRatio="none">
                <path
                    className="liquid"
                    d="M65 0 H435 Q500 0 500 105 C500 210 500 210 250 210 C0 210 0 210 0 105 Q0 0 65 0 Z"
                />
            </svg>
            <button
                className="switch"
                ref={trigger}
                aria-expanded={open}
                aria-controls="choices"
                onClick={() => update({ open: !open })}
            >
                <b>
                    AY<span>.</span>
                </b>
                <span className="technical">
                    {active} · 0{chapter + 1}
                </span>
                <ChevronDown aria-hidden="true" size={18} />
            </button>
            <div id="choices" inert={!open} aria-hidden={!open}>
                {worlds.map((name, index) => (
                    <Choice
                        key={name}
                        name={name}
                        index={index}
                        select={(value) => {
                            update({ active: value });
                            close();
                        }}
                    />
                ))}
                <div className="jump">
                    {chapters.map((name, i) => (
                        <a
                            key={name}
                            href={"#scene-" + i}
                            aria-current={chapter === i ? "step" : undefined}
                            onClick={close}
                        >
                            {name}
                        </a>
                    ))}
                    <button
                        onClick={() => {
                            update({ reduced: true });
                            close();
                            document.getElementById("scene-1").focus();
                        }}
                    >
                        Skip cinema
                    </button>
                    <button aria-pressed={audio} onClick={() => toggleSound()}>
                        Sound {audio ? "on" : "off"}
                    </button>
                    <button aria-pressed={reduced} onClick={() => update({ reduced: !reduced })}>
                        Reduce motion {reduced ? "✓" : ""}
                    </button>
                </div>
            </div>
        </nav>
    );
}
