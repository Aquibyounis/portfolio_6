import CredentialGallery from "../components/CredentialGallery";
import Editorial from "../components/Editorial";
import { useRef, useState, useEffect } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowUp, ArrowDown, ArrowUpRight } from "lucide-react";
import Island from "../components/Island";
import MenuButton from "../components/MenuButton";
import { Plate } from "../components/Work";
export default function Collection({ page }) {
    const { title, entries, unit } = page;
    const [active, setActive] = useState(0);
    const rail = useRef(null);
    const gallery = unit === "credential";
    const project = unit === "project";
    const reduced = useReducedMotion();
    useEffect(() => {
        document.title = title + " | Aquib Younis";
        if (gallery) return;
        function jump() {
            const target = document.getElementById(location.hash.slice(1));
            target?.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
        }
        jump();
        function track() {
            const items = Array.from(document.querySelectorAll(".issue article"));
            setActive(
                scrollY + innerHeight >= document.documentElement.scrollHeight - 2
                    ? items.length - 1
                    : Math.max(
                          0,
                          items.findLastIndex(
                              (item) => item.getBoundingClientRect().top <= innerHeight * 0.45,
                          ),
                      ),
            );
        }
        if (!project) {
            track();
            window.addEventListener("scroll", track);
        }
        window.addEventListener("hashchange", jump);
        return () => {
            window.removeEventListener("hashchange", jump);
            window.removeEventListener("scroll", track);
        };
    }, [title, project, reduced, gallery]);
    function move(delta) {
        const next = (active + delta + entries.length) % entries.length;
        document.getElementById("entry-" + next).scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
        history.replaceState(null, "", "#entry-" + next);
    }
    function sync(e) {
        const el = e.currentTarget;
        const center = el.scrollTop + el.clientHeight / 2;
        const index = Array.from(el.children).findLastIndex((item) => item.offsetTop <= center);
        setActive(Math.max(0, index));
        if (!reduced) el.parentElement.style.setProperty("--flow", el.scrollTop / el.clientHeight);
    }
    return (
        <div className="collection" data-unit={unit}>
            <a className="brand" href="/" aria-label="Aquib Younis home">
                AY.
            </a>
            <MenuButton />
            <Island active={active} title={title} labels={entries.map(([name]) => name)} reduced={reduced} />
            {gallery ? (
                <CredentialGallery entries={entries} reduced={reduced} onActive={setActive} />
            ) : !project ? (
                <Editorial page={page} active={active} move={move} reduced={reduced} />
            ) : (
                <div className="viewer" style={{ "--step": active }}>
                    <header className="flex items-center justify-between gap-2">
                        <h1>{title}</h1>
                        <div className="flex items-center gap-2">
                            <span className="meta mr-2" aria-live="polite">
                                0{active + 1} / 0{entries.length}
                            </span>
                            <button aria-label={"Previous " + unit} onClick={() => move(-1)}>
                                <ArrowUp size={19} />
                            </button>
                            <button aria-label={"Next " + unit} onClick={() => move(1)}>
                                <ArrowDown size={19} />
                            </button>
                        </div>
                    </header>
                    <div
                        className="rail"
                        ref={rail}
                        onScroll={sync}
                        tabIndex={0}
                        role="region"
                        aria-label={title}
                    >
                        {entries.map(([name, stack, description, detail, url], i) => (
                            <article id={"entry-" + i} key={name}>
                                <div className="entry-copy">
                                    <p className="meta">
                                        {name === "Peanut 2.0" ? "In development" : "Case study"} / 0{i + 1}
                                    </p>
                                    <h2>{name}</h2>
                                    <p>{description}</p>
                                    <p className="mt-4 text-sm leading-relaxed text-[var(--detail)]">
                                        {detail}
                                    </p>
                                    {url && (
                                        <a
                                            className="mt-6 inline-flex gap-2 font-bold"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            href={url}
                                        >
                                            {url.includes("drive.google.com")
                                                ? "View on Google Drive"
                                                : "View repository"}
                                            <ArrowUpRight size={19} />
                                        </a>
                                    )}
                                    <div className="mt-8 flex flex-wrap gap-2">
                                        {stack.split(" / ").map((tag) => (
                                            <span
                                                className="rounded-full bg-[var(--chip)] px-3 py-1 text-xs"
                                                key={tag}
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div className={"cover cover-" + (i % 4)}>
                                    <span className="meta">
                                        {title} / 0{i + 1}
                                    </span>
                                    <Plate
                                        index={
                                            (i + (unit === "paper" ? 1 : unit === "hackathon" ? 2 : 0)) % 4
                                        }
                                    />
                                    <strong>{name}</strong>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
