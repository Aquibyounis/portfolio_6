import { Orbit } from "./SectionGraphics";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";

const steps = [
    [
        "Retrieval",
        "Peanut answers questions about me. For Peanut 2.0, I’m experimenting with retrieval so agents can look up relevant information before responding.",
    ],
    [
        "Memory",
        "I’m developing Peanut 2.0 with LangGraph and memory. The question I’m exploring is how an assistant can keep useful context across a conversation.",
    ],
    [
        "Tools",
        "I’m building custom MCP tools for Peanut 2.0. I want multiple agents to coordinate which tool to use and what to pass back to the conversation.",
    ],
];
function Graph({ active, reduced }) {
    const layers = [5, 9, 6, 3];
    const point = (i, j) => [60 + 160 * i, 200 + (j - (layers[i] - 1) / 2) * 36];
    return (
        <svg
            viewBox="0 0 600 400"
            className="graph w-full"
            role="img"
            aria-label="Conceptual data flow diagram highlighting the selected stage"
            onPointerMove={(e) => {
                if (!reduced) {
                    const r = e.currentTarget.getBoundingClientRect();
                    e.currentTarget.style.setProperty(
                        "--offset",
                        ((e.clientY - r.top) / r.height - 0.5) * 26 + "px",
                    );
                }
            }}
        >
            {layers.slice(1).map((n, i) => (
                <g key={i} stroke={i === active ? "#315be8" : "#bbb"} opacity={i === active ? 0.72 : 0.54}>
                    {Array.from({ length: layers[i] * n }, (_, k) => {
                        const [x, y] = point(i, Math.floor(k / n)),
                            [a, b] = point(i + 1, k % n);
                        return (
                            <path
                                key={k}
                                className="flow"
                                pathLength={1}
                                strokeDasharray="1"
                                d={
                                    "M" +
                                    x +
                                    " " +
                                    y +
                                    "C" +
                                    (x + 85) +
                                    " " +
                                    y +
                                    " " +
                                    (a - 85) +
                                    " " +
                                    b +
                                    " " +
                                    a +
                                    " " +
                                    b
                                }
                                fill="none"
                            />
                        );
                    })}
                </g>
            ))}
            {layers.map((n, i) => (
                <g key={i}>
                    {Array.from({ length: n }, (_, j) => (
                        <circle
                            key={j}
                            cx={point(i, j)[0]}
                            cy={point(i, j)[1]}
                            r={i === active + 1 ? 7 : 4}
                            fill={i === active + 1 ? "#315be8" : "#111"}
                        />
                    ))}
                </g>
            ))}
        </svg>
    );
}
export default function Lab({ reduced }) {
    const [active, setActive] = useState(0);
    return (
        <section tabIndex={-1} id="lab" className="editorial-container panel">
            <div className="rule" />
            <p className="meta kicker">06 / AI &amp; engineering lab</p>
            <h2>
                Peanut &amp; <span className="text-graphite">Peanut 2.0</span>
                <span className="text-accent">.</span>
            </h2>
            <div className="editorial-grid mt-10 items-center">
                <div className="col-span-full md:col-span-4 lg:col-span-5">
                    <p className="meta mb-6 text-accent">Peanut 2.0 / In development</p>
                    <div className="flex flex-wrap gap-1">
                        {steps.map(([name], i) => (
                            <button
                                key={name}
                                className="switcher"
                                aria-pressed={active === i}
                                onClick={() => setActive(i)}
                            >
                                {name}
                            </button>
                        ))}
                    </div>
                    <p aria-live="polite" className="lead mt-6 min-h-32">
                        {steps[active][1]}
                    </p>
                    <button
                        className="outbound"
                        aria-haspopup="dialog"
                        onClick={() => window.dispatchEvent(new Event("open-peanut"))}
                    >
                        Meet Peanut <ArrowUpRight size={16} />
                    </button>
                </div>
                <figure className="col-span-full md:col-span-4 lg:col-span-6 lg:col-start-7">
                    <Graph active={active} reduced={reduced} />
                </figure>
            </div>
            <div className="mt-16 flex items-center justify-between gap-5">
                <p className="max-w-3xl text-xl tracking-tight md:text-3xl">
                    My longer-term ambition is AY, an AI assistant for space exploration. Commander NOVA is an
                    early experiment in that direction.
                </p>
                <Orbit />
            </div>
        </section>
    );
}
