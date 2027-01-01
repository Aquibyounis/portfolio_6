import {
    companyUrl,
    experience,
    collections,
    skills,
    projects,
    metrics,
    fieldNotes,
} from "../data/portfolio";

const profile =
    "Pula Aquib Younis is a full-stack developer at Cyberwarfare.live. He works with language models and the MERN stack. He studied computer science at VIT in Amaravati (8.64/10 CGPA).";
const career =
    "Aquib on his work at Cyberwarfare.live\n\n" +
    experience
        .map(
            ({ title, dates, highlights }) =>
                "**" + title + "** (" + dates + ")\n" + highlights.map((point) => "- " + point).join("\n"),
        )
        .join("\n\n") +
    "\n\n" +
    companyUrl;
const certificates = collections.find((page) => page.unit === "credential").entries;
const research = collections.find((page) => page.unit === "paper").entries[0];
const summary = projects
    .map(([name, stack, detail]) => "- **" + name + "** (" + stack + ") — " + detail)
    .join("\n");
const study =
    research[2] +
    "\n\n" +
    research[3] +
    " " +
    fieldNotes["Campus RAG"][4] +
    "\n\n|Metric|Llama 3.2|Mistral|\n|---|---:|---:|\n" +
    metrics.map((row) => "|" + row.join("|") + "|").join("\n");
const credentials = certificates.map(([name, issuer]) => "- " + issuer + " — " + name).join("\n");
const toolkit = Object.entries(skills)
    .map(([name, list]) => "- **" + name + "** — " + list)
    .join("\n");
const topics = [
    [/research|paper|\brag\b|mistral|llama|campus/i, "Research", "/research#entry-0", study],
    [/certif|credential|badge|oracle|aws/i, "Certificates", "/certificates", credentials],
    [
        /hackathon/i,
        "Hackathons",
        "/hackathons",
        collections.find((page) => page.unit === "hackathon").entries[0][3],
    ],
    [
        /contact|reach|email|connect/i,
        "Contact",
        "/#contact",
        "Use Aquib’s contact section for his email and social profiles.",
    ],
    [
        /experience|job|career|intern|full[ -]?time|cyberwarfare|gift voucher|payment|coupon|recommendation|sales ui|employer/i,
        "Experience",
        "/#experience",
        career,
    ],
    [/skill|stack|technolog|language/i, "Skills", "/#skills", toolkit],
    [/project|build|built|work|peanut|portfolio/i, "Projects", "/projects", summary],
];
export function answerFor(question) {
    const index = projects.findIndex(([name]) => question.toLowerCase().includes(name.toLowerCase()));
    if (index >= 0) {
        const [name, stack, detail, note] = collections.find((page) => page.unit === "project").entries[
            index
        ];
        return [
            name,
            "/projects#entry-" + index,
            "**" + name + "** · " + stack + "\n\n" + detail + "\n\n" + note,
        ];
    }
    return (
        topics.find(([pattern]) => pattern.test(question))?.slice(1) || [
            "About Aquib",
            "/#about",
            profile +
                "\n\nFor an example of his AI work, Fresher Nav retrieves university information for students from a custom ChromaDB dataset.",
        ]
    );
}
export async function streamReply(question, session, signal, onText) {
    const context = [
        profile,
        summary,
        study,
        toolkit,
        credentials,
        collections.find((page) => page.unit === "hackathon").entries[0][3],
        career,
        "Peanut 2.0 is in development.",
    ].join("\n");
    const response = await fetch(
        import.meta.env.VITE_API_URL || "https://peanut3-backend.onrender.com/chat",
        {
            method: "POST",
            signal,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                session_id: session,
                message:
                    "Answer as Peanut, Aquib’s portfolio assistant. Give a direct, concise Markdown answer with specific evidence. Use the portfolio facts below. Say when details are unknown. Never invent results or links.\n" +
                    context +
                    "\nVisitor question: " +
                    question,
            }),
        },
    );
    if (!response.ok || !response.body || response.headers.get("content-type")?.includes("text/html"))
        throw Error("Peanut unavailable");
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let text = "";
    while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        text += value;
        onText(text);
    }
    if (!text.trim()) throw Error("No reply");
}
