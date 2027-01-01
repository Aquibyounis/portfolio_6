import { lazy, Suspense, useState, useEffect } from "react";
import { ArrowUp, MessageCircle } from "lucide-react";
const Chat = lazy(() => import("./PeanutChat"));
export default function Peanut({ hero = false }) {
    const [open, setOpen] = useState(false);
    const [started, setStarted] = useState(false);
    const [compact, setCompact] = useState(() => !hero || window.scrollY > 32);
    const [draft, setDraft] = useState("");
    const [pending, setPending] = useState("");
    function launch() {
        setStarted(true);
        setOpen(true);
    }
    function submit(event) {
        event.preventDefault();
        if (!draft.trim()) return;
        setPending(draft.trim());
        launch();
    }
    useEffect(() => {
        function sync() {
            setCompact(window.scrollY > 32);
        }
        if (hero) window.addEventListener("scroll", sync, { passive: true });
        window.addEventListener("open-peanut", launch);
        return () => {
            window.removeEventListener("open-peanut", launch);
            window.removeEventListener("scroll", sync);
        };
    }, [hero]);
    return (
        <>
            <form
                className="peanut-launch"
                data-compact={compact}
                onSubmit={submit}
                aria-label="Peanut assistant"
            >
                <button type="button" aria-label="Ask Peanut" aria-haspopup="dialog" onClick={launch}>
                    <MessageCircle size={20} />
                    {compact && <span className="hidden sm:inline">Ask Peanut</span>}
                </button>
                {!compact && (
                    <>
                        <input
                            aria-label="Ask Peanut about Aquib"
                            placeholder="Ask Peanut about Aquib..."
                            autoComplete="off"
                            maxLength={1200}
                            value={draft}
                            onChange={(event) => setDraft(event.target.value)}
                        />
                        <button
                            type="submit"
                            disabled={!draft.trim() || !!pending}
                            aria-label="Send to Peanut"
                            aria-haspopup="dialog"
                        >
                            <ArrowUp size={20} />
                        </button>
                    </>
                )}
            </form>
            {started && (
                <Suspense
                    fallback={
                        <span role="status" className="sr-only">
                            Loading Peanut
                        </span>
                    }
                >
                    <Chat
                        open={open}
                        close={() => setOpen(false)}
                        draft={draft}
                        setDraft={setDraft}
                        pending={pending}
                        onSent={() => setPending("")}
                    />
                </Suspense>
            )}
        </>
    );
}
