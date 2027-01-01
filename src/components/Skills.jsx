import SkillIcon from "./SkillIcon";
import { useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { skills } from "../data/portfolio";

import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
const groups = Object.entries(skills);
export default function Skills({ reduced }) {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const autoplay = !reduced && !paused;
    const scope = useRef(null);
    const items = groups[index][1].split(", ");
    useGSAP(
        () => {
            if (!autoplay) return;
            const root = scope.current;
            const rows = Array.from(root.querySelectorAll("ul"));
            const starts = rows.map((row) => row.scrollLeft);
            let distance = 0,
                direction = 1,
                velocity = 1;
            let widths = [];
            function measure() {
                widths = rows.map(
                    (row) =>
                        row.children[row.children.length / 3].offsetLeft - row.firstElementChild.offsetLeft,
                );
            }
            const trigger = ScrollTrigger.create({
                trigger: root,
                start: "top bottom",
                end: "bottom top",
                onUpdate: (self) => {
                    direction = self.direction;
                },
                onRefresh: measure,
            });
            measure();
            function tick(_, delta) {
                if (!trigger.isActive || document.hidden) return;
                const seconds = Math.min(delta, 64) / 1000;
                velocity += (direction - velocity) * (1 - Math.exp(-seconds * 6));
                distance += seconds * velocity * 46;
                rows.forEach((row, i) => {
                    const span = widths[i];
                    if (span)
                        row.scrollLeft = gsap.utils.wrap(0, span, (i ? distance : -distance) + starts[i]);
                });
            }
            gsap.ticker.add(tick);
            return () => gsap.ticker.remove(tick);
        },
        { scope, dependencies: [index, autoplay], revertOnUpdate: true },
    );
    return (
        <section id="skills" tabIndex={-1} className="editorial-container panel">
            <div className="rule" />
            <p className="meta kicker">04 / Toolkit</p>
            <div className="flex items-center justify-between">
                <h2>
                    Skills<span className="text-accent">.</span>
                </h2>
                <div className="controls flex gap-2">
                    {!reduced && (
                        <button
                            aria-label={paused ? "Play skill carousel" : "Pause skill carousel"}
                            onClick={() => setPaused(!paused)}
                        >
                            {paused ? <Play size={18} /> : <Pause size={18} />}
                        </button>
                    )}
                    <button
                        aria-label="Previous skill group"
                        onClick={() => setIndex((index + groups.length - 1) % groups.length)}
                    >
                        <ArrowLeft />
                    </button>
                    <button
                        aria-label="Next skill group"
                        onClick={() => setIndex((index + 1) % groups.length)}
                    >
                        <ArrowRight />
                    </button>
                </div>
            </div>
            <div className="mt-10 flex flex-wrap gap-1">
                {groups.map(([name], i) => (
                    <button
                        className="switcher"
                        key={name}
                        aria-pressed={index === i}
                        onClick={() => setIndex(i)}
                    >
                        {name}
                    </button>
                ))}
            </div>
            <div ref={scope} className="mt-7 grid gap-2" aria-live="polite">
                {[0, 1].map((row) => (
                    <ul
                        key={index + "-" + row}
                        tabIndex={autoplay ? -1 : 0}
                        aria-label={groups[index][0] + " skills row " + (row + 1)}
                        className={autoplay ? "skill-row autoplay" : "skill-row"}
                    >
                        {Array.from({ length: reduced ? 1 : 3 }, (_, copy) =>
                            items
                                .filter((_, i) => i % 2 === row)
                                .map((skill, i) => (
                                    <li
                                        key={skill + copy}
                                        aria-hidden={copy > 0 ? true : undefined}
                                        className="skill-card"
                                        style={{ animationDelay: i * 35 + "ms" }}
                                        onPointerMove={(e) => {
                                            if (reduced) return;
                                            const r = e.currentTarget.getBoundingClientRect();
                                            e.currentTarget.style.setProperty(
                                                "--point",
                                                e.clientX - r.left + "px " + (e.clientY - r.top) + "px",
                                            );
                                        }}
                                    >
                                        <span className="meta">/ 0{i * 2 + row + 1}</span>
                                        <SkillIcon name={skill} />
                                        <span className="col-span-full">{skill}</span>
                                    </li>
                                )),
                        )}
                    </ul>
                ))}
            </div>
        </section>
    );
}
