import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ArrowLeft, ArrowRight, X, Expand } from "lucide-react";
import "../styles/gallery.css";
const images = import.meta.glob("../assets/certificates/*.{png,jpg,jpeg,webp,avif}", {
    eager: true,
    import: "default",
});
function artwork(slug) {
    return Object.entries(images).find(([path]) => path.split("/").pop().split(".")[0] === slug)?.[1];
}
export default function CredentialGallery({ entries, reduced, onActive }) {
    const root = useRef(null),
        modal = useRef(null),
        controls = useRef(null);
    const [selected, setSelected] = useState(0);
    const count = entries.length;
    const [title, issuer, detail, slug] = entries[selected];
    useGSAP(
        () => {
            const el = root.current,
                stage = el.querySelector(".gallery-stage"),
                cards = [...stage.children];
            const wrap = gsap.utils.wrap(-count / 2, count / 2);
            let position = 0,
                goal = 0,
                last = -1,
                drag = null,
                snap,
                blurClick = false;
            function paint() {
                const active = gsap.utils.wrap(0, count, Math.round(position));
                if (active !== last) {
                    last = active;
                    setSelected(active);
                    onActive(active);
                }
                cards.forEach((card, i) => {
                    const d = wrap(i - position),
                        distance = Math.abs(d);
                    const x = d * (innerWidth < 700 ? 73 : 41),
                        y = Math.sin(d * 1.6) * 5;
                    card.style.transform =
                        "translate(-50%,-50%) translate3d(" +
                        x +
                        "vw," +
                        y +
                        "vh,0) rotate(" +
                        -d * 5 +
                        "deg) scale(" +
                        (1 - Math.min(distance, 2) * 0.15) +
                        ")";
                    card.style.zIndex = String(100 - Math.round(distance * 20));
                    card.style.opacity = String(Math.max(0, 1 - distance * 0.27));
                });
            }
            function tick(_, ms) {
                if (position === goal) return;
                position += (goal - position) * (1 - Math.exp(-ms / (drag ? 40 : 105)));
                if (Math.abs(position - goal) < 0.001) position = goal;
                paint();
            }
            function move(to) {
                goal = to;
                if (reduced) {
                    position = goal;
                    paint();
                }
            }
            function go(index) {
                clearTimeout(snap);
                move(goal + wrap(index - goal));
            }
            function step(delta) {
                clearTimeout(snap);
                move(Math.round(goal) + delta);
            }
            function hash() {
                const match = location.hash.match(/^#entry-(\d+)$/);
                if (match) go(Number(match[1]));
            }
            function wheel(e) {
                if (
                    e.ctrlKey ||
                    modal.current.open ||
                    drag ||
                    e.target.closest("nav") ||
                    (el.scrollHeight > innerHeight && !stage.contains(e.target))
                )
                    return;
                e.preventDefault();
                const change = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
                if (!change) return;
                clearTimeout(snap);
                move(goal + gsap.utils.clamp(-1, 1, (change * (e.deltaMode ? 32 : 1)) / 320));
                snap = setTimeout(() => move(Math.round(goal + Math.sign(change) * 0.22)), 160);
            }
            function start(e) {
                if (!e.isPrimary || e.button !== 0) return;
                clearTimeout(snap);
                blurClick = false;
                goal = position;
                drag = { x: e.clientX, y: e.clientY, initial: position, id: e.pointerId };
            }
            function slide(e) {
                if (drag?.id !== e.pointerId) return;
                const dx = drag.x - e.clientX,
                    dy = drag.y - e.clientY;
                if (!blurClick && Math.hypot(dx, dy) < 6) return;
                blurClick = true;
                stage.setPointerCapture(e.pointerId);
                move(
                    drag.initial + (Math.abs(dx) > Math.abs(dy) ? dx : dy) / Math.min(innerWidth * 0.55, 530),
                );
            }
            function stop(e) {
                if (drag?.id !== e.pointerId) return;
                if (!blurClick) move(Math.round(goal));
                if (blurClick) {
                    const shift = goal - drag.initial;
                    move(Math.round(goal + gsap.utils.clamp(-0.4, 0.4, shift * 0.85)));
                }
                drag = null;
            }
            function keys(e) {
                if (e.defaultPrevented || document.querySelector("dialog[open]") || e.target.closest("nav"))
                    return;
                if (["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) {
                    e.preventDefault();
                    step(["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : -1);
                }
            }
            controls.current = {
                go,
                step,
                open(i, e) {
                    if (blurClick && e.detail) return;
                    if (i !== last) go(i);
                    else modal.current.showModal();
                },
            };
            const controller = new AbortController();
            const options = { signal: controller.signal };
            el.addEventListener("wheel", wheel, { ...options, passive: false });
            stage.addEventListener("pointerdown", start, options);
            stage.addEventListener("pointermove", slide, options);
            window.addEventListener("pointerup", stop, options);
            window.addEventListener("pointercancel", stop, options);
            window.addEventListener("hashchange", hash, options);
            window.addEventListener("keydown", keys, options);
            window.addEventListener("resize", paint, options);
            paint();
            hash();
            if (!reduced) gsap.ticker.add(tick);
            return () => {
                clearTimeout(snap);
                controller.abort();
                gsap.ticker.remove(tick);
            };
        },
        { scope: root, dependencies: [count, reduced, onActive], revertOnUpdate: true },
    );
    return (
        <section ref={root} className="credential-gallery" aria-label="Certificate gallery">
            <header>
                <p className="meta">Training & badges</p>
                <h1>
                    Certificates<span className="text-accent">.</span>
                </h1>
            </header>
            <div className="gallery-stage">
                {entries.map(([name, , , file], i) => (
                    <article key={file}>
                        <button
                            tabIndex={selected === i ? 0 : -1}
                            aria-label={(selected === i ? "Enlarge " : "Select ") + name}
                            onClick={(e) => controls.current.open(i, e)}
                        >
                            {artwork(file) ? <img draggable="false" src={artwork(file)} alt={name} /> : name}
                        </button>
                        <h2 className="sr-only">{name}</h2>
                    </article>
                ))}
            </div>
            <div className="gallery-caption">
                <div className="gallery-nav">
                    <button aria-label="Previous certificate" onClick={() => controls.current.step(-1)}>
                        <ArrowLeft />
                    </button>
                    <span className="meta">
                        0{selected + 1} / 0{count}
                    </span>
                    <button aria-label="Next certificate" onClick={() => controls.current.step(1)}>
                        <ArrowRight />
                    </button>
                </div>
                <div key={title} className="gallery-label" aria-live="polite">
                    <p className="meta">{issuer}</p>
                    <h2>{title}</h2>
                    <p>{detail}</p>
                </div>
                <button className="gallery-expand" onClick={() => modal.current.showModal()}>
                    <Expand size={16} /> Inspect
                </button>
            </div>
            <div className="gallery-index">
                {entries.map(([name, , , file], i) => (
                    <button
                        key={file}
                        aria-label={"Go to " + name}
                        aria-current={i === selected ? "true" : undefined}
                        onClick={() => controls.current.go(i)}
                    >
                        {artwork(file) ? <img src={artwork(file)} alt="" /> : i + 1}
                    </button>
                ))}
            </div>
            <p className="meta gallery-hint">Drag or scroll to explore</p>
            <dialog
                ref={modal}
                aria-label={title}
                onClick={(e) => {
                    if (e.target === modal.current) modal.current.close();
                }}
            >
                <button aria-label="Close certificate" onClick={() => modal.current.close()}>
                    <X />
                </button>
                {artwork(slug) && (
                    <a href={artwork(slug)} target="_blank" rel="noopener noreferrer">
                        <img src={artwork(slug)} alt={title} />
                    </a>
                )}
            </dialog>
        </section>
    );
}
