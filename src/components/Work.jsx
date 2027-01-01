import ProjectDots from "./ProjectDots";
import { useState, useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight, ArrowLeft } from "lucide-react";
import { projects, notes } from "../data/portfolio";
export function Plate({ index }) {
    return (
        <svg viewBox="0 0 660 460" className="size-full" aria-hidden="true">
            {index === 0 && (
                <g transform="translate(330 230)" stroke="white">
                    {Array.from({ length: 14 }, (_, i) => (
                        <g key={i} transform={"translate(0 " + (97 - i * 15) + ") scale(1 .46) rotate(45)"}>
                            <rect
                                x="-133"
                                y="-133"
                                width="266"
                                height="266"
                                fill={i === 6 ? "#fff" : "#315be8"}
                            />
                            {i === 13 &&
                                Array.from({ length: 13 }, (_, j) => (
                                    <path
                                        key={j}
                                        d={"M-133 " + (j * 20 - 120) + "h266M" + (j * 20 - 120) + " -133v266"}
                                        opacity=".55"
                                    />
                                ))}
                        </g>
                    ))}
                </g>
            )}
            {index === 1 && (
                <g transform="translate(330 230) rotate(-22)" fill="none" stroke="#0a0a0a">
                    {Array.from({ length: 33 }, (_, i) => (
                        <ellipse
                            key={i}
                            rx={40 + i * 8}
                            ry={14 + i * 4.5}
                            cx={Math.sin(i * 0.17) * 50}
                            cy={-66 + i * 4}
                        />
                    ))}
                    <path stroke="#315be8" strokeWidth="5" d="M-260 128H-64V0H130V-150" />
                    <circle r="14" cx="130" cy="-150" fill="#315be8" />
                </g>
            )}
            {index === 2 && (
                <g transform="translate(330 230) rotate(-26)" stroke="white" fill="none">
                    <circle r="150" fill="#111827" />
                    {Array.from({ length: 44 }, (_, i) => (
                        <ellipse key={i} rx="150" ry={i * 3.4} opacity=".64" />
                    ))}
                    <ellipse rx="285" ry="70" strokeWidth="2" />
                    <circle cx="285" r="11" fill="#315be8" />
                </g>
            )}
            {index === 3 && (
                <g transform="translate(330 230)">
                    {Array.from({ length: 17 }, (_, i) => (
                        <g key={i} transform={"rotate(" + (i - 8) * 6 + ") translate(0 -45)"}>
                            <rect x="-100" y="-123" width="200" height="246" fill="#fff" stroke="#111" />
                            {Array.from({ length: 12 }, (_, j) => (
                                <path
                                    key={j}
                                    d={"M-73 " + (j * 14 - 75) + "h" + (j % 4 === 3 ? 80 : 146)}
                                    stroke={j === 5 ? "#315be8" : "#111"}
                                    strokeWidth={j === 5 ? 9 : 2}
                                />
                            ))}
                        </g>
                    ))}
                </g>
            )}
        </svg>
    );
}
export default function Work({ reduced }) {
    const [index, setIndex] = useState(0);
    const [canDraw] = useState(() => !!document.createElement("canvas").getContext("2d"));
    const scope = useRef(null);
    const featured = projects.slice(0, 3);
    const [name, stack, description, url] = featured[index];
    function change(delta) {
        setIndex((i) => (i + featured.length + delta) % featured.length);
    }
    useGSAP(
        () => {
            if (reduced) return;
            gsap.from(".case-info>*", {
                y: 16,
                opacity: 0,
                stagger: 0.04,
                duration: 0.42,
                clearProps: "transform,opacity",
            });
        },
        { scope, dependencies: [index, reduced], revertOnUpdate: true },
    );
    return (
        <section tabIndex={-1} id="work" ref={scope} className="editorial-container panel">
            <div className="rule" />
            <p className="meta kicker">05 / Projects</p>
            <div className="flex flex-wrap items-end justify-between gap-5">
                <h2>
                    Selected <span className="text-graphite">work</span>
                    <span className="text-accent">.</span>
                </h2>
                <div className="controls flex items-center gap-2">
                    <span className="meta mr-4">
                        0{index + 1} / 0{featured.length}
                    </span>
                    <button aria-label="Previous project" onClick={() => change(-1)}>
                        <ArrowLeft />
                    </button>
                    <button aria-label="Next project" onClick={() => change(1)}>
                        <ArrowRight />
                    </button>
                </div>
            </div>
            <div className="editorial-grid work-grid mt-10 items-center">
                <div className="window col-span-full md:col-span-5 lg:col-span-7">
                    <motion.div
                        className="artwork"
                        onPanEnd={(_, info) => {
                            if (Math.abs(info.offset.x) > 60) change(info.offset.x < 0 ? 1 : -1);
                        }}
                    >
                        {canDraw ? <ProjectDots index={index} reduced={reduced} /> : <Plate index={index} />}
                    </motion.div>
                </div>
                <div
                    className="case-info col-span-full md:col-span-3 lg:col-span-5 lg:pl-10"
                    aria-live="polite"
                >
                    <p className="meta">{stack}</p>
                    <h3 className="my-5" aria-label={name}>
                        <span key={name} aria-hidden="true">
                            {name.split(" ").map((word, i) => (
                                <span key={i}>
                                    {i > 0 ? " " : null}
                                    <span className="inline-block">
                                        {[...word].map((letter, j) => (
                                            <span key={j} data-letter="" className="inline-block">
                                                <span>{letter}</span>
                                            </span>
                                        ))}
                                    </span>
                                </span>
                            ))}
                        </span>
                    </h3>
                    <p className="lead">{description}</p>
                    <details key={name} className="mt-6 border-y border-divider py-4">
                        <summary className="cursor-pointer font-semibold">Case notes</summary>
                        <p className="pt-3 text-base">{notes[index]}</p>
                    </details>
                    <a className="outbound" target="_blank" rel="noopener noreferrer" href={url}>
                        View repository
                        <ArrowUpRight size={18} />
                    </a>
                </div>
            </div>
            <div className="mt-6">
                <a className="outbound" href="/projects">
                    All projects <ArrowUpRight size={18} />
                </a>
            </div>
        </section>
    );
}
