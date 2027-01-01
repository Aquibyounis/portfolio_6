import { useRef } from "react";
import { ArrowDown, ArrowUp, ArrowUpRight, ArrowDownRight } from "lucide-react";
import MenuButton from "../components/MenuButton";
import Skills from "../components/Skills";
import Island from "../components/Island";
import Instrument from "../components/Instrument";
import { About, Experience } from "../components/Profile";
import Work from "../components/Work";
import Lab from "../components/Lab";
import { social } from "../data/portfolio";
import usePortfolio from "../hooks/usePortfolio";
import "../styles/portfolio.css";
function Mark() {
    return (
        <svg width="44" height="31" viewBox="0 0 44 31" aria-hidden="true" fill="currentColor">
            <path d="M0 30 15 1h8L8 30zm12 0L27 1h8L20 30zm12 0L39 1h5L29 30z" />
        </svg>
    );
}
export default function Portfolio() {
    const root = useRef(null),
        clock = useRef({ x: 0, y: 0, drag: 0, phase: 0, paused: false });
    const { active, reduced } = usePortfolio(root, clock);
    return (
        <div className="portfolio" ref={root}>
            <MenuButton />
            <Island active={active} reduced={reduced} />
            <section id="home" tabIndex={-1} className="editorial-container home">
                <header className="flex items-center justify-between">
                    <a
                        className="inline-flex items-center gap-3 font-extrabold tracking-tighter"
                        href="#home"
                        aria-label="Aquib Younis home"
                    >
                        <Mark />
                    </a>
                    <a
                        className="contact-link mr-16 hidden items-center gap-2 text-sm font-semibold md:flex"
                        href="#contact"
                    >
                        Get in touch <ArrowUpRight size={17} />
                    </a>
                </header>
                <div className="editorial-grid hero">
                    <div className="hero-copy">
                        <p className="intro-meta meta flex items-center gap-3">
                            <span className="blue-square" />
                            Software &amp; AI engineering
                        </p>
                        <h1>
                            Aquib
                            <br />
                            <span className="text-graphite">Younis</span>
                            <span className="text-accent">.</span>
                        </h1>
                        <p className="intro-meta lead">
                            I build AI assistants and full-stack applications and bring them together to make
                            software easier to use.
                        </p>
                        <a className="intro-meta primary" href="#work">
                            Selected work <ArrowDownRight size={18} />
                        </a>
                    </div>
                    <Instrument clock={clock} reduced={reduced} />
                </div>
                <div className="index-line flex items-center justify-between border-t border-divider py-5">
                    <a href="#about" className="meta flex items-center gap-3">
                        <ArrowDown size={16} />
                        Scroll to explore
                    </a>
                    <span className="meta flex items-center gap-4">
                        <span className="barcode" />
                        Portfolio / 2026
                    </span>
                </div>
            </section>
            <About reduced={reduced} />
            <Experience />
            <Skills reduced={reduced} />
            <Work reduced={reduced} />
            <Lab reduced={reduced} />
            <section tabIndex={-1} id="contact" className="editorial-container panel">
                <div className="rule" />
                <p className="meta kicker">07 / Contact</p>
                <div className="flex items-start justify-between gap-6">
                    <h2>
                        Build what
                        <br />
                        <span className="text-graphite">comes next</span>
                        <span className="text-accent">.</span>
                    </h2>
                    <div className="closing-mark text-accent">
                        <Mark />
                    </div>
                </div>
                <div className="mt-8 max-w-xl">
                    <h3>Open to freelancing</h3>
                    <p className="lead mt-4">
                        Need a full-stack web app, an AI assistant or an API integration? Send me your goal,
                        timeline and budget. I will reply with a proposed scope and next steps.
                    </p>
                </div>
                <a
                    className="email inline-flex items-center gap-3"
                    href="mailto:aquibyounis2@gmail.com?subject=Freelance%20inquiry"
                >
                    aquibyounis2@gmail.com <ArrowUpRight />
                </a>
                <div aria-hidden="true" className="footer-dock" />
                <footer className="flex flex-wrap items-center justify-between gap-8 border-t border-divider pt-8">
                    <div className="flex flex-wrap gap-x-6 gap-y-4">
                        {Object.entries(social).map(([name, url]) => (
                            <a
                                target="_blank"
                                rel="noopener noreferrer"
                                href={url}
                                key={name}
                                className="flex items-center gap-1 text-sm font-semibold"
                            >
                                {name}
                                <ArrowUpRight size={14} />
                            </a>
                        ))}
                    </div>
                    <a className="meta flex items-center gap-3" href="#home">
                        Back to top <ArrowUp size={16} />
                    </a>
                    <FooterSignature />
                </footer>
            </section>
        </div>
    );
}

function FooterSignature() {
    function illuminate(event) {
        const bounds = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty("--glow-x", event.clientX - bounds.left + "px");
        event.currentTarget.style.setProperty("--glow-y", event.clientY - bounds.top + "px");
    }
    return (
        <div className="signature-row">
            <div
                className="signature"
                role="img"
                aria-label="Aquib Younis"
                onPointerMove={illuminate}
                onPointerEnter={illuminate}
            >
                {["outline-base", "outline-light"].map((layer) => (
                    <svg key={layer} className={layer} viewBox="0 0 940 60" aria-hidden="true">
                        <text x="4" y="110" textLength="932" lengthAdjust="spacingAndGlyphs">
                            AQUIB YOUNIS
                        </text>
                    </svg>
                ))}
            </div>
        </div>
    );
}
