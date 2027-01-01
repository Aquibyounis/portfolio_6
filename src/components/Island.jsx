import { useRef, useState, useEffect } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { motion, useMotionValue, useSpring } from "motion/react";
import {
    Menu,
    X,
    Code,
    Plus,
    House,
    UserRound,
    Route,
    Layers,
    FlaskConical,
    ArrowUpRight,
} from "lucide-react";
import { sections } from "../data/portfolio";
gsap.registerPlugin(MorphSVGPlugin, useGSAP);
const icons = [House, UserRound, Route, Code, Layers, FlaskConical, ArrowUpRight];
function Option({ i, active, close, reduced, label, href, collection }) {
    const x = useMotionValue(0),
        y = useMotionValue(0);
    const sx = useSpring(x, { stiffness: 350, damping: 23 }),
        sy = useSpring(y, { stiffness: 350, damping: 23 });
    const Icon = collection ? Layers : icons[i];
    return (
        <li>
            <motion.a
                href={href}
                aria-current={active ? "location" : undefined}
                onClick={close}
                style={reduced ? {} : { x: sx, y: sy }}
                whileTap={reduced ? {} : { scale: 0.96 }}
                onPointerMove={(e) => {
                    if (reduced || e.pointerType !== "mouse") return;
                    const r = e.currentTarget.getBoundingClientRect();
                    x.set((e.clientX - r.left - r.width / 2) * 0.08);
                    y.set((e.clientY - r.top - r.height / 2) * 0.18);
                }}
                onPointerLeave={() => {
                    x.set(0);
                    y.set(0);
                }}
            >
                <Icon size={16} />
                {label}
                {active && <motion.i layoutId={reduced ? undefined : "here"} />}
            </motion.a>
        </li>
    );
}
export default function Island({ active, reduced, labels = sections, title, pages }) {
    const [open, setOpen] = useState(false);
    const nav = useRef(null),
        button = useRef(null),
        animation = useRef(null);
    useGSAP(
        () => {
            const tl = gsap.timeline({ paused: true });
            tl.to(nav.current, {
                width: pages ? 268 : 336,
                height: pages ? 66 + 53 * pages.length : 66 + 58 * Math.ceil(labels.length / 2),
                duration: 0.48,
                ease: "power3.inOut",
            })
                .to(
                    "path.liquid",
                    {
                        morphSVG:
                            "M48 0H288Q336 0 336 60C336 235 195 170 168 239C122 188 0 234 0 60Q0 0 48 0Z",
                        duration: 0.21,
                    },
                    0,
                )
                .to(
                    "path.liquid",
                    {
                        morphSVG: "M29 0H307Q336 0 336 29V213Q336 242 307 242H29Q0 242 0 213V29Q0 0 29 0Z",
                        duration: 0.27,
                    },
                    0.21,
                )
                .to(pages ? "button svg" : ".toggle-icon", { rotate: pages ? 180 : 45, duration: 0.26 }, 0)
                .fromTo(
                    "li",
                    { y: -7, opacity: 0 },
                    { y: 0, opacity: 1, stagger: 0.027, duration: 0.22 },
                    0.21,
                );
            tl.fromTo("ul", { pointerEvents: "none" }, { pointerEvents: "auto", duration: 0.01 }, 0.48);
            animation.current = tl;
        },
        { scope: nav },
    );
    useGSAP(
        () => {
            const tl = animation.current;
            if (reduced) tl.progress(open ? 1 : 0).pause();
            else if (open) tl.timeScale(1).play();
            else tl.timeScale(1.45).reverse();
        },
        { scope: nav, dependencies: [open, reduced] },
    );
    useEffect(() => {
        if (!open) return;
        function outside(e) {
            if (!nav.current.contains(e.target)) setOpen(false);
        }
        document.addEventListener("pointerdown", outside);
        return () => document.removeEventListener("pointerdown", outside);
    }, [open]);
    function close() {
        setOpen(false);
        button.current.focus({ preventScroll: true });
    }
    return (
        <nav
            ref={nav}
            className={pages ? "island page-menu" : "island"}
            role={pages ? "group" : undefined}
            aria-label={pages ? "Pages" : "Sections"}
            onKeyDown={(e) => {
                if (e.key === "Escape") close();
            }}
            onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
            }}
        >
            <svg
                className="absolute inset-0 -z-10 size-full"
                aria-hidden="true"
                viewBox="0 0 336 242"
                preserveAspectRatio="none"
            >
                <path
                    className="liquid"
                    fill="#0a0a0a"
                    d="M48 0H288Q336 0 336 121Q336 242 288 242H48Q0 242 0 121Q0 0 48 0Z"
                />
            </svg>
            <button
                ref={button}
                className="flex h-12 w-full items-center justify-between gap-4 px-5"
                aria-expanded={open}
                aria-label={pages ? "Page menu" : undefined}
                aria-controls={pages ? "pages" : "sections"}
                onClick={() => setOpen(!open)}
            >
                {pages ? (
                    open ? (
                        <X size={20} />
                    ) : (
                        <Menu size={20} />
                    )
                ) : (
                    <>
                        <b className="tracking-[-.06em]">AY.</b>
                        <span className="flex items-center gap-2 text-[13px] font-semibold">
                            <i className="signal" />
                            {title || sections[active]}
                        </span>
                        <Plus size={17} className="toggle-icon" />
                    </>
                )}
            </button>
            {pages ? (
                <ul
                    id="pages"
                    style={{ maxHeight: "calc(90dvh - 50px)", overflowY: "auto" }}
                    inert={!open}
                    aria-hidden={!open}
                >
                    {pages.map(({ title, path }) => (
                        <li key={path}>
                            <a
                                href={path}
                                aria-current={
                                    location.pathname + location.search === path ? "page" : undefined
                                }
                                onClick={close}
                            >
                                {title}
                                <ArrowUpRight size={16} />
                            </a>
                        </li>
                    ))}
                </ul>
            ) : (
                <>
                    <ul
                        id="sections"
                        className="grid grid-cols-2 gap-1 px-3 pt-2"
                        inert={!open}
                        aria-hidden={!open}
                    >
                        {labels.map((label, i) => (
                            <Option
                                label={label}
                                collection={title}
                                href={title ? "#entry-" + i : "#" + label.toLowerCase()}
                                key={label}
                                i={i}
                                active={i === active}
                                reduced={reduced}
                                close={close}
                            />
                        ))}
                    </ul>
                    <div className="readout" />
                </>
            )}
        </nav>
    );
}
