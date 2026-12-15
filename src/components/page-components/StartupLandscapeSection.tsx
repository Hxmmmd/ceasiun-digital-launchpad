import Image from "next/image";

type StartupItem = {
    name: string;
    src: string;
    width: number;
    color: string;
};

const ROW_1: StartupItem[] = [
    { name: "Hoppscotch", src: "/startup-logos/hoppscotch.svg", width: 140, color: "#1CFFE4" },
    { name: "Infisical",  src: "/startup-logos/infisical.svg",  width: 150, color: "#FFD33F" },
    { name: "Trigger.dev",src: "/startup-logos/trigger.svg",   width: 170, color: "#6C47FF" },
    { name: "Dub",        src: "/startup-logos/dub.png",        width: 80,  color: "#e0e0e0" },
    { name: "Folk",       src: "/startup-logos/folk.svg",       width: 90,  color: "#E94B4B" },
    { name: "Treblle",    src: "/startup-logos/treblle.svg",    width: 125, color: "#4F9CF9" },
    { name: "Mintlify",   src: "/startup-logos/mintlify.svg",   width: 135, color: "#2AB673" },
    { name: "Permit.io",  src: "/startup-logos/permit.svg",     width: 125, color: "#FD5947" },
];

const ROW_2: StartupItem[] = [
    { name: "Upstash",   src: "/startup-logos/upstash.svg",   width: 135, color: "#00E9A3" },
    { name: "Convex",    src: "/startup-logos/convex.svg",    width: 120, color: "#EF5350" },
    { name: "Lune",      src: "/startup-logos/lune.svg",      width: 90,  color: "#22C55E" },
    { name: "Puzzle.io", src: "/startup-logos/puzzle.svg",    width: 125, color: "#7C3AED" },
    { name: "Leapsome", src: "/startup-logos/leapsome.svg",  width: 170, color: "#1E88E5" },
    { name: "Resmo",     src: "/startup-logos/resmo.svg",     width: 110, color: "#6B4EFF" },
    { name: "Stonly",    src: "/startup-logos/stonly.svg",    width: 120, color: "#1CB9F5" },
    { name: "Novu",      src: "/startup-logos/novu.svg",      width: 90,  color: "#0070F3" },
];

const ROW_3: StartupItem[] = [
    { name: "Zep",        src: "/startup-logos/getzep.svg",   width: 80,  color: "#F97316" },
    { name: "Lexion",     src: "/startup-logos/lexion.svg",   width: 110, color: "#1D4ED8" },
    { name: "Pachama",    src: "/startup-logos/pachama.svg",  width: 135, color: "#15803D" },
    { name: "Windmill",   src: "/startup-logos/windmill.svg", width: 145, color: "#3B82F6" },
    { name: "Userpilot",  src: "/startup-logos/userpilot.svg",width: 155, color: "#5B21B6" },
    { name: "Infisical",  src: "/startup-logos/infisical.svg",width: 150, color: "#FFD33F" },
    { name: "Trigger.dev",src: "/startup-logos/trigger.svg",  width: 170, color: "#6C47FF" },
    { name: "Folk",       src: "/startup-logos/folk.svg",     width: 90,  color: "#E94B4B" },
];

function LogoItem({ item }: { item: StartupItem }) {
    return (
        <div className="startup-logo-item">
            <Image
                src={item.src}
                alt={item.name}
                width={item.width}
                height={40}
                unoptimized
            />
        </div>
    );
}

function MarqueeRow({
    items,
    dir,
}: {
    items: StartupItem[];
    dir: "ltr" | "rtl";
}) {
    const doubled = [...items, ...items];
    return (
        <div
            className={`startup-marquee-track startup-marquee-track--${dir}`}
            aria-hidden="true"
        >
            {doubled.map((item, i) => (
                <LogoItem key={`${item.name}-${i}`} item={item} />
            ))}
        </div>
    );
}

export function StartupLandscapeSection() {
    const allNames = [...new Set([...ROW_1, ...ROW_2, ...ROW_3].map((s) => s.name))].join(", ");
    return (
        <section className="startup-landscape-section" aria-labelledby="startup-landscape-h2">
            <div className="shell startup-landscape-shell">
                <div className="startup-landscape-intro">
                    <p className="eyebrow">ACROSS THE GLOBAL STARTUP LANDSCAPE</p>
                    <h2 id="startup-landscape-h2">
                        Discovering innovative businesses<br />
                        shaping specialized industries.
                    </h2>
                    <p className="startup-landscape-lead">
                        A look at the niche startups, early-stage ventures, and emerging-market
                        builders pushing the boundaries of what technology can do.
                    </p>
                </div>
            </div>

            <div
                className="startup-marquee-wrap"
                role="img"
                aria-label={`Innovative startups from around the world: ${allNames}`}
            >
                <MarqueeRow items={ROW_1} dir="ltr" />
                <MarqueeRow items={ROW_2} dir="rtl" />
                <MarqueeRow items={ROW_3} dir="ltr" />
            </div>
        </section>
    );
}
