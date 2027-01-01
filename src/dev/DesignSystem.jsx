import { useState } from "react";
const colors = ["canvas", "ink", "muted", "divider", "surface", "accent"];
function Plate({ title, children }) {
    return (
        <section className="editorial-grid mt-section border-t border-divider pt-5">
            <p className="technical col-span-full text-muted lg:col-span-3">{title}</p>
            <div className="col-span-full space-y-6 lg:col-span-9">{children}</div>
        </section>
    );
}
export default function DesignSystem() {
    const [lines, setLines] = useState(false);
    return (
        <div className="editorial-container py-8">
            <div className="technical flex flex-wrap justify-between gap-3 border-b pb-4">
                <span>Software / AI Engineering</span>
                <span>Design study &mdash; 02</span>
            </div>
            <h1 className="mt-section">
                Form &amp; <br />
                <span className="ml-[16%] text-accent">Logic</span>
            </h1>
            <Plate title="01 / Type">
                <h2>Machine intelligence</h2>
                <h3>From model to interface</h3>
                <p className="max-w-[52ch]">
                    An inference pipeline is only as useful as the decisions it supports. Clear interfaces
                    make uncertainty visible and give people room to think.
                </p>
                <small className="block text-muted">Figure 01. A study in hierarchy and measure.</small>
                <code className="technical">Model / 042 &nbsp; 18 ms</code>
            </Plate>
            <Plate title="02 / Colour">
                <h2>Six tones</h2>
                <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
                    {colors.map((name) => (
                        <li key={name}>
                            <div
                                className="mb-2 h-24 border border-divider"
                                style={{ backgroundColor: "var(--color-" + name + ")" }}
                            />
                            <span className="technical">{name}</span>
                        </li>
                    ))}
                </ul>
            </Plate>
            <Plate title="03 / Interaction">
                <h2>Grid study</h2>
                <div className="flex flex-wrap items-center gap-6">
                    <button className="action" aria-pressed={lines} onClick={() => setLines(!lines)}>
                        Toggle guides
                    </button>
                    <a className="text-link" href="#rhythm">
                        View spacing &darr;
                    </a>
                </div>
                <p className="text-caption text-muted">
                    Press Tab to inspect keyboard focus. Resize to compare 4, 8 and 12 columns.
                </p>
            </Plate>
            <div className="editorial-grid mt-8" data-grid="">
                {Array.from({ length: 12 }, (_, i) => (
                    <div
                        key={i}
                        className={
                            "technical border-t pt-2 " +
                            (i >= 8 ? "hidden lg:block" : i >= 4 ? "hidden md:block" : "") +
                            (lines ? " h-40 border-accent bg-paper" : " h-16 border-ink")
                        }
                    >
                        {String(i + 1).padStart(2, "0")}
                    </div>
                ))}
            </div>
            <Plate title="04 / Scale">
                <h2 id="rhythm">Spacing</h2>
                {[1, 2, 4, 6, 8, 12, 16].map((step) => (
                    <div className="technical flex items-center gap-6" key={step}>
                        <span className="w-16">{step * 4} px</span>
                        <span
                            className="h-2 bg-ink"
                            style={{ width: "calc(var(--spacing) * " + step + ")" }}
                        />
                    </div>
                ))}
                <hr />
            </Plate>
        </div>
    );
}
