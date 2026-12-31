export default function Apparition() {
    return (
        <svg className="apparition" viewBox="-400 -300 800 600" aria-hidden="true">
            <g fill="#090712">
                {Array.from({ length: 38 }, (_, i) => (
                    <path
                        key={i}
                        transform={"rotate(" + i * 137 + ")"}
                        d={
                            "M-85 0Q-75 -110 " +
                            ((i % 7) * 23 - 118) +
                            " -" +
                            (132 + i * 4) +
                            "Q-24 -93 84 0Z"
                        }
                    />
                ))}
                <ellipse rx="133" ry="85" />
            </g>
            <g className="lid">
                <path d="M-166 -56Q-32 110 166 -56Q0 -13 -166 -56" fill="#ff482e" />
                <path d="M-134 -42Q0 86 134 -42Q0 -8 -134 -42" fill="#ffe4ac" />
                <g className="iris">
                    <circle cy="-7" r="31" fill="#fa2813" />
                    <ellipse cy="-7" rx="9" ry="29" fill="black" />
                    <circle cx="12" cy="-15" r="5" fill="white" />
                </g>
            </g>
            {Array.from({ length: 22 }, (_, i) => (
                <path
                    key={i}
                    className="splinter"
                    d="M0 -180l9 29 -14 -5Z"
                    transform={"rotate(" + i * 137 + ")"}
                    fill={i % 3 ? "#0a0811" : "#fa3a25"}
                />
            ))}
        </svg>
    );
}
