const files = import.meta.glob(
    "../assets/{certificates,hackathons,research}/*.{png,jpg,jpeg,webp,avif,pdf}",
    { eager: true, import: "default", query: "?url" },
);
export default function PortfolioMedia({ folder, slug, label }) {
    const prefix = "../assets/" + folder + "/" + slug;
    const matches = Object.entries(files)
        .filter(([path]) => path.startsWith(prefix) && /^(?:-\d+)?\.[a-z]+$/i.test(path.slice(prefix.length)))
        .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }));
    return matches.map(([path, url], i) => {
        const title = label + (matches.length > 1 ? " " + (i + 1) : "");
        return (
            <a
                className="my-5 block text-sm font-bold underline underline-offset-4"
                href={url}
                key={path}
                target="_blank"
                rel="noopener noreferrer"
            >
                {path.endsWith(".pdf") ? (
                    "Open " + title + " (PDF)"
                ) : (
                    <img
                        loading="lazy"
                        className="max-h-96 w-full rounded-xl border border-divider object-contain"
                        src={url}
                        alt={title}
                    />
                )}
            </a>
        );
    });
}
