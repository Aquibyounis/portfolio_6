import { ScrollTrigger } from "gsap/ScrollTrigger";

export function trackSculpture(root, sections, state) {
    const figure = root.querySelector(".figure");
    const instrument = figure.querySelector(".instrument");
    const about = root.querySelector("#about .kicker");
    let hero;
    function measure() {
        const origin = figure.getBoundingClientRect(),
            label = about.getBoundingClientRect();
        const wide = innerWidth >= 1024;
        const diameter = wide
            ? Math.min(label.width, figure.offsetWidth * 0.55)
            : Math.min(innerWidth * 0.14, 118);
        hero = {
            x:
                (wide ? label.left + label.width * 0.44 : label.right - diameter * 0.72) -
                origin.left -
                figure.offsetWidth / 2,
            y: label.top + (wide ? diameter * 0.75 : 30) - origin.top - instrument.offsetHeight / 2,
            scale: diameter / figure.offsetWidth,
        };
    }
    function draw({ progress: t }) {
        const smooth = t * t * (3 - 2 * t);
        const scale = hero.scale + (1 - hero.scale) * (1 - t) ** 2;
        state.compact = scale < 0.33;
        state.phase = t;
        instrument.style.transform = `translate3d(${hero.x * smooth}px,${hero.y * smooth}px,0) scale(${scale})`;
        instrument.style.pointerEvents = t < 0.7 ? "" : "none";
    }
    measure();
    ScrollTrigger.create({
        trigger: sections[0],
        start: "top top",
        end: "bottom top",
        onUpdate: draw,
        onRefresh: (self) => {
            measure();
            draw(self);
        },
    });
    const orbit = trackOrbit(root);
    return () => {
        state.compact = false;
        instrument.style.removeProperty("transform");
        instrument.style.removeProperty("pointer-events");
        orbit.style.removeProperty("transform");
    };
}

function trackOrbit(root) {
    const anchor = root.querySelector(".peanut-orbit"),
        graphic = anchor.querySelector("svg"),
        dock = root.querySelector(".footer-dock");
    let dx, dy, ratio, edge;
    function measure() {
        const from = anchor.getBoundingClientRect(),
            to = dock.getBoundingClientRect();
        dx = to.left + to.width / 2 - from.left - from.width / 2;
        dy = to.top + to.height / 2 - from.top - from.height / 2;
        ratio = to.width / from.width;
        edge = innerWidth - from.left - from.width / 2 - 18;
    }
    function render({ progress: t }) {
        const ease = t * t * (3 - 2 * t);
        const arc = Math.sin(Math.PI * t) ** 2;
        const narrow = innerWidth < 900;
        const outside = narrow ? 1 - (1 - arc) ** 3 : 0;
        const x = narrow
            ? dx * ease * (1 - outside) + edge * outside
            : dx * ease - Math.min(120, innerWidth * 0.12) * arc;
        const y = dy * (0.55 * t + 0.45 * ease);
        const scale = (1 + (ratio - 1) * ease - arc * 0.16) * (1 - outside) + 0.21 * outside;
        const angle = ease * 360;
        graphic.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale}) rotate(${angle}deg)`;
    }
    measure();
    ScrollTrigger.create({
        trigger: anchor,
        start: "center 75%",
        endTrigger: root,
        end: "bottom bottom",
        onUpdate: render,
        onRefresh: (self) => {
            measure();
            render(self);
        },
    });
    return graphic;
}
