import { trackLetters } from "../animations/trackLetters";
import { trackSculpture } from "../animations/trackSculpture";
import { useEffect, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { motionTokens } from "../animations/tokens";
gsap.registerPlugin(ScrollTrigger, SplitText, Flip, useGSAP);
const query = "(prefers-reduced-motion: reduce)";
export default function usePortfolio(root, clock) {
    const [active, setActive] = useState(0);
    const [reduced, setReduced] = useState(() => matchMedia(query).matches);
    useEffect(() => {
        const mq = matchMedia(query);
        const change = () => setReduced(mq.matches);
        mq.addEventListener("change", change);
        return () => mq.removeEventListener("change", change);
    }, []);
    useGSAP(
        () => {
            const el = root.current,
                state = clock.current,
                sections = [...el.querySelectorAll("section[id]")];
            const lenis = reduced ? null : new Lenis({ autoRaf: false, lerp: 0.135 });
            lenis?.on("scroll", ScrollTrigger.update);
            Object.assign(state, { reduced, phase: 0 });
            let current = -1;
            function sync() {
                const i =
                    window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
                        ? sections.length - 1
                        : Math.max(
                              0,
                              sections.findLastIndex(
                                  (s) => s.getBoundingClientRect().top <= innerHeight * 0.38,
                              ),
                          );
                if (i !== current) {
                    current = i;
                    setActive(i);
                }
            }
            const trigger = ScrollTrigger.create({
                trigger: el,
                start: "top top",
                end: "bottom bottom",
                onUpdate: sync,
                onRefresh: sync,
            });
            gsap.to(".readout", {
                scaleX: 1,
                ease: "none",
                scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true },
            });
            sync();
            const split = [];
            let resetTrack, resetLetters;
            if (!reduced) {
                const title = SplitText.create(el.querySelector("h1"), { type: "lines", mask: "lines" });
                split.push(title);
                gsap.timeline()
                    .addLabel("identity")
                    .from(title.lines, { ...motionTokens.typography, yPercent: 105, stagger: 0.1 }, 0.22)
                    .from(".intro-meta", { y: 10, opacity: 0, duration: 0.65, stagger: 0.09 }, 0.15)
                    .from(".object", { scale: 0.8, opacity: 0, ...motionTokens.image }, 0.46)
                    .from(".index-line", { scaleX: 0, transformOrigin: "left", duration: 0.85 }, 0.23);

                resetTrack = trackSculpture(el, sections, state);
                gsap.timeline({
                    scrollTrigger: { trigger: sections[0], start: "top top", end: "bottom top", scrub: true },
                })
                    .to(".hero-copy", { yPercent: -18, ease: "none", duration: 1 }, 0)
                    .to(".guides", { opacity: 0, duration: 0.27 }, 0.1);
                const headings = {};
                let previous = title.lines
                    .map((line) => line.textContent)
                    .join("")
                    .toLowerCase();
                for (const section of sections.slice(1)) {
                    const heading = section.querySelector("h2");
                    const words = SplitText.create(heading, { type: "words,chars" });
                    split.push(words);
                    headings[section.id] = words;
                    if (["skills", "work", "lab"].includes(section.id)) {
                        previous = heading.textContent.toLowerCase();
                        gsap.from(section.querySelector(".rule"), {
                            scaleX: 0,
                            transformOrigin: "left",
                            scrollTrigger: {
                                trigger: section,
                                start: "top 94%",
                                end: "top 28%",
                                scrub: true,
                            },
                        });
                        continue;
                    }
                    const source = previous.split("");
                    const offsets = words.chars.map((char, i) => {
                        const match = source.indexOf(char.textContent.toLowerCase());
                        if (match < 0) return null;
                        source[match] = null;
                        return (match / source.length - i / words.chars.length) * 90;
                    });
                    previous = heading.textContent.toLowerCase();
                    const tl = gsap.timeline({
                        scrollTrigger: { trigger: section, start: "top 94%", end: "top 28%", scrub: true },
                    });
                    tl.addLabel(section.id)
                        .from(
                            words.chars,
                            {
                                opacity: 0,
                                xPercent: (i) => offsets[i] ?? 0,
                                yPercent: (i) => (offsets[i] === null ? 45 : -85),
                                rotate: (i) => (offsets[i] ?? 0) * 0.24,
                                stagger: { amount: 0.24, from: "center" },
                                duration: 0.85,
                                ease: "power2.out",
                            },
                            0,
                        )
                        .from(
                            section.querySelector(".rule"),
                            { scaleX: 0, transformOrigin: "left", duration: 0.6 },
                            0,
                        );
                }
                resetLetters = trackLetters(el, headings);
                gsap.from(".trace", {
                    scaleY: 0,
                    transformOrigin: "top",
                    ease: "none",
                    scrollTrigger: { trigger: ".events", start: "top 75%", end: "bottom 55%", scrub: true },
                });
                gsap.fromTo(
                    ".flow",
                    { strokeDashoffset: 1 },
                    {
                        strokeDashoffset: 0,
                        ease: "none",
                        scrollTrigger: {
                            trigger: "#lab",
                            start: "top bottom",
                            end: "center center",
                            scrub: true,
                        },
                    },
                );
                gsap.from(".closing-mark", {
                    rotate: -120,
                    scale: 0.2,
                    scrollTrigger: {
                        trigger: "#contact",
                        start: "top 85%",
                        end: "center center",
                        scrub: true,
                    },
                });
            }
            function navigate(e) {
                const link = e.target.closest('a[href^="#"]');
                if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !lenis) return;
                const target = el.querySelector(link.hash);
                if (!target) return;
                e.preventDefault();
                history.pushState(null, "", link.hash);
                target.focus({ preventScroll: true });
                lenis.scrollTo(target, { duration: 1.05 });
            }
            el.addEventListener("click", navigate);
            let visible = true;
            const observer = new IntersectionObserver(([entry]) => {
                visible = entry.isIntersecting;
            });
            observer.observe(el.querySelector(".instrument"));
            function tick(t) {
                lenis?.raf(t * 1000);
                if (visible && !document.hidden) state.draw?.(t);
            }
            gsap.ticker.add(tick);
            const resize = new ResizeObserver(() => {
                lenis?.resize();
                ScrollTrigger.refresh();
            });
            resize.observe(el);
            return () => {
                resetLetters?.();
                resetTrack?.();
                observer.disconnect();
                resize.disconnect();
                el.removeEventListener("click", navigate);
                gsap.ticker.remove(tick);
                lenis?.destroy();
                trigger.kill();
                split.forEach((x) => x.revert());
            };
        },
        { scope: root, dependencies: [reduced], revertOnUpdate: true },
    );
    return { active, reduced };
}
export function rearrange(container, mutate, reduced) {
    if (reduced) return mutate();
    const before = Flip.getState(container.children);
    mutate();
    return Flip.from(before, { duration: 0.45, ease: "power3.out", absolute: false });
}
