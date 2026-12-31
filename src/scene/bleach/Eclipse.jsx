export default function Eclipse() {
    return (
        <svg className="eclipse" viewBox="0 0 800 800" fill="none">
            <defs>
                <linearGradient id="fire" x2=".3" y2="1">
                    <stop stopColor="#ffeed4" />
                    <stop offset=".25" stopColor="var(--flare)" />
                    <stop offset="1" stopColor="var(--sky)" />
                </linearGradient>
                <radialGradient id="void">
                    <stop stopColor="#09080b" />
                    <stop offset=".89" stopColor="#130b12" />
                    <stop offset="1" stopColor="var(--sky)" />
                </radialGradient>
                <filter id="ink" x="-15%" y="-15%" width="130%" height="130%">
                    <feTurbulence type="fractalNoise" baseFrequency=".027" numOctaves="4" result="n" />
                    <feDisplacementMap in="SourceGraphic" in2="n" scale="34" />
                </filter>
            </defs>
            <circle cx="400" cy="400" r="338" stroke="currentColor" opacity=".35" strokeDasharray="1 8" />
            <circle cx="400" cy="400" r="318" stroke="currentColor" opacity=".22" />
            <g className="orbit">
                <circle cx="400" cy="400" r="330" stroke="var(--flare)" strokeDasharray="180 160 2 240" />
                <path d="M400 50v40M400 710v40M50 400h40M710 400h40" stroke="currentColor" />
                <g filter="url(#ink)">
                    <circle cx="400" cy="400" r="274" fill="url(#fire)" />
                    <circle cx="425" cy="424" r="242" fill="url(#void)" />
                    {Array.from({ length: 56 }, (_, i) => (
                        <path
                            key={i}
                            transform={"rotate(" + i * 137 + " 400 400)"}
                            d={
                                "M400 120q-" +
                                (i % 9) * 12 +
                                " 0 -" +
                                (80 + (i % 7) * 39) +
                                " " +
                                (i % 5) * 21 +
                                "Q340 104 400 " +
                                (130 + (i % 8) * 4)
                            }
                            fill={i % 3 ? "#100b10" : "var(--flare)"}
                        />
                    ))}
                </g>
            </g>
            <g transform="rotate(-32 400 400)">
                <path
                    d="M-30 425Q260 414 843 365L560 404 740 397 210 430 360 411Z"
                    fill="var(--flare)"
                    filter="url(#ink)"
                />
                <path d="M-20 434L825 366 326 414Z" fill="#fff5de" />
                {Array.from({ length: 90 }, (_, i) => (
                    <ellipse
                        key={i}
                        cx={(i * 179) % 790}
                        cy={425 - ((i * 179) % 790) * 0.08 + Math.sin(i * 9) * i * 1.4}
                        rx={(i % 9) + 1}
                        ry={(i % 3) + 0.4}
                        fill={i % 4 ? "var(--flare)" : "#fff5de"}
                    />
                ))}
            </g>
        </svg>
    );
}
