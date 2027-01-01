import Island from "./Island";
import { collections } from "../data/portfolio";
import { useReducedMotion } from "motion/react";
const pages = [{ title: "Home", path: "/" }, ...collections];
export default function MenuButton() {
    const reduced = useReducedMotion();
    return <Island pages={pages} reduced={reduced} />;
}
