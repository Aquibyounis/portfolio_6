import { useState, useRef, useEffect, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "motion/react";
import { Map as MapIcon, LogOut, Settings2 } from "lucide-react";
import PortfolioMedia from "../../components/PortfolioMedia";
import { airlock, categories, flight, hall, rooms, stops, screens, certificates } from "./route";
import { createPilot } from "./pilot";
import Stick from "./Stick";
import Flight from "./Flight";
import { ventilation } from "./ambient";
import "./orbital.css";
gsap.registerPlugin(ScrollTrigger);
const media = import.meta.glob("../../assets/certificates/*.{png,jpg}", { eager: true, import: "default" });

const fallback = () =>
    !window.WebGL2RenderingContext || !document.createElement("canvas").getContext("webgl2");
function Record({ room, jump, release }) {
    const [index, set] = useState(0);
    const [name, issuer, date, slug] = certificates[index];
    const src = Object.entries(media).find(([key]) => key.split("/").pop().split(".")[0] === slug)?.[1];
    return (
        <article>
            <small>
                ORBITAL / {room.sector ?? "Station"} •{" "}
                {room === hall ? "PROJECTS" : String(rooms.indexOf(room)).padStart(2, "0")}
            </small>
            <h2>{room.title}</h2>
            {room.scope ? (
                <div className="lens">
                    <a href={src} target="_blank" rel="noreferrer">
                        <img key={slug} src={src} alt={name} />
                    </a>
                    <h3>{name}</h3>
                    <p>
                        {issuer} • {date}
                    </p>
                    <button onClick={() => set((index + 6) % 7)}>← Previous</button> {index + 1} / 7{" "}
                    <button onClick={() => set((index + 1) % 7)}>Next →</button>
                </div>
            ) : (
                room.lines.map((line) => <p key={line}>{line}</p>)
            )}
            {room.links &&
                Object.entries(room.links).map(([label, url]) => (
                    <a key={label} href={url} target="_blank" rel="noreferrer">
                        {label} ↗
                    </a>
                ))}
            {room.path === "/research" && (
                <>
                    <PortfolioMedia folder="research" slug="llamavsmistral_paper" label="Research paper" />
                    <PortfolioMedia
                        folder="research"
                        slug="amity_university_llama_mistral_papaer_presentation"
                        label="Presentation"
                    />
                </>
            )}
            {room.path === "/hackathons" && (
                <PortfolioMedia folder="hackathons" slug="supervity_hackathon" label="Participation" />
            )}
            {(room === rooms[0] || room === hall) && jump && (
                <div className="manifest">
                    {(room === hall ? rooms.slice(1, 8) : categories.slice(1)).map((r) => (
                        <button key={r.title} onClick={() => jump(r.at)}>
                            {r.title}
                        </button>
                    ))}
                </div>
            )}
            {room === rooms.at(-1) && release && <button onClick={release}>Cycle EVA lock →</button>}
        </article>
    );
}
function StationTools({ open }) {
    return (
        <nav className="station-tools" aria-label="Station">
            <button type="button" onClick={open} aria-label="Station map" title="Station map">
                <MapIcon size={20} />
            </button>
            <a href="/#home">
                <LogOut size={18} />
                Exit
            </a>
        </nav>
    );
}
function Directory({ select }) {
    const w = 520,
        h = 342;
    const nodes = [
        { title: "Mission control", x: 54, y: 72, at: categories[0].at, group: "CONTROL" },
        {
            title: "Crew berth",
            x: 92,
            y: 162,
            at: categories.find((r) => r.title === "Crew berth")?.at,
            group: "HAB",
        },
        { title: "Projects", x: 184, y: 162, at: hall.at, group: "PROJECTS" },
        ...rooms
            .slice(1, 8)
            .map((r, i) => ({
                title: r.title,
                x: 184 + (i % 4) * 55,
                y: 239 + Math.floor(i / 4) * 34,
                at: r.at,
                group: "P" + String(i + 1).padStart(2, "0"),
            })),
        { title: "Gym", x: 277, y: 72, at: categories.find((r) => r.title === "Gym")?.at, group: "FIT" },
        {
            title: "Suit room",
            x: 331,
            y: 72,
            at: categories.find((r) => r.title === "Suit room")?.at,
            group: "EVA",
        },
        {
            title: "Research",
            x: 354,
            y: 162,
            at: categories.find((r) => r.title === "Research")?.at,
            group: "LAB",
        },
        {
            title: "Hackathons",
            x: 402,
            y: 162,
            at: categories.find((r) => r.title === "Hackathons")?.at,
            group: "LAB",
        },
        {
            title: "Earth observatory",
            x: 469,
            y: 72,
            at: categories.find((r) => r.title === "Earth observatory")?.at,
            group: "CUP",
        },
        {
            title: "EVA pod",
            x: 468,
            y: 239,
            at: categories.find((r) => r.title === "EVA pod")?.at,
            group: "EVA",
        },
        {
            title: "Transfer shaft",
            x: 260,
            y: 130,
            at: categories.find((r) => r.title === "Crew berth")?.at,
            group: "LIFT",
        },
    ].filter((n) => Number.isInteger(n.at));
    return (
        <>
            <h2>Station blueprint</h2>
            <p>Select a blue marker to fly directly to its room.</p>
            <div className="station-plan">
                <svg viewBox={`0 0 ${w} ${h}`} role="group" aria-label="Two deck station blueprint">
                    <ellipse className="deck" cx="260" cy="76" rx="224" ry="48" />
                    <ellipse className="deck" cx="260" cy="76" rx="96" ry="25" />
                    <ellipse className="deck" cx="260" cy="267" rx="224" ry="48" />
                    <ellipse className="deck" cx="260" cy="267" rx="96" ry="25" />
                    <path
                        className="connector"
                        d="M54 76 L184 162 M277 72 L260 219 M331 72 L354 162 M469 72 L468 239 M54 76 L184 162"
                    />
                    {nodes.map((n) => (
                        <g
                            key={n.title}
                            className="destination"
                            role="button"
                            tabIndex="0"
                            aria-label={n.title}
                            onClick={() => select(n)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    select(n);
                                }
                            }}
                        >
                            <circle cx={n.x} cy={n.y} r={6} />
                            <text className="map-label" x={n.x + 9} y={n.y + 3}>
                                {n.group}
                            </text>
                            <title>{n.title}</title>
                        </g>
                    ))}
                    <circle className="you" cx="260" cy="76" r="4" />
                </svg>
            </div>
            <div className="manifest">
                {nodes.map((n) => (
                    <button key={n.title} onClick={() => select(n)}>
                        {n.title}
                    </button>
                ))}
            </div>
        </>
    );
}
export default function Orbital() {
    const reduced = useReducedMotion();
    const [offline, fail] = useState(fallback);
    const [loaded, load] = useState(false);
    const [panel, show] = useState(null);
    const [sound, mute] = useState(false);
    const [state] = useState(createPilot);
    const pilot = useRef(state),
        info = useRef(),
        action = useRef();
    const [slow, setSlow] = useState(false);
    const dialog = useRef(null),
        root = useRef(null),
        visor = useRef(null),
        footer = useRef(null);
    const ready = useCallback(() => load(true), []);
    const failed = useCallback(() => fail(true), []);
    const simple = offline || reduced;
    const travel = useCallback(
        (to) => {
            show(null);
            state.jump(to);
            const canvas = root.current?.querySelector("canvas");
            if (canvas && !simple)
                canvas.animate([{ opacity: 0.08 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
        },
        [state, simple],
    );
    useEffect(() => {
        if (sound) return ventilation();
    }, [sound]);
    useEffect(() => {
        pilot.current.paused = !!panel;
        pilot.current.held.clear();
        if (panel) dialog.current?.showModal();
        else dialog.current?.close();
    }, [panel]);
    useEffect(() => {
        if (simple || !loaded) return;
        const p = pilot.current;
        const controller = new AbortController();
        const { signal } = controller;
        const nearestScreen = () =>
            screens.find(
                (r) => p.position.distanceToSquared({ x: r.screen[0], y: r.screen[1], z: r.screen[2] }) < 19,
            );
        p.read = show;
        p.select = (room) => travel(room.at);
        p.interact = () => {
            if (p.toggle()) return;
            const room = nearestScreen();
            if (room) show(room);
            else if (p.mode === "Guided") p.stop();
            else p.scroll(1);
        };
        function keys(e) {
            const k = e.key.toLowerCase();
            if (e.type === "keyup") {
                p.held.delete(k);
                return;
            }
            if (dialog.current?.open || e.altKey || e.metaKey || e.ctrlKey) return;
            if (e.target.closest("button,a") && (k === " " || k === "enter")) return;
            if (
                [
                    "arrowup",
                    "arrowdown",
                    "arrowright",
                    "arrowleft",
                    "w",
                    "a",
                    "s",
                    "d",
                    "shift",
                    " ",
                ].includes(k)
            ) {
                e.preventDefault();
                p.held.add(k);
            } else if (!e.repeat) {
                if (k === "enter" || k === "e") p.interact();
                if (k === "m") show("map");
                if (k === "escape") p.stop();
            }
        }
        function reset() {
            p.held.clear();
            p.stick = [0, 0];
            p.aim = [0, 0];
            p.rise = 0;
        }
        window.addEventListener("keydown", keys, { signal });
        window.addEventListener("keyup", keys, { signal });
        window.addEventListener("blur", reset, { signal });
        const observer = ScrollTrigger.observe({
            target: root.current,
            type: "wheel",
            tolerance: 28,
            onDown: () => {
                if (!p.paused) p.scroll(1);
            },
            onUp: () => {
                if (!p.paused) p.scroll(-1);
            },
        });
        function update() {
            const aperture = Math.min(1, p.elapsed * 0.56);
            visor.current.style.background =
                "linear-gradient(black " +
                (50 - aperture * 52) +
                "%, transparent " +
                (50 - aperture * 50) +
                "%, transparent " +
                (50 + aperture * 50) +
                "%, black " +
                (50 + aperture * 52) +
                "%)";
            const fade = Math.max(0, Math.min(1, (p.position.y - 145) / 130));
            footer.current.style.transform = "translateY(" + (1 - fade) * 110 + "%)";
            footer.current.style.opacity = fade;
            footer.current.inert = fade < 0.4;
            const label = p.lock
                ? "Unlock hatch • E"
                : nearestScreen()
                  ? "Inspect • E"
                  : p.mode === "Guided"
                    ? "Stop"
                    : "Glide →";
            if (action.current.textContent !== label) action.current.textContent = label;
            const zone = stops.find(
                (r) =>
                    Math.hypot(
                        flight[r.at][0] - p.position.x,
                        flight[r.at][1] - p.position.y,
                        flight[r.at][2] - p.position.z,
                    ) < 4,
            );
            const target = stops.find((r) => r.at === p.target);
            const name =
                p.mode === "Guided" && target
                    ? "→ " + target.title
                    : (zone?.title ??
                      (p.position.y < 2 ? "Crew berth" : p.position.x > 10 ? "Project branch" : "Transfer"));
            const text = p.mode + "  /  " + name;
            if (info.current.textContent !== text) info.current.textContent = text;
            root.current.dataset.position = p.position
                .toArray()
                .map((v) => v.toFixed(2))
                .join(",");
        }
        gsap.ticker.add(update);
        return () => {
            controller.abort();
            observer.kill();
            gsap.ticker.remove(update);
            reset();
        };
    }, [loaded, simple, travel]);

    function alarm() {
        pilot.current.alarm = true;
        show("alarm");
    }
    function recover() {
        pilot.current.alarm = false;
        pilot.current.recover();
        show(null);
    }
    if (simple)
        return (
            <main className="orbital logbook">
                <StationTools open={() => show("map")} />
                <dialog ref={dialog} onCancel={() => show(null)}>
                    <button className="dismiss" onClick={() => show(null)}>
                        Close ×
                    </button>
                    <Directory
                        select={(room) => {
                            show(null);
                            document.getElementById("record-" + room.at)?.scrollIntoView();
                        }}
                    />
                </dialog>
                <h1>ORBITAL</h1>
                <p>{reduced ? "Reduced motion" : "3D unavailable"} • Station records</p>
                {stops.map((r) => (
                    <section key={r.title} id={"record-" + r.at}>
                        {r.lines ? <Record room={r} /> : <h2>{r.title}</h2>}
                    </section>
                ))}
                <footer>Thank you • Pula Aquib Younis</footer>
            </main>
        );
    return (
        <main className="orbital" ref={root}>
            <div className="port">
                <StationTools open={() => show("map")} />
                <Canvas
                    frameloop="never"
                    dpr={[0.65, 1.15]}
                    gl={{ antialias: false, alpha: false }}
                    camera={{ near: 0.025, far: 1000, fov: 74 }}
                >
                    <Flight pilot={pilot} ready={ready} failed={failed} />
                </Canvas>
                {!loaded && <div role="status">ORBITAL • Loading station…</div>}
                <div className="visor" ref={visor} />
                <output className="telemetry" ref={info}>
                    Crew berth
                </output>
                <Stick
                    onMove={(v) => {
                        pilot.current.stick = v;
                    }}
                    axis="stick"
                    label="Move"
                />
                <Stick
                    onMove={(v) => {
                        pilot.current.aim = v;
                    }}
                    axis="aim"
                    label="Look"
                />
                <div className="altitude">
                    <button
                        aria-label="Float up"
                        onPointerDown={(e) => {
                            e.currentTarget.setPointerCapture(e.pointerId);
                            pilot.current.rise = 1;
                        }}
                        onLostPointerCapture={() => {
                            pilot.current.rise = 0;
                        }}
                    >
                        ↑
                    </button>
                    <button
                        aria-label="Float down"
                        onPointerDown={(e) => {
                            e.currentTarget.setPointerCapture(e.pointerId);
                            pilot.current.rise = -1;
                        }}
                        onLostPointerCapture={() => {
                            pilot.current.rise = 0;
                        }}
                    >
                        ↓
                    </button>
                </div>
                <div className="console">
                    <button aria-label="Flight settings" onClick={() => show("settings")}>
                        <Settings2 size={17} />
                    </button>
                    <button ref={action} disabled={!loaded} onClick={() => pilot.current.interact()}>
                        Explore
                    </button>
                    <button onClick={() => pilot.current.stop()}>Brake</button>
                </div>
                <footer ref={footer}>
                    <p>Thank you for visiting</p>
                    <h1>Pula Aquib Younis</h1>
                    <button onClick={() => travel(0)}>Return to berth</button>
                </footer>
            </div>
            <dialog
                ref={dialog}
                onCancel={(e) => {
                    if (panel === "alarm") e.preventDefault();
                    else show(null);
                }}
            >
                {panel !== "alarm" && (
                    <button className="dismiss" onClick={() => show(null)}>
                        Close ×
                    </button>
                )}
                {panel === "map" ? (
                    <Directory select={(room) => travel(room.at)} />
                ) : panel === "settings" ? (
                    <>
                        <h2>Flight settings</h2>
                        <p>
                            Use the sticks or WASD to float. Drag to look. Space and Shift move vertically.
                            Scroll one step at a time. Press E at a hatch or screen, Escape to brake. A
                            gamepad works too.
                        </p>
                        <button
                            aria-pressed={slow}
                            onClick={() => {
                                pilot.current.speed = slow ? 1 : 0.55;
                                setSlow(!slow);
                            }}
                        >
                            Speed {slow ? "0.55×" : "1×"}
                        </button>
                        <button aria-pressed={sound} onClick={() => mute(!sound)}>
                            Sound {sound ? "on" : "off"}
                        </button>
                        <button onClick={alarm}>Simulate pressure breach</button>
                    </>
                ) : panel === "alarm" ? (
                    <>
                        <h2>Pressure loss</h2>
                        <p>Simulation • Emergency bulkheads closed. Restore your last checkpoint.</p>
                        <button onClick={recover}>Restore checkpoint</button>
                    </>
                ) : (
                    panel && <Record room={panel} jump={travel} release={() => travel(airlock)} />
                )}
            </dialog>
        </main>
    );
}

