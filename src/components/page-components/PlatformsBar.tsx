"use client";

import {
    SiReact, SiNextdotjs, SiTypescript, SiNodedotjs, SiWordpress, SiShopify,
    SiMongodb, SiPostgresql, SiMysql, SiJavascript, SiTailwindcss,
    SiDocker, SiGithub, SiStripe, SiPython, SiFigma,
    SiInstagram, SiFacebook,
} from "react-icons/si";

const platformGroups = [
    {
        label: "Web & Development",
        items: [
            { icon: SiNextdotjs, name: "Next.js" },
            { icon: SiReact, name: "React" },
            { icon: SiTypescript, name: "TypeScript" },
            { icon: SiNodedotjs, name: "Node.js" },
            { icon: SiJavascript, name: "JavaScript" },
            { icon: SiWordpress, name: "WordPress" },
            { icon: SiShopify, name: "Shopify" },
        ],
    },
    {
        label: "Marketing & Ads",
        items: [
            { icon: SiInstagram, name: "Instagram" },
            { icon: SiFacebook, name: "Meta Ads" },
            { icon: SiStripe, name: "Stripe" },
            { icon: SiPython, name: "Python" },
        ],
    },
    {
        label: "Design & Creative",
        items: [
            { icon: SiFigma, name: "Figma" },
            { icon: SiTailwindcss, name: "Tailwind" },
        ],
    },
    {
        label: "Infrastructure",
        items: [
            { icon: SiDocker, name: "Docker" },
            { icon: SiGithub, name: "GitHub" },
            { icon: SiMongodb, name: "MongoDB" },
            { icon: SiPostgresql, name: "PostgreSQL" },
            { icon: SiMysql, name: "MySQL" },
        ],
    },
];

export function PlatformsBar() {
    return (
        <section className="platforms-bar" aria-label="Platforms and tools we work with">
            <div className="shell platforms-bar-inner">
                <span className="platforms-bar-eyebrow eyebrow">Platforms &amp; tools we work with</span>
                <div className="platforms-groups">
                    {platformGroups.map((group) => (
                        <div key={group.label} className="platforms-group">
                            <span className="platforms-group-label">{group.label}</span>
                            <div className="platforms-group-items">
                                {group.items.map((item) => (
                                    <span key={item.name} className="platform-item">
                                        <item.icon size={16} aria-hidden="true" />
                                        <span>{item.name}</span>
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default PlatformsBar;
