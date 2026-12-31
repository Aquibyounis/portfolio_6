import { disposeSound } from "./bleach/sound";
import Apparition from "./bleach/Apparition";
import { Component, lazy, Suspense, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

import "lenis/dist/lenis.css";
import Chapters from "../components/Chapters";
import Eclipse from "./bleach/Eclipse";
import { direct } from "./bleach/direct";
import Island from "../components/Island";
import { worlds, useWorld, update } from "./store";
import "./cinema.css";
gsap.registerPlugin(ScrollTrigger, useGSAP);
const Stage = lazy(() => import("./Stage"));
class Fallback extends Component {
    state = { failed: false };
    static getDerivedStateFromError() {
        return { failed: true };
    }
    componentDidCatch() {
        update({ asset: "fallback" });
    }
    render() {
        return this.state.failed ? null : this.props.children;
    }
}
export default function Cinema() {
    const { active, reduced, asset } = useWorld();
    const index = worlds.indexOf(active);
    const scope = useRef(null),
        shot = useRef({ progress: 0, render: null });
    useEffect(() => {
        const mq = matchMedia("(prefers-reduced-motion: reduce)");
        const change = () => update({ reduced: mq.matches });
        mq.addEventListener("change", change);
        if (!document.createElement("canvas").getContext("webgl2")) update({ asset: "fallback" });
        else update({ asset: "loading" });
        return () => {
            disposeSound();
            mq.removeEventListener("change", change);
        };
    }, []);

    const still = reduced || !!index || asset === "fallback";
    useGSAP(() => direct(scope.current, shot.current, still), {
        scope,
        dependencies: [still],
        revertOnUpdate: true,
    });
    return (
        <div ref={scope} data-world={index} data-still={still} className="cinema">
            <Island />
            <div className="frame" aria-hidden="true">
                <div className="skyline" />
                <div className="moon" />
                <Eclipse />
                <Apparition />
                <div className="wires" />
                <div className="fracture" />
                {!index && !reduced && asset !== "fallback" && asset !== "pending" && (
                    <Fallback>
                        <Suspense fallback={null}>
                            <Stage shot={shot} />
                        </Suspense>
                    </Fallback>
                )}
            </div>
            <div className="status technical">
                {index
                    ? active + " / Future palette preview"
                    : asset === "fallback"
                      ? "Static scene"
                      : "Bleach / 09 chapters"}
            </div>
            <Chapters />
            <div className="impact-wave" aria-hidden="true" />
            <div className="cut" aria-hidden="true" inert>
                <div />
                <div />
                <i />
            </div>
            <div className="rail technical" aria-hidden="true">
                Scroll &darr; <b />
            </div>
        </div>
    );
}
