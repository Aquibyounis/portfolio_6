import { lazy, Suspense } from "react";
const PaperReader = lazy(() => import("./PaperReader"));
import PortfolioMedia from "./PortfolioMedia";
import { useState, useEffect } from "react";
import { FileText, ScanSearch, ChartNoAxesCombined, Inbox, Workflow, MonitorCheck, Plus } from "lucide-react";
import { campusSteps, metrics, fieldNotes } from "../data/portfolio";
import FlowSteps from "./FlowSteps";
function EntryDetails({ name, paper }) {
    const [a, b, c, method, outcome] = fieldNotes[name];
    return (
        <div className="entry-detail">
            <FlowSteps
                steps={
                    paper
                        ? [
                              [FileText, a],
                              [ScanSearch, b],
                              [ChartNoAxesCombined, c],
                          ]
                        : [
                              [Inbox, a],
                              [Workflow, b],
                              [MonitorCheck, c],
                          ]
                }
            />
            <h3 className="meta">{paper ? "Study design" : "Venue"}</h3>
            <p>{method}</p>
            <h3 className="meta">{paper ? "Presentation" : "Recognition"}</h3>
            <p>{outcome}</p>
            {paper && (
                <>
                    <table className="my-6 w-full text-left text-sm">
                        <caption className="mb-3 text-left font-bold">Model comparison</caption>
                        <thead>
                            <tr>
                                <th>Metric</th>
                                <th>Llama 3.2</th>
                                <th>Mistral</th>
                            </tr>
                        </thead>
                        <tbody>
                            {metrics.map(([metric, a, b]) => (
                                <tr className="border-t border-divider" key={metric}>
                                    <th scope="row" className="py-3">
                                        {metric}
                                    </th>
                                    <td>{a}</td>
                                    <td>{b}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </>
            )}
        </div>
    );
}
import { ArrowDown, ArrowUp } from "lucide-react";
import { motion } from "motion/react";

function Illustration({ paper, index }) {
    return (
        <svg viewBox="0 0 420 220" aria-hidden="true" className="illustration">
            {paper
                ? Array.from({ length: 32 }, (_, i) => (
                      <path
                          key={i}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.25"
                          d={`M0 ${142 + i * 2} C115 ${130 - i * 4} 118 ${-90 + i * 9} 220 ${90 + i * 3} S320 ${180 - i * 6} 420 ${48 + i * 4}`}
                      />
                  ))
                : Array.from({ length: 18 }, (_, i) => (
                      <rect
                          key={i}
                          x={i * 24}
                          width="19"
                          height={36 + ((i * 37 + index * 29) % 160)}
                          y={92 - ((i * 37 + index * 29) % 160) / 2}
                          fill={i % 5 === index ? "#111" : "currentColor"}
                          transform={`skewY(${index % 2 ? 4 : -4}) translate(0 ${index % 2 ? -14 : 14})`}
                      />
                  ))}
        </svg>
    );
}
export default function Editorial({ page, active, move, reduced }) {
    const { unit, title, entries } = page;
    const [expanded, setExpanded] = useState({});
    function reveal(i) {
        setExpanded((old) => ({ ...old, [i]: true }));
    }
    useEffect(() => {
        function openHash() {
            const match = location.hash.match(/^#entry-(\d+)$/);
            if (match) reveal(Number(match[1]));
        }
        openHash();
        window.addEventListener("hashchange", openHash);
        return () => window.removeEventListener("hashchange", openHash);
    }, []);
    const paper = unit === "paper";
    return (
        <div className="editorial-container issue">
            <header className="flex flex-wrap items-end justify-between gap-5 border-b border-ink pb-6">
                <div>
                    <p className="meta mb-4 flex items-center gap-3">
                        <span className="blue-square" />
                        {paper ? "Journal / Applied AI" : "Field notes / Events"}
                    </p>
                    <h1>
                        {title}
                        <span className="text-accent">.</span>
                    </h1>
                </div>
                {entries.length > 1 && (
                    <div className="controls flex items-center gap-2">
                        <span className="meta mr-3" aria-live="polite">
                            0{active + 1} / 0{entries.length}
                        </span>
                        <button aria-label={"Previous " + unit} onClick={() => move(-1)}>
                            <ArrowUp size={18} />
                        </button>
                        <button aria-label={"Next " + unit} onClick={() => move(1)}>
                            <ArrowDown size={18} />
                        </button>
                    </div>
                )}
            </header>
            <div className={paper ? "journal editorial-grid" : "timeline"}>
                {paper && (
                    <aside className="col-span-full md:col-span-3 lg:col-span-4">
                        <p className="meta mb-4">Paper index</p>
                        {entries.map(([name], i) => (
                            <a
                                key={name}
                                className="flex gap-4 border-t border-divider py-3 font-semibold"
                                aria-current={active === i ? "location" : undefined}
                                onClick={() => reveal(i)}
                                href={"#entry-" + i}
                            >
                                <span className="meta self-center">0{i + 1}</span>
                                {name}
                            </a>
                        ))}
                        <Illustration paper />
                    </aside>
                )}
                <div className="col-span-full md:col-span-5 lg:col-span-8">
                    {entries.map(([name, stack, description, detail], i) => (
                        <motion.article
                            key={name}
                            id={"entry-" + i}
                            initial={false}
                            whileInView={reduced ? undefined : "visible"}
                            viewport={{ amount: 0.15 }}
                            className={paper ? "" : "editorial-grid"}
                        >
                            {!paper && (
                                <div className="col-span-full md:col-span-2 lg:col-span-3">
                                    <span className="year">{stack.split(" / ")[1]}</span>
                                </div>
                            )}
                            <motion.div
                                className="col-span-full md:col-span-4 lg:col-span-5"
                                variants={{
                                    visible: {
                                        y: [24, 0],
                                        opacity: [0.35, 1],
                                        transition: { duration: 0.55 },
                                    },
                                }}
                            >
                                <p className="meta text-accent">
                                    0{i + 1} / {paper ? stack : stack.split(" / ")[0]}
                                </p>
                                <h2>
                                    <button
                                        className="entry-toggle"
                                        aria-expanded={!!expanded[i]}
                                        aria-controls={"notes-" + i}
                                        onClick={() => setExpanded((old) => ({ ...old, [i]: !old[i] }))}
                                    >
                                        {name}
                                        <Plus size={24} />
                                    </button>
                                </h2>
                                <p className="question">{description}</p>
                                <p className="meta mt-7 mb-3">{paper ? "Abstract" : "Participation"}</p>
                                <p className="max-w-[60ch] leading-relaxed text-neutral-700">{detail}</p>
                                {paper && (
                                    <>
                                        <Suspense fallback={<p>Loading paper...</p>}>
                                            <PaperReader />
                                        </Suspense>
                                        <table className="study-steps">
                                            <caption>How we designed the chatbot</caption>
                                            <tbody>
                                                {campusSteps.map(([title, text], index) => (
                                                    <tr key={title}>
                                                        <th scope="row">
                                                            <span className="meta block text-accent">
                                                                0{index + 1}
                                                            </span>
                                                            {title}
                                                        </th>
                                                        <td>{text}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                        <PortfolioMedia
                                            folder="research"
                                            slug="amity_university_llama_mistral_papaer_presentation"
                                            label="Presentation certificate"
                                        />
                                    </>
                                )}
                                <div id={"notes-" + i} hidden={!expanded[i]}>
                                    {expanded[i] && <EntryDetails name={name} paper={paper} />}
                                </div>
                            </motion.div>
                            {!paper && (
                                <div className="col-span-full self-center md:col-span-2 lg:col-span-4">
                                    <PortfolioMedia
                                        folder="hackathons"
                                        slug="supervity_hackathon"
                                        label="Supervity AI Hackathon participation certificate"
                                    />
                                </div>
                            )}
                        </motion.article>
                    ))}
                </div>
            </div>
        </div>
    );
}
