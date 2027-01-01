import Peanut from "./components/Peanut";
import Collection from "./pages/Collection";
import { collections } from "./data/portfolio";
import { lazy, Suspense } from "react";
import Portfolio from "./pages/Portfolio";
const Orbital = lazy(() => import("./experiences/orbital/Orbital"));
const Preview = import.meta.env.DEV ? lazy(() => import("./dev/DesignSystem.jsx")) : null;
export default function App() {
    if (new URLSearchParams(location.search).get("theme") === "orbital")
        return (
            <Suspense fallback={<main className="min-h-dvh bg-black text-white">Opening ORBITAL…</main>}>
                <Orbital />
            </Suspense>
        );
    const page = collections.find((item) => item.path === location.pathname.replace(/\/$/, ""));
    if (page)
        return (
            <main>
                <Collection page={page} />
                <Peanut />
            </main>
        );
    const study = window.location.pathname === "/design-system";
    return (
        <main className="min-h-dvh">
            {study ? (
                Preview && (
                    <Suspense fallback={null}>
                        <Preview />
                    </Suspense>
                )
            ) : (
                <>
                    <Portfolio />
                    <Peanut hero />
                </>
            )}
        </main>
    );
}
