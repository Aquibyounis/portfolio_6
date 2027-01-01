export function Orbit() {
    return (
        <div aria-hidden="true" className="peanut-orbit">
            <svg viewBox="-100 -100 200 200">
                <defs>
                    <radialGradient id="planet" cx=".3" cy=".23" r=".85">
                        <stop stopColor="#b3dfff" />
                        <stop offset=".48" stopColor="#315be8" />
                        <stop offset="1" stopColor="#081644" />
                    </radialGradient>
                </defs>
                <g transform="rotate(-28)" stroke="#101c41" fill="none" strokeWidth="1.6">
                    <ellipse rx="94" ry="24" />
                    <ellipse rx="80" ry="32" transform="rotate(76)" stroke="#315be8" />
                    <circle r="54" fill="url(#planet)" stroke="none" />
                    {Array.from({ length: 12 }, (_, i) => (
                        <ellipse key={i} rx="54" ry={i * 4.5} stroke="white" strokeWidth=".75" opacity=".6" />
                    ))}
                    <path d="M-94 0A94 24 0 0 0 94 0" />
                    <circle r="7" cx="-89" cy="8" fill="#111" />
                    <circle r="5" cx="81" cy="-12" fill="#315be8" stroke="none" />
                </g>
            </svg>
        </div>
    );
}
