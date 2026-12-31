import { create } from "zustand";
export const worlds = ["Bleach", "One Piece", "Naruto"];
export const useWorld = create(() => ({
    active: "Bleach",
    open: false,
    transitioning: false,
    asset: "pending",
    chapter: 0,
    reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
    audio: false,
}));
export const update = useWorld.setState;
