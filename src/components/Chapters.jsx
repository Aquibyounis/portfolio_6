import { motion, useMotionValue, useSpring } from "motion/react";
import { archive, chapters, projects, skills, social } from "../data/portfolio";
import { useWorld } from "../scene/store";
function Arsenal() {
    const reduced = useWorld((s) => s.reduced);
    return (
        <div className="arsenal">
            {Object.entries(skills).map(([name, list]) => (
                <motion.details key={name} whileHover={reduced ? {} : { x: 6 }}>
                    <summary>{name}</summary>
                    <p>{list}</p>
                </motion.details>
            ))}
        </div>
    );
}
function InteractiveProjectCard({ project: [title, stack, body, url] }) {
    const reduced = useWorld((s) => s.reduced);
    const x = useMotionValue(0.5),
        y = useMotionValue(0.5);
    const pitch = useSpring(0, { stiffness: 220, damping: 25 }),
        yaw = useSpring(0, { stiffness: 220, damping: 25 });
    function reset() {
        x.set(0.5);
        y.set(0.5);
        pitch.set(0);
        yaw.set(0);
    }
    function track(event) {
        if (reduced || event.pointerType !== "mouse") return;
        const rect = event.currentTarget.parentElement.getBoundingClientRect();
        const u = (event.clientX - rect.left) / rect.width,
            v = (event.clientY - rect.top) / rect.height;
        x.set(u);
        y.set(v);
        pitch.set((0.5 - v) * 11);
        yaw.set((u - 0.5) * 14);
    }
    return (
        <motion.a
            style={reduced ? {} : { rotateX: pitch, rotateY: yaw, "--spot-x": x, "--spot-y": y }}
            onPointerMove={track}
            onPointerLeave={reset}
            onBlur={reset}
            className="project"
            href={url}
            drag={reduced ? false : "x"}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.16}
            whileHover={reduced ? {} : { y: -5 }}
            whileTap={reduced ? {} : { scale: 0.98 }}
        >
            <strong>{title} ↗</strong>
            <small>{stack}</small>
            <p>{body}</p>
        </motion.a>
    );
}
function CinematicSection({ i, title, children }) {
    const Heading = i ? "h2" : "h1";
    return (
        <section
            id={"scene-" + i}
            tabIndex={-1}
            aria-labelledby={"title-" + i}
            className="editorial-container editorial-grid"
        >
            <div className="copy col-span-full lg:col-span-7">
                <div className="eyebrow technical">
                    <i /> 0{i + 1} / {chapters[i]}
                </div>
                <Heading id={"title-" + i}>
                    {title}
                    <em>.</em>
                </Heading>
                {children}
            </div>
        </section>
    );
}
export default function Chapters() {
    return (
        <>
            <CinematicSection i={0} title={<>Aquib Younis</>}>
                <p>
                    Aspiring AI engineer building personal assistants and full-stack applications with
                    language models and the MERN stack.
                </p>
                <a className="cta" href="#scene-6">
                    Explore my work <span>↘</span>
                </a>
            </CinematicSection>
            <CinematicSection i={1} title="About me">
                <p>
                    I’m Pula Aquib Younis. I work with deep learning and natural language processing. Away
                    from code, I sketch and watch space documentaries.
                </p>
                <dl>
                    {[
                        [
                            "B.Tech in Computer Science",
                            "Vellore Institute of Technology, Amaravati · 8.64 / 10",
                        ],
                        ["Intermediate", "Sri Chaitanya Boys Junior College · 90.3%"],
                        ["High school", "Sri Chaitanya High Schools · 10 CGPA"],
                    ].map(([a, b]) => (
                        <div key={a}>
                            <dt>{a}</dt>
                            <dd>{b}</dd>
                        </div>
                    ))}
                </dl>
            </CinematicSection>
            <CinematicSection i={2} title="Software engineering">
                <p>
                    I build retrieval pipelines that connect language models to real data. For my QA agent,
                    that means turning documentation and HTML into test cases and Selenium scripts.
                </p>
                <a className="cta" href="#scene-6">
                    See the work &darr;
                </a>
            </CinematicSection>
            <CinematicSection i={3} title="Experience">
                <div className="history">
                    {[
                        [
                            "AI Hackathon 2026",
                            "Solo participation · Supervity AI collaboration",
                            "hackathons",
                        ],
                        [
                            "University chatbot research",
                            "I compared Llama 3.2 and Mistral under the same retrieval conditions.",
                            "research",
                        ],
                        [
                            "AI testing infrastructure",
                            "I deployed a web testing agent on AWS EC2 with FastAPI and Streamlit.",
                            "projects",
                        ],
                    ].map(([a, b, c]) => (
                        <a key={a} href={archive + c}>
                            {a} ↗<p>{b}</p>
                        </a>
                    ))}
                </div>
            </CinematicSection>
            <CinematicSection i={4} title="Technical arsenal">
                <Arsenal />
            </CinematicSection>
            <CinematicSection i={5} title="The Battle">
                <div className="versus">
                    Llama 3.2 <span>vs</span> Mistral
                </div>
                <p>
                    For a university chatbot, I tested two models with the same context window, vector
                    database and prompt. Llama responded faster. Mistral scored higher on relevance.
                </p>
                <a className="cta" href={archive + "research"}>
                    Read the study &#8599;
                </a>
            </CinematicSection>
            <CinematicSection i={6} title="Selected work">
                <div className="showcase grid gap-3 sm:grid-cols-2">
                    {projects.map((p) => (
                        <div key={p[0]} className="project-entry">
                            <InteractiveProjectCard project={p} />
                        </div>
                    ))}
                </div>
                <a className="cta" href={archive + "projects"}>
                    All projects ↗
                </a>
            </CinematicSection>
            <CinematicSection i={7} title="Beyond Earth">
                <p>My long-term goal is AY, an AI designed to travel through space and explore the stars.</p>
                <div className="history">
                    <a href={archive + "assistant"}>
                        Peanut ↗
                        <p>
                            My personal AI assistant answers questions about me. I’m developing Peanut 2.0
                            with multiple agents, memory and custom MCP tools.
                        </p>
                    </a>
                    <a href={projects[2][3]}>
                        Commander NOVA ↗
                        <p>My first step toward a spacefaring assistant is a virtual astronaut.</p>
                    </a>
                </div>
            </CinematicSection>
            <CinematicSection i={8} title="Get in touch">
                <a className="cta" href="mailto:aquibyounis2@gmail.com">
                    aquibyounis2@gmail.com ↗
                </a>
                <div className="social flex flex-wrap gap-5">
                    {Object.entries(social).map(([name, url]) => (
                        <a key={name} href={url}>
                            {name} ↗
                        </a>
                    ))}
                </div>
                <a className="technical" href="#scene-0">
                    Back to top ↑
                </a>
            </CinematicSection>
        </>
    );
}
