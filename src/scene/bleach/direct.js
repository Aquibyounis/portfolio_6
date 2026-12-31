import { cueSound } from "./sound";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { chapters } from "../../data/portfolio";
import { update, useWorld } from "../store";
gsap.registerPlugin(SplitText, Flip, ScrollTrigger);
export function direct(root, state, still) {
    const sections = [...root.querySelectorAll("section")];
    const cut = root.querySelector(".cut");
    const lenis = still ? null : new Lenis({ autoRaf: false, lerp: 0.14, anchors: true });
    lenis?.on("scroll", ScrollTrigger.update);
    const master = gsap.timeline({ paused: true, defaults: { ease: "none" } });
    state.progress = 0;
    state.pointer = 0;
    const splits = [];
    if (!still) {
        master
            .to(state, { progress: 8, duration: 8 }, 0)
            .to(".orbit", { rotation: 320, transformOrigin: "50% 50%", duration: 8 }, 0)
            .to(".rail b", { scaleX: 1, duration: 8 }, 0);
        sections.forEach((el, i) => {
            master.addLabel(chapters[i], i);
            const split = SplitText.create(el.querySelector("h1,h2"), { type: "words", mask: "words" });
            splits.push(split);
            if (!i)
                gsap.from(split.words, { yPercent: 110, duration: 0.85, stagger: 0.09, ease: "power3.out" });
            else master.from(split.words, { yPercent: 110, duration: 0.3, stagger: 0.035 }, i - 0.67);
            if (i < 8)
                master.to(
                    split.words,
                    { xPercent: -8, opacity: 0.2, stagger: 0.025, duration: 0.22 },
                    i + 0.42,
                );
            master.to(
                ".eclipse",
                { scale: [1, 1.2, 0.9, 1.32, 0.81, 1.15, 1, 0.76, 1][i], duration: 0.45 },
                Math.max(0, i - 0.45),
            );
        });
        const history = sections[3].querySelector(".history");
        const before = Flip.getState(history.children);
        history.classList.add("assembled");
        master.add(Flip.from(before, { duration: 0.38, stagger: 0.035, ease: "power2.out" }), 2.55);
        [
            "none",
            "hue-rotate(22deg)",
            "hue-rotate(-26deg)",
            "saturate(0.38)",
            "saturate(1.45) hue-rotate(-17deg)",
            "sepia(.55)",
            "hue-rotate(-12deg)",
            "saturate(.5)",
            "grayscale(1)",
        ].forEach((filter, i) => {
            if (i) master.to(".frame", { filter, duration: 0.65 }, i - 0.65);
        });

        master
            .fromTo(
                ".skyline",
                { scale: 1.03 },
                { scale: 1.65, xPercent: 16, rotation: 4, duration: 1.34 },
                0,
            )
            .to(".skyline", { scale: 2.2, xPercent: -19, rotation: -6, opacity: 0, duration: 1.03 }, 1.34)
            .to(".wires", { xPercent: -160, duration: 1.75 }, 0)
            .fromTo(".moon", { scale: 0.18, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.65 }, 1.44)
            .to(".moon", { xPercent: 75, scale: 2, opacity: 0, duration: 0.57 }, 2.54)
            .fromTo(".eclipse", { opacity: 0 }, { opacity: 0.94, duration: 0.55 }, 2.55)
            .to(".eclipse", { xPercent: -56, rotation: 60, duration: 0.75 }, 3.18)
            .to(".eclipse", { xPercent: 0, opacity: 0.44, duration: 1 }, 4.1)
            .to(".eclipse", { opacity: 0.1, duration: 0.55 }, 5.19)
            .to(".moon", { xPercent: 0, opacity: 0.85, scale: 0.86, duration: 0.55 }, 6.43)
            .to(".moon", { scale: 0.36, opacity: 0.33, duration: 0.9 }, 7.1)
            .from("#scene-1 .copy", { xPercent: 30, rotationY: 38, duration: 0.55 }, 0.44)
            .from("#scene-2 .copy", { skewX: -25, xPercent: -48, duration: 0.42 }, 1.58)
            .from(".arsenal", { scale: 0.36, rotation: -14, yPercent: 58, duration: 0.48 }, 3.5)
            .to(".arsenal", { skewY: -5, duration: 0.14 }, 4.25)
            .fromTo(
                ".fracture",
                { opacity: 0, scale: 0.5 },
                { opacity: 0.75, scale: 1, duration: 0.055 },
                4.58,
            )
            .to(".fracture", { opacity: 0, scale: 1.6, duration: 0.28 }, 4.64)
            .from(".versus", { scale: 3, opacity: 0, duration: 0.3 }, 4.65)
            .from(
                ".project-entry",
                { yPercent: 55, rotationX: 45, opacity: 0, stagger: 0.035, duration: 0.38 },
                5.45,
            )
            .to(
                "#scene-7 .copy",
                { clipPath: "polygon(0 0,100% 0,100% 0,0 0)", opacity: 0, duration: 0.32 },
                7.35,
            );

        master
            .fromTo(
                ".apparition",
                { autoAlpha: 0, xPercent: -34, scale: 0.28, rotation: -28 },
                { autoAlpha: 1, xPercent: 0, rotation: 0, scale: 1, duration: 0.46 },
                3.5,
            )
            .fromTo(".lid", { scaleY: 0.01, transformOrigin: "center" }, { scaleY: 1, duration: 0.2 }, 3.77)
            .to(".apparition", { xPercent: 24, scale: 1.38, rotation: 18, duration: 0.45 }, 4.08)
            .to(".apparition", { xPercent: 12, scale: 0.85, rotation: -16, duration: 0.07 }, 4.56)
            .to(".apparition", { xPercent: 60, scale: 1.82, rotation: 15, duration: 0.16 }, 4.64)
            .to(".apparition", { autoAlpha: 0, xPercent: 95, scale: 0.22, duration: 0.15 }, 4.81)
            .to(".splinter", { scale: 2.6, transformOrigin: "center", duration: 0.23 }, 4.63);

        for (const impact of [4.63, 5.16, 7.63]) {
            master.fromTo(
                ".impact-wave",
                { scale: 0.05, autoAlpha: 0.8 },
                { scale: 1.85, autoAlpha: 0, duration: 0.23, ease: "power2.out", immediateRender: false },
                impact,
            );
        }
        master
            .to("#scene-4 .copy", { rotationY: -12, xPercent: 4, duration: 0.07 }, 4.56)
            .to("#scene-4 .copy", { rotationY: 0, xPercent: 0, duration: 0.18 }, 4.63)
            .to("#scene-2 h2", { letterSpacing: ".02em", duration: 0.23 }, 2.07);
        const pieces = [...cut.querySelectorAll(":scope > div")];
        master
            .set(cut, { visibility: "visible" }, 5.035)
            .fromTo(".cut i", { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.12 }, 5.04);
        pieces.forEach((piece, i) =>
            master.to(
                piece,
                { xPercent: i ? 30 : -30, yPercent: i ? 110 : -110, duration: 0.6, ease: "power2.in" },
                5.16,
            ),
        );
        master.to(".cut i", { opacity: 0, duration: 0.14 }, 5.16).set(cut, { visibility: "hidden" }, 5.75);
        master.to(sections[5], { opacity: 0, duration: 0.01 }, 5.035);
    }
    function sample() {
        const y = window.scrollY;
        let i = sections.findLastIndex((el) => el.offsetTop <= y + 1);
        i = Math.max(0, i);
        const p =
            i === 8
                ? 8
                : i +
                  gsap.utils.clamp(
                      0,
                      1,
                      (y - sections[i].offsetTop) / (sections[i + 1].offsetTop - sections[i].offsetTop),
                  );
        if (useWorld.getState().chapter !== Math.round(p)) update({ chapter: Math.round(p) });
        if (!still) {
            cueSound(state.progress, p);
            master.time(p);
        }
    }
    function sync() {
        const el = sections[5];
        const short = el.offsetHeight <= innerHeight + 2;
        cut.style.display = short ? "" : "none";
        el.classList.toggle("tall", !short);
        for (const piece of cut.querySelectorAll(":scope > div")) {
            const copy = el.firstElementChild.cloneNode(true);
            copy.querySelector(".versus").removeAttribute("style");
            copy.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
            copy.classList.add("battle-copy");
            copy.style.width = el.firstElementChild.offsetWidth + "px";
            copy.style.marginLeft = el.firstElementChild.getBoundingClientRect().left + "px";
            copy.querySelector("h2").textContent = el.querySelector("h2").textContent;
            piece.replaceChildren(copy);
        }
        sample();
    }
    const observer = new ResizeObserver(still ? sample : sync);
    sections.forEach((el) => observer.observe(el));
    const trigger = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        onUpdate: sample,
        onRefresh: sample,
    });
    sample();
    const tick = (time) => {
        lenis?.raf(time * 1000);
        if (!document.hidden) state.render?.(time);
    };
    function pointer(e) {
        state.pointer = e.clientX / innerWidth - 0.5;
        root.style.setProperty("--parallax", state.pointer * 18 + "px");
    }
    if (!still) {
        gsap.ticker.add(tick);
        window.addEventListener("pointermove", pointer);
    }
    return () => {
        observer.disconnect();
        root.style.removeProperty("--parallax");
        trigger.kill();
        gsap.ticker.remove(tick);
        lenis?.destroy();
        window.removeEventListener("pointermove", pointer);

        sections[3].querySelector(".history").classList.remove("assembled");
        splits.forEach((s) => s.revert());
    };
}
