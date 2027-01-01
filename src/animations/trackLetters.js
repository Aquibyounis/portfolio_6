import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
const unit = gsap.utils.clamp(0, 1);
const smooth = (t) => t * t * (3 - 2 * t);
function center(el) {
    const rect = el.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}
// The outside span reserves the letter's place while its inner glyph moves.
export function trackLetters(root, headings) {
    const project = root.querySelector("#work h3");
    const routes = [
        [headings.experience, headings.skills, "i"],
        [headings.skills, headings.work, "s"],
        [project, headings.lab, null],
    ];
    const resets = [];
    for (const [origin, destination, letters] of routes) {
        const source = origin === project ? project : origin.chars[0].closest("h2");
        const target = destination.chars[0].closest("h2");
        const chars = destination.chars;
        let moving = [];
        function bind() {
            for (const { glyph } of moving) glyph.removeAttribute("style");
            const available =
                origin === project ? [...project.querySelectorAll("[data-letter]")] : origin.chars;
            const shared = letters ?? (project.textContent.startsWith("Autonomous") ? "at" : "ea");
            moving = [...shared]
                .map((letter) => {
                    const slot = available.find((node) => node.textContent.toLowerCase() === letter);
                    const end = chars.find((node) => node.textContent.toLowerCase() === letter);
                    if (!slot || !end) return null;
                    let glyph = slot.firstElementChild;
                    if (!glyph) {
                        glyph = document.createElement("span");
                        glyph.textContent = slot.textContent;
                        slot.replaceChildren(glyph);
                    }
                    glyph.className = "travel-letter";
                    return { slot, end, glyph };
                })
                .filter(Boolean);
        }
        bind();
        function draw({ progress: t }) {
            const fly = t > 0 && t < 1;

            const points = fly ? moving.map(({ slot, end }) => [center(slot), center(end)]) : [];
            for (const [i, { slot, end, glyph }] of moving.entries()) {
                if (!fly) {
                    glyph.style.transform = "";
                    glyph.style.opacity = t === 1 ? "0" : "";
                    glyph.style.textTransform = "";
                    continue;
                }
                const [a, b] = points[i];
                const size = parseFloat(getComputedStyle(slot).fontSize);
                const finalSize = parseFloat(getComputedStyle(end).fontSize);
                // Follow the same scroll fraction on both axes, matching only the destination font size.
                const x = (b.x - a.x) * t;
                const y = (b.y - a.y) * t;
                const scale = 1 + (finalSize / size - 1) * t;
                glyph.style.transform = "translate3d(" + x + "px," + y + "px,0) scale(" + scale + ")";
                glyph.style.opacity = 1 - 0.45 * Math.sin(Math.PI * t);
                glyph.style.textTransform =
                    t > 0.5 && end.textContent !== slot.textContent ? "lowercase" : "";
            }
            chars.forEach((char, i) => {
                const linked = moving.some((pair) => pair.end === char);
                const reveal = linked
                    ? Number(t === 1)
                    : smooth(unit((t - 0.52 - (0.15 * i) / chars.length) / 0.33));
                char.style.opacity = reveal;
                char.style.translate = linked || reveal === 1 ? "" : "0 " + (1 - reveal) * 0.44 + "em";
            });
        }
        const trigger = ScrollTrigger.create({
            trigger: source,
            start: source === project ? "center 40%" : "center 27%",
            endTrigger: target.closest("section"),
            end: "top top",
            onUpdate: draw,
            onRefresh: draw,
        });
        draw(trigger);
        let observer;
        if (source === project) {
            observer = new MutationObserver(() => {
                bind();
                trigger.refresh();
                draw(trigger);
            });
            observer.observe(project, { childList: true });
        }
        resets.push(() => {
            observer?.disconnect();
            trigger.kill();
            for (const { glyph } of moving) glyph.removeAttribute("style");
        });
    }
    return () => resets.forEach((reset) => reset());
}
