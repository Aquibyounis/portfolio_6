import { lazy, Suspense } from "react";
import Cinema from "./scene/Cinema";
const Preview = import.meta.env.DEV ? lazy(() => import("./dev/DesignSystem.jsx")) : null;
export default function App() {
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
                <Cinema />
            )}
        </main>
    );
}
