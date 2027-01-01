import { useEffect, useEffectEvent, useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowUp, Mic, Volume2, X, Square } from "lucide-react";
import { answerFor, streamReply } from "../utils/peanut";
import "../styles/peanut.css";
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const suggestions = ["What has Aquib built?", "Explain Campus RAG", "Show certificates"];
function speak(button) {
    const text = button.parentElement.querySelector(".reply").innerText;
    speechSynthesis.cancel();
    speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}
export default function PeanutChat({ open, close, draft, setDraft, pending, onSent }) {
    const panel = useRef(null),
        log = useRef(null),
        session = useRef(null),
        request = useRef(null),
        mic = useRef(null);
    const [turns, setTurns] = useState([]),
        [busy, setBusy] = useState(false),
        [listening, setListening] = useState(false),
        [error, setError] = useState("");
    useEffect(() => {
        const dialog = panel.current;
        if (open) {
            dialog.showModal();
            dialog.querySelector("input").focus();
        } else dialog.close();
        return () => {
            request.current?.abort();
            mic.current?.abort();
            window.speechSynthesis?.cancel();
        };
    }, [open]);
    useEffect(() => {
        log.current.scrollTop = log.current.scrollHeight;
    }, [turns, open]);
    function dictate() {
        if (mic.current) {
            mic.current.stop();
            return;
        }
        const recognition = new Recognition();
        mic.current = recognition;
        recognition.lang = navigator.language;
        recognition.onresult = (e) => setDraft(e.results[0][0].transcript);
        recognition.onerror = () => setError("Voice input stopped. You can type your question.");
        recognition.onend = () => {
            mic.current = null;
            setListening(false);
        };
        setError("");
        setListening(true);
        recognition.start();
    }
    const sendPending = useEffectEvent(() => {
        if (!request.current) {
            ask(pending);
            onSent();
        }
    });
    useEffect(() => {
        if (!open || !pending || busy) return;
        // Wait until the dialog has mounted, including the StrictMode remount.
        const timer = setTimeout(sendPending, 0);
        return () => clearTimeout(timer);
    }, [pending, open, busy]);
    async function ask(input) {
        const question = input.trim();
        if (!question || request.current) return;
        const [label, href, fallback] = answerFor(question);
        const controller = new AbortController();
        request.current = controller;
        const timer = setTimeout(() => controller.abort(), 30000);
        setBusy(true);
        setError("");
        setDraft("");
        setTurns((old) => [...old, { question, label, href, text: "" }]);
        function update(text, local = false) {
            setTurns((old) => [...old.slice(0, -1), { question, label, href, text, local }]);
        }
        try {
            session.current ??= crypto.randomUUID();
            await streamReply(question, session.current, controller.signal, update);
        } catch {
            update(fallback, true);
        } finally {
            clearTimeout(timer);
            request.current = null;
            setBusy(false);
        }
    }
    return (
        <dialog
            ref={panel}
            className="peanut"
            aria-labelledby="peanut-title"
            data-lenis-prevent=""
            onCancel={close}
            onClick={(e) => {
                if (e.target === panel.current) close();
            }}
        >
            <div className="chat-body">
                <header>
                    <div>
                        <strong id="peanut-title">Peanut</strong>
                        <p>Aquib’s portfolio assistant</p>
                    </div>
                    <button aria-label="Close Peanut" onClick={close}>
                        <X size={20} />
                    </button>
                </header>
                <div ref={log} className="chat-log" role="log" aria-label="Conversation" aria-busy={busy}>
                    {!turns.length && (
                        <>
                            <h2>What would you like to know about Aquib?</h2>
                            <p>
                                Ask about a project, his experience or the research behind his campus chatbot.
                            </p>
                            <div className="prompts">
                                {suggestions.map((q) => (
                                    <button key={q} onClick={() => ask(q)}>
                                        {q}
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                    {turns.map(({ question, text, local, label, href }, i) => (
                        <div key={i} className="turn">
                            <p className="visitor">{question}</p>
                            {local && <small>Live reply unavailable · From the portfolio</small>}
                            <div className="reply">
                                {text ? (
                                    <Markdown
                                        remarkPlugins={[remarkGfm]}
                                        skipHtml
                                        disallowedElements={["img"]}
                                        components={{ a: ({ children }) => <span>{children}</span> }}
                                    >
                                        {text}
                                    </Markdown>
                                ) : (
                                    "Thinking…"
                                )}
                            </div>
                            {(!busy || i < turns.length - 1) && (
                                <>
                                    <a href={href} onClick={close}>
                                        View {label} ↗
                                    </a>
                                    {window.speechSynthesis && (
                                        <>
                                            <button
                                                aria-label="Read reply aloud"
                                                onClick={(e) => speak(e.currentTarget)}
                                            >
                                                <Volume2 size={17} />
                                            </button>
                                            <button
                                                aria-label="Stop reading"
                                                onClick={() => speechSynthesis.cancel()}
                                            >
                                                <Square size={14} />
                                            </button>
                                        </>
                                    )}
                                </>
                            )}
                        </div>
                    ))}
                </div>
                <footer>
                    {error && <p role="status">{error}</p>}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            ask(draft);
                        }}
                    >
                        <input
                            aria-label="Ask about Aquib"
                            placeholder={listening ? "Listening…" : "Ask about Aquib…"}
                            value={draft}
                            maxLength={1200}
                            onChange={(e) => setDraft(e.target.value)}
                        />
                        {Recognition && (
                            <button
                                type="button"
                                aria-pressed={listening}
                                aria-label="Voice input"
                                onClick={dictate}
                            >
                                <Mic size={18} />
                            </button>
                        )}
                        {busy ? (
                            <button
                                type="button"
                                aria-label="Use portfolio answer"
                                onClick={() => request.current?.abort()}
                            >
                                <Square size={16} />
                            </button>
                        ) : (
                            <button disabled={!draft.trim()} aria-label="Send question">
                                <ArrowUp size={19} />
                            </button>
                        )}
                    </form>
                    <small>
                        Messages go to Peanut.{" "}
                        {busy ? "Stop to use a portfolio answer." : "Check details against the portfolio."}
                    </small>
                </footer>
            </div>
        </dialog>
    );
}
