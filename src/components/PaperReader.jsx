import { useEffect, useRef, useState } from "react";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import worker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import paper from "../assets/research/llamavsmistral_paper.pdf";
import { ArrowLeft, ArrowRight } from "lucide-react";
GlobalWorkerOptions.workerSrc = worker;
export default function PaperReader() {
    const canvas = useRef(null);
    const [zoom, setZoom] = useState(false);
    const [pdf, setPdf] = useState(null),
        [page, setPage] = useState(1),
        [failed, setFailed] = useState(false);
    useEffect(() => {
        let live = true;
        const task = getDocument({ url: paper });
        task.promise
            .then((doc) => {
                if (live) setPdf(doc);
            })
            .catch(() => {
                if (live) setFailed(true);
            });
        return () => {
            live = false;
            task.destroy();
        };
    }, []);
    useEffect(() => {
        if (!pdf) return;
        let live = true,
            render;
        const target = canvas.current;
        async function paint() {
            const sheet = await pdf.getPage(page);
            if (!live) return;
            const viewport = sheet.getViewport({ scale: 1440 / sheet.getViewport({ scale: 1 }).width });
            target.parentElement.scrollTo(0, 0);
            target.width = viewport.width;
            target.height = viewport.height;
            render = sheet.render({ canvas: target, viewport });
            await render.promise;
            if (live) target.dataset.page = page;
        }
        paint().catch(() => {
            if (live) setFailed(true);
        });
        return () => {
            live = false;
            render?.cancel();
        };
    }, [pdf, page]);
    return (
        <div className="my-8">
            <div className="controls mb-4 flex flex-wrap items-center justify-between gap-3">
                <a
                    className="font-bold underline underline-offset-4"
                    href={paper}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Open full PDF
                </a>
                {pdf && !failed && (
                    <div className="flex items-center gap-3">
                        <button aria-label="Zoom paper" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
                            {zoom ? "1x" : "2x"}
                        </button>
                        <button
                            aria-label="Previous paper page"
                            disabled={page === 1}
                            onClick={() => setPage(page - 1)}
                        >
                            <ArrowLeft size={17} />
                        </button>
                        <span className="meta" aria-live="polite">
                            {page} / {pdf.numPages}
                        </span>
                        <button
                            aria-label="Next paper page"
                            disabled={page === pdf.numPages}
                            onClick={() => setPage(page + 1)}
                        >
                            <ArrowRight size={17} />
                        </button>
                    </div>
                )}
            </div>
            {failed ? (
                <p>Preview unavailable. Open the PDF to read the paper.</p>
            ) : (
                <div
                    className="max-h-[78svh] overflow-auto overscroll-contain"
                    tabIndex={0}
                    role="region"
                    aria-label="Paper preview"
                >
                    <canvas
                        style={{ width: zoom ? "200%" : "100%" }}
                        ref={canvas}
                        role="img"
                        aria-label={"Research paper page " + page}
                        className="h-auto max-w-none border border-divider"
                        width="600"
                        height="850"
                    />
                </div>
            )}
        </div>
    );
}
