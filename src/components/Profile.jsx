import FlowSteps from "./FlowSteps";
import { PanelsTopLeft, Rocket, Gift, Blocks, CreditCard, BrainCircuit } from "lucide-react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, Plus } from "lucide-react";
import { skills, experience, companyUrl } from "../data/portfolio";
import { rearrange } from "../hooks/usePortfolio";
const education = [
    ["B.Tech in Computer Science", "Vellore Institute of Technology, Amaravati", "8.8 / 10 CGPA"],
    ["Intermediate", "Sri Chaitanya Boys Junior College", "90.3%"],
    ["High school", "Sri Chaitanya High Schools", "10 CGPA"],
];
export function About({ reduced }) {
    const [showSkills, setShowSkills] = useState(false);
    const list = useRef(null);
    const { contextSafe } = useGSAP({ scope: list });
    const switchView = (next) =>
        contextSafe(() => {
            if (next === showSkills) return;
            rearrange(list.current, () => flushSync(() => setShowSkills(next)), reduced);
        })();
    return (
        <section tabIndex={-1} id="about" className="editorial-container panel">
            <div className="rule" />
            <div className="editorial-grid">
                <div className="col-span-full md:col-span-2 lg:col-span-4">
                    <p className="meta kicker">02 / About</p>
                </div>
                <div className="col-span-full md:col-span-6 lg:col-span-8">
                    <h2>
                        Curious about how machines <span className="text-graphite">understand us</span>
                        <span className="text-accent">.</span>
                    </h2>
                    <p className="lead mt-8 max-w-[54ch]">
                        I’m Pula Aquib Younis, a full-stack developer at{" "}
                        <a
                            href={companyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline underline-offset-4"
                        >
                            Cyberwarfare.live
                        </a>
                        . I work with language models, deep learning and the MERN stack. Outside of code, I
                        sketch and watch documentaries about space.
                    </p>
                    <div className="mt-12 flex gap-6">
                        {["Education", "Skills"].map((label, i) => (
                            <button
                                key={label}
                                aria-pressed={showSkills === !!i}
                                onClick={() => switchView(!!i)}
                                className="switcher"
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                    <dl ref={list}>
                        {(showSkills ? Object.entries(skills) : education).map(
                            ([label, value, score], index) => (
                                <div
                                    key={index}
                                    className="flex flex-wrap items-baseline justify-between gap-2 border-b border-divider py-4"
                                >
                                    <dt className="font-bold">{label}</dt>
                                    <dd className="text-sm text-neutral-600">
                                        {value} {score && <span className="meta ml-1">{score}</span>}
                                    </dd>
                                </div>
                            ),
                        )}
                    </dl>
                </div>
            </div>
        </section>
    );
}
export function Experience() {
    return (
        <section tabIndex={-1} id="experience" className="editorial-container panel">
            <div className="rule" />
            <p className="meta kicker">03 / Experience</p>
            <h2>
                Experience<span className="text-accent">.</span>
            </h2>
            <div className="events relative mt-12 ml-2 border-l border-divider">
                <div className="trace absolute inset-y-0 -left-px w-px bg-accent" />
                {experience.map(({ title, dates, type, highlights }, index) => (
                    <details className="event" key={title}>
                        <summary>
                            <span className="meta">0{index + 1}</span>
                            <strong>
                                {title}
                                <small className="mt-2 block text-base font-medium">
                                    Cyberwarfare.live / {type}
                                </small>
                            </strong>
                            <span className="role">{dates}</span>
                            <Plus size={22} />
                        </summary>
                        <div className="max-w-2xl pb-7 md:ml-[10%]">
                            <p className="meta mb-3 text-accent">{type}</p>
                            <ul className="list-disc space-y-2 pl-5 leading-relaxed marker:text-neutral-500">
                                {highlights.map((point) => (
                                    <li key={point}>{point}</li>
                                ))}
                            </ul>
                            <FlowSteps
                                steps={
                                    index === 0
                                        ? [
                                              [Rocket, "Deployment"],
                                              [PanelsTopLeft, "Sales UI"],
                                              [Gift, "Gift vouchers"],
                                          ]
                                        : [
                                              [Blocks, "Redesign"],
                                              [CreditCard, "Payments"],
                                              [BrainCircuit, "AI model"],
                                          ]
                                }
                            />
                            <a
                                className="outbound"
                                target="_blank"
                                rel="noopener noreferrer"
                                href={companyUrl}
                                aria-label="Visit company at https://cyberwarfare.live"
                            >
                                {companyUrl} <ArrowUpRight size={16} />
                            </a>
                        </div>
                    </details>
                ))}
            </div>
        </section>
    );
}
