"use client";

import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    Code2, Megaphone, Palette, Instagram, Bot, ShoppingBag, Settings,
    ArrowUpRight, CheckCircle2,
} from "lucide-react";

function DigitalProductsVisual() {
    const lineWidths = [140, 210, 160, 185, 110, 195, 145, 170, 120];
    const lineX =     [24,  36,  24,  36,  24,  36,  24,  36,  24];
    return (
        <div className="dexp-visual">
            <svg className="dexp-svg" viewBox="0 0 320 215" aria-hidden="true">
                <motion.rect x={10} y={10} width={300} height={195} rx={6}
                    fill="var(--card)" stroke="var(--border)" strokeWidth={1}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} />
                {[{ x: 28, fill: "#ff5f57" }, { x: 44, fill: "#febc2e" }, { x: 60, fill: "#28c840" }].map((d, i) => (
                    <motion.circle key={i} cx={d.x} cy={27} r={5} fill={d.fill}
                        initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        style={{ originX: d.x, originY: 27 }}
                        transition={{ duration: 0.25, delay: 0.1 + i * 0.07, ease: [0.22, 1, 0.36, 1] }} />
                ))}
                <motion.rect x={80} y={19} width={210} height={16} rx={3}
                    fill="var(--background)" stroke="var(--border)" strokeWidth={0.5}
                    initial={{ scaleX: 0, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }}
                    style={{ originX: 80, originY: 27 }}
                    transition={{ duration: 0.35, delay: 0.3 }} />
                <motion.text x={88} y={30} fontSize={7} fill="var(--muted-foreground)"
                    fontFamily="var(--font-mono, monospace)"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                    your-product.com
                </motion.text>
                <motion.path d="M 10 45 L 310 45" stroke="var(--border)" strokeWidth={1} fill="none"
                    initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.4, delay: 0.35 }} />
                {lineWidths.map((w, i) => (
                    <motion.rect key={i}
                        x={lineX[i]} y={56 + i * 15} width={w} height={7} rx={2}
                        fill={i === 2 || i === 5 ? "var(--primary)" : "var(--muted-foreground)"}
                        opacity={i === 2 || i === 5 ? 0.7 : 0.3}
                        initial={{ scaleX: 0, opacity: 0 }}
                        animate={{ scaleX: 1, opacity: i === 2 || i === 5 ? 0.7 : 0.3 }}
                        style={{ originX: lineX[i], originY: 56 + i * 15 + 3.5 }}
                        transition={{ duration: 0.35, delay: 0.4 + i * 0.07 }} />
                ))}
                <motion.rect x={145} y={172} width={2} height={10} rx={1}
                    fill="var(--primary)"
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: 1.4 }} />
            </svg>
        </div>
    );
}

function MarketingVisual() {
    const bars = [
        { h: 39, x: 32 }, { h: 64, x: 68 }, { h: 50, x: 104 },
        { h: 81, x: 140 }, { h: 70, x: 176 }, { h: 95, x: 212 }, { h: 87, x: 248 },
    ];
    const metrics = [["↑ 42%", "Reach"], ["3.8×", "ROAS"], ["↑ 28%", "Conv."]];
    const bottom = 175;
    return (
        <div className="dexp-visual">
            <svg className="dexp-svg" viewBox="0 0 320 215" aria-hidden="true">
                <motion.rect x={10} y={10} width={300} height={195} rx={6}
                    fill="var(--card)" stroke="var(--border)" strokeWidth={1}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} />
                <motion.text x={24} y={34} fontSize={8} fill="var(--muted-foreground)"
                    fontFamily="var(--font-mono, monospace)" letterSpacing="0.08em"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
                    CAMPAIGN PERFORMANCE
                </motion.text>
                <motion.circle cx={285} cy={30} fill="var(--primary)"
                    animate={{ r: [4, 6.5, 4], opacity: [1, 0.2, 1] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }} />
                <motion.path d={`M 20 ${bottom} L 300 ${bottom}`} stroke="var(--border)" strokeWidth={1} fill="none"
                    initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.4, delay: 0.3 }} />
                {bars.map((b, i) => (
                    <motion.rect key={i} x={b.x} width={28} rx={2} fill="var(--primary)"
                        initial={{ height: 0, y: bottom, opacity: 0 }}
                        animate={{ height: b.h, y: bottom - b.h, opacity: 0.78 }}
                        transition={{ duration: 0.55, delay: 0.38 + i * 0.07, ease: [0.22, 1, 0.36, 1] }} />
                ))}
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.0 }}>
                    {metrics.map(([val, lbl], i) => (
                        <g key={lbl}>
                            <text x={24 + i * 90} y={56} fontSize={11} fontWeight={700}
                                fill="var(--primary)" fontFamily="var(--font-mono, monospace)">{val}</text>
                            <text x={24 + i * 90} y={67} fontSize={8}
                                fill="var(--muted-foreground)" fontFamily="var(--font-mono, monospace)">{lbl}</text>
                        </g>
                    ))}
                </motion.g>
            </svg>
        </div>
    );
}

// hex path: center (120,92) r=34, flat-top orientation
const HEX_PATH = "M 120,58 L 149.4,75 L 149.4,109 L 120,126 L 90.6,109 L 90.6,75 Z";

function BrandingVisual() {
    const swatches = [
        { x: 44,  color: "#00e5bf" },
        { x: 90,  color: "#0a0e14" },
        { x: 136, color: "#1a2232" },
        { x: 182, color: "#e8e0d4" },
        { x: 228, color: "#6b7c8f" },
    ];
    return (
        <div className="dexp-visual">
            <svg className="dexp-svg" viewBox="0 0 320 215" aria-hidden="true">
                {/* Panel */}
                <motion.rect x={10} y={10} width={300} height={195} rx={6}
                    fill="var(--card)" stroke="var(--border)" strokeWidth={1}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} />

                {/* Header */}
                <motion.text x={24} y={32} fontSize={8} fill="var(--muted-foreground)"
                    fontFamily="var(--font-mono, monospace)" letterSpacing="0.08em"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
                    BRAND IDENTITY
                </motion.text>
                <motion.path d="M 10 40 L 310 40" stroke="var(--border)" strokeWidth={0.5} fill="none"
                    initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.15 }} />

                {/* Construction guides — fade in, hold while logo draws, then fade out */}
                <motion.g initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 0.5, 0.5, 0] }}
                    transition={{ times: [0, 0.1, 0.72, 1], duration: 2.6, delay: 0.2 }}>
                    <line x1={120} y1={48} x2={120} y2={136} stroke="var(--primary)" strokeWidth={0.5} strokeDasharray="3 3" />
                    <line x1={76}  y1={92} x2={164} y2={92}  stroke="var(--primary)" strokeWidth={0.5} strokeDasharray="3 3" />
                    <circle cx={120} cy={92} r={34} fill="none" stroke="var(--primary)" strokeWidth={0.5} strokeDasharray="3 3" opacity={0.6} />
                </motion.g>

                {/* Hexagon logo mark — draws in */}
                <motion.path d={HEX_PATH}
                    fill="none" stroke="var(--primary)" strokeWidth={2.5} strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.9, delay: 0.5, ease: "easeInOut" }} />

                {/* Center dot */}
                <motion.circle cx={120} cy={92} r={5} fill="var(--primary)"
                    initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    style={{ originX: 120, originY: 92 }}
                    transition={{ duration: 0.3, delay: 1.4, ease: [0.22, 1, 0.36, 1] }} />

                {/* Brand name */}
                <motion.text x={120} y={144} fontSize={9.5} fontWeight={700} fill="var(--foreground)"
                    textAnchor="middle" letterSpacing="0.14em"
                    initial={{ opacity: 0, y: 150 }} animate={{ opacity: 1, y: 144 }}
                    transition={{ delay: 1.5, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
                    YOUR BRAND
                </motion.text>

                {/* Vertical divider */}
                <motion.path d="M 178 48 L 178 155" stroke="var(--border)" strokeWidth={0.5} strokeDasharray="3 4" fill="none"
                    initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.6 }}
                    transition={{ duration: 0.4, delay: 0.4 }} />

                {/* Typography side */}
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1, duration: 0.5 }}>
                    <text x={244} y={88} fontSize={44} fontWeight={700} fill="var(--foreground)"
                        textAnchor="middle" opacity={0.85}>Aa</text>
                    <rect x={198} y={96}  width={68} height={4}   rx={2} fill="var(--foreground)" opacity={0.55} />
                    <rect x={198} y={104} width={48} height={3}   rx={1.5} fill="var(--muted-foreground)" opacity={0.4} />
                    <rect x={198} y={111} width={32} height={2.5} rx={1} fill="var(--muted-foreground)" opacity={0.28} />
                    <text x={198} y={124} fontSize={7.5} fill="var(--muted-foreground)"
                        fontFamily="var(--font-mono, monospace)" letterSpacing="0.06em">TYPEFACE</text>
                </motion.g>

                {/* Colour palette label */}
                <motion.text x={24} y={165} fontSize={7} fill="var(--muted-foreground)"
                    fontFamily="var(--font-mono, monospace)" letterSpacing="0.06em"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}>
                    COLOUR PALETTE
                </motion.text>

                {/* Swatches — grow from bottom */}
                {swatches.map((s, i) => (
                    <motion.rect key={i} x={s.x} rx={3} width={34}
                        fill={s.color}
                        initial={{ height: 0, y: 198, opacity: 0 }}
                        animate={{ height: 26, y: 172, opacity: 1 }}
                        transition={{ duration: 0.32, delay: 1.65 + i * 0.07, ease: [0.22, 1, 0.36, 1] }} />
                ))}
            </svg>
        </div>
    );
}

function SocialMediaVisual() {
    const postCols = [20, 118, 216];
    const postRows = [44, 124];
    const accented  = new Set([0, 3]);
    const likes     = [30, 43, 56, 69, 82, 95];
    return (
        <div className="dexp-visual">
            <svg className="dexp-svg" viewBox="0 0 320 215" aria-hidden="true">
                <motion.rect x={10} y={10} width={300} height={195} rx={6}
                    fill="var(--card)" stroke="var(--border)" strokeWidth={1}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} />
                <motion.text x={24} y={34} fontSize={9} fontWeight={600}
                    fill="var(--foreground)" fontFamily="var(--font-mono, monospace)"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
                    @yourbrand
                </motion.text>
                <motion.text x={270} y={34} fontSize={9} fill="var(--muted-foreground)"
                    fontFamily="var(--font-mono, monospace)" textAnchor="end"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
                    2.4K followers
                </motion.text>
                {postRows.flatMap((y, ri) =>
                    postCols.map((x, ci) => {
                        const idx = ri * 3 + ci;
                        const isAccent = accented.has(idx);
                        return (
                            <motion.g key={idx}
                                initial={{ scale: 0.6, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                style={{ originX: x + 44, originY: y + 36 }}
                                transition={{ duration: 0.3, delay: 0.25 + idx * 0.07, ease: [0.22, 1, 0.36, 1] }}>
                                <rect x={x} y={y} width={88} height={72} rx={3}
                                    fill={isAccent
                                        ? "color-mix(in oklab, var(--primary) 12%, var(--background))"
                                        : "color-mix(in oklab, var(--border) 60%, var(--background))"}
                                    stroke="var(--border)" strokeWidth={0.5} />
                                <rect x={x + 4} y={y + 4} width={80} height={48} rx={2}
                                    fill={isAccent
                                        ? "color-mix(in oklab, var(--primary) 18%, var(--background))"
                                        : "color-mix(in oklab, var(--border) 80%, var(--background))"} />
                                <text x={x + 6} y={y + 65} fontSize={7}
                                    fill="var(--muted-foreground)" fontFamily="var(--font-mono, monospace)">
                                    ♥ {likes[idx]}
                                </text>
                            </motion.g>
                        );
                    })
                )}
            </svg>
        </div>
    );
}

function AutomationVisual() {
    const nodeXs = [40, 100, 160, 220, 278];
    const nodeY  = 100;
    const r      = 20;
    const labels = ["New Lead", "CRM Entry", "Auto Reply", "Follow-up", "Qualified"];
    const tags   = ["WhatsApp", "CRM", "Email", "Sheets"];
    const tagXs  = [20, 90, 155, 225];
    return (
        <div className="dexp-visual">
            <svg className="dexp-svg" viewBox="0 0 320 215" aria-hidden="true">
                <motion.rect x={10} y={10} width={300} height={195} rx={6}
                    fill="var(--card)" stroke="var(--border)" strokeWidth={1}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} />
                <motion.text x={24} y={34} fontSize={8} fill="var(--muted-foreground)"
                    fontFamily="var(--font-mono, monospace)" letterSpacing="0.08em"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
                    AUTOMATED WORKFLOW
                </motion.text>
                <motion.text x={295} y={34} fontSize={8} fill="var(--primary)"
                    fontFamily="var(--font-mono, monospace)" textAnchor="end"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
                    ● RUNNING
                </motion.text>
                {nodeXs.slice(0, -1).map((x, i) => (
                    <motion.path key={i}
                        d={`M ${x + r} ${nodeY} L ${nodeXs[i + 1] - r} ${nodeY}`}
                        stroke={i === 1 ? "var(--primary)" : "var(--border)"}
                        strokeWidth={1.5} strokeDasharray="4 3" fill="none"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.6 + i * 0.12 }} />
                ))}
                {nodeXs.map((x, i) => {
                    const isActive = i === 2;
                    return (
                        <motion.g key={i}
                            initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                            style={{ originX: x, originY: nodeY }}
                            transition={{ duration: 0.35, delay: 0.3 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}>
                            {isActive && (
                                <motion.circle cx={x} cy={nodeY} r={28}
                                    stroke="var(--primary)" strokeWidth={1} fill="none" opacity={0.25}
                                    animate={{ scale: [1, 1.15, 1] }}
                                    style={{ originX: x, originY: nodeY }}
                                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} />
                            )}
                            <circle cx={x} cy={nodeY} r={r}
                                fill={isActive ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
                                stroke={isActive ? "var(--primary)" : "var(--border)"}
                                strokeWidth={isActive ? 2 : 1.5} />
                            <text x={x} y={nodeY + 4} fontSize={9} fontWeight={700}
                                fill={isActive ? "var(--primary)" : "var(--muted-foreground)"}
                                textAnchor="middle" fontFamily="var(--font-mono, monospace)">
                                {String(i + 1).padStart(2, "0")}
                            </text>
                        </motion.g>
                    );
                })}
                {nodeXs.map((x, i) => (
                    <motion.text key={i} x={x} y={133} fontSize={7.5}
                        fill={i === 2 ? "var(--foreground)" : "var(--muted-foreground)"}
                        textAnchor="middle" fontFamily="var(--font-mono, monospace)"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 + i * 0.09 }}>
                        {labels[i]}
                    </motion.text>
                ))}
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
                    {tags.map((tag, i) => (
                        <g key={tag}>
                            <rect x={tagXs[i]} y={155} width={62} height={18} rx={9}
                                fill="var(--background)" stroke="var(--border)" strokeWidth={0.8} />
                            <text x={tagXs[i] + 31} y={167} fontSize={7.5}
                                fill="var(--muted-foreground)" textAnchor="middle"
                                fontFamily="var(--font-mono, monospace)">{tag}</text>
                        </g>
                    ))}
                </motion.g>
            </svg>
        </div>
    );
}

function EcommerceVisual() {
    const funnel = [
        { label: "12.4K Visitors", w: 118 },
        { label: "3.8K Cart",      w: 82  },
        { label: "2.2K Bought",    w: 54  },
    ];
    const orders = [
        { id: "#1247", amount: "$89.00",  status: "Paid",       paid: true  },
        { id: "#1248", amount: "$124.00", status: "Paid",       paid: true  },
        { id: "#1249", amount: "$45.00",  status: "Processing", paid: false },
    ];
    return (
        <div className="dexp-visual">
            <svg className="dexp-svg" viewBox="0 0 320 215" aria-hidden="true">
                {/* Panel */}
                <motion.rect x={10} y={10} width={300} height={195} rx={6}
                    fill="var(--card)" stroke="var(--border)" strokeWidth={1}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} />

                {/* Header: left / center / right — no scale transform to avoid SVG origin mismatch */}
                <motion.text x={24} y={33} fontSize={10} fontWeight={600} fill="var(--foreground)"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
                    YOUR STORE
                </motion.text>
                {/* Status dot + "12 orders" — right side of header */}
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
                    {/* Plain SVG circle with CSS-only animation — no Framer Motion transforms, no drift */}
                    <circle cx={244} cy={29} r={3.5} fill="var(--primary)" className="ecomm-status-dot" />
                    <text x={298} y={33} fontSize={8} fill="var(--primary)"
                        fontFamily="var(--font-mono, monospace)" textAnchor="end">
                        12 orders
                    </text>
                </motion.g>

                {/* Header divider */}
                <motion.path d="M 10 42 L 310 42" stroke="var(--border)" strokeWidth={0.5} fill="none"
                    initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.4, delay: 0.15 }} />
                {/* Vertical split */}
                <motion.path d="M 160 50 L 160 200" stroke="var(--border)" strokeWidth={0.5} fill="none"
                    initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.7 }}
                    transition={{ duration: 0.4, delay: 0.2 }} />

                {/* Left: conversion funnel */}
                <motion.text x={24} y={57} fontSize={7} fill="var(--muted-foreground)"
                    fontFamily="var(--font-mono, monospace)" letterSpacing="0.07em"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                    CONVERSION
                </motion.text>
                {funnel.map((f, i) => (
                    <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        transition={{ delay: 0.35 + i * 0.1 }}>
                        <rect x={24} y={64 + i * 36} width={118} height={18} rx={3}
                            fill="color-mix(in oklab, var(--border) 45%, transparent)" />
                        <motion.rect x={24} y={64 + i * 36} height={18} rx={3}
                            fill="var(--primary)"
                            opacity={0.25 + i * 0.3}
                            initial={{ width: 0 }}
                            animate={{ width: f.w }}
                            transition={{ duration: 0.55, delay: 0.5 + i * 0.13, ease: "easeOut" }} />
                        {/* Dark text — readable against teal fill, not light-on-light */}
                        <text x={26} y={77 + i * 36} fontSize={7.5}
                            fill="#06201E" fontFamily="var(--font-mono, monospace)"
                            fontWeight={600}>{f.label}</text>
                    </motion.g>
                ))}

                {/* Conversion rate badge */}
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}>
                    <rect x={24} y={175} width={118} height={22} rx={3}
                        fill="color-mix(in oklab, var(--primary) 10%, transparent)"
                        stroke="color-mix(in oklab, var(--primary) 30%, transparent)" strokeWidth={0.5} />
                    <text x={83} y={189} fontSize={8} textAnchor="middle"
                        fill="var(--primary)" fontFamily="var(--font-mono, monospace)" fontWeight={600}>
                        17.7% conversion rate
                    </text>
                </motion.g>

                {/* Right: live orders */}
                <motion.text x={170} y={57} fontSize={7} fill="var(--muted-foreground)"
                    fontFamily="var(--font-mono, monospace)" letterSpacing="0.07em"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                    LIVE ORDERS
                </motion.text>
                {orders.map((o, i) => (
                    <motion.g key={o.id}
                        initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.35, delay: 0.65 + i * 0.13, ease: [0.22, 1, 0.36, 1] }}>
                        <rect x={168} y={62 + i * 42} width={132} height={32} rx={3}
                            fill="var(--background)" stroke="var(--border)" strokeWidth={0.5} />
                        <text x={176} y={76 + i * 42} fontSize={9} fontWeight={700}
                            fill="var(--foreground)" fontFamily="var(--font-mono, monospace)">{o.id}</text>
                        <text x={176} y={87 + i * 42} fontSize={7.5}
                            fill="var(--muted-foreground)" fontFamily="var(--font-mono, monospace)">{o.amount}</text>
                        <rect x={254} y={67 + i * 42} width={43} height={14} rx={7}
                            fill={o.paid
                                ? "color-mix(in oklab, var(--primary) 14%, transparent)"
                                : "color-mix(in oklab, var(--border) 70%, transparent)"}
                            stroke={o.paid
                                ? "color-mix(in oklab, var(--primary) 35%, transparent)"
                                : "var(--border)"} strokeWidth={0.5} />
                        <text x={275} y={77 + i * 42} fontSize={7} textAnchor="middle"
                            fill={o.paid ? "var(--primary)" : "var(--muted-foreground)"}
                            fontFamily="var(--font-mono, monospace)">{o.status}</text>
                    </motion.g>
                ))}
            </svg>
        </div>
    );
}

function BusinessSystemsVisual() {
    const barHeights = [70, 45, 84, 59, 95, 76, 54];
    const barXs      = [84, 108, 132, 156, 180, 204, 228];
    const stats      = [["142", "Active"], ["38", "Pending"], ["94%", "On-time"]];
    const statXs     = [84, 157, 230];
    return (
        <div className="dexp-visual">
            <svg className="dexp-svg" viewBox="0 0 320 215" aria-hidden="true">
                <motion.rect x={10} y={10} width={300} height={195} rx={6}
                    fill="var(--card)" stroke="var(--border)" strokeWidth={1}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} />
                <motion.rect x={10} y={10} width={68} height={195}
                    fill="var(--background)" stroke="var(--border)" strokeWidth={0.8}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} />
                {["Overview", "Pipeline", "Reports", "Settings"].map((label, i) => (
                    <motion.g key={label}
                        initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 + i * 0.08 }}>
                        <rect x={18} y={28 + i * 26} width={52} height={16} rx={3}
                            fill={i === 0 ? "var(--primary)" : "transparent"}
                            fillOpacity={i === 0 ? 0.15 : 0}
                            stroke={i === 0 ? "color-mix(in oklab, var(--primary) 30%, transparent)" : "none"}
                            strokeWidth={0.8} />
                        <text x={44} y={40 + i * 26} fontSize={7.5}
                            fill={i === 0 ? "var(--primary)" : "var(--muted-foreground)"}
                            textAnchor="middle" fontFamily="var(--font-mono, monospace)">{label}</text>
                    </motion.g>
                ))}
                {stats.map(([num, lbl], i) => (
                    <motion.g key={lbl}
                        initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        style={{ originX: statXs[i] + 32.5, originY: 41 }}
                        transition={{ duration: 0.3, delay: 0.5 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}>
                        <rect x={statXs[i]} y={22} width={65} height={38} rx={4}
                            fill="var(--background)"
                            stroke={i === 2 ? "color-mix(in oklab, var(--primary) 30%, var(--border))" : "var(--border)"}
                            strokeWidth={0.8} />
                        <text x={statXs[i] + 32} y={40} fontSize={14} fontWeight={700}
                            fill={i === 2 ? "var(--primary)" : "var(--foreground)"}
                            textAnchor="middle" fontFamily="var(--font-mono, monospace)">{num}</text>
                        <text x={statXs[i] + 32} y={51} fontSize={7} fill="var(--muted-foreground)"
                            textAnchor="middle" fontFamily="var(--font-mono, monospace)" letterSpacing="0.06em">
                            {lbl.toUpperCase()}
                        </text>
                    </motion.g>
                ))}
                <motion.path d="M 82 165 L 260 165" stroke="var(--border)" strokeWidth={1} fill="none"
                    initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.4, delay: 0.65 }} />
                {barXs.map((x, i) => (
                    <motion.rect key={i}
                        x={x} y={165 - barHeights[i]} width={18} height={barHeights[i]} rx={2}
                        fill="var(--primary)" opacity={0.65}
                        initial={{ scaleY: 0, opacity: 0 }} animate={{ scaleY: 1, opacity: 0.65 }}
                        style={{ originX: x + 9, originY: 165 }}
                        transition={{ duration: 0.5, delay: 0.7 + i * 0.07, ease: [0.22, 1, 0.36, 1] }} />
                ))}
                <motion.path
                    d="M 84,192 L 108,183 L 132,190 L 156,185 L 180,181 L 204,188 L 228,183"
                    stroke="var(--primary)" strokeWidth={1.5} fill="none"
                    strokeLinecap="round" strokeLinejoin="round" opacity={0.5}
                    initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.5 }}
                    transition={{ duration: 0.7, delay: 1.1 }} />
            </svg>
        </div>
    );
}

const DISC_PHRASES = ["websites.", "marketing.", "automation.", "e-commerce.", "branding."];

function RotatingPhrase() {
    const [idx, setIdx] = useState(0);
    useEffect(() => {
        const t = setInterval(() => setIdx((p) => (p + 1) % DISC_PHRASES.length), 2600);
        return () => clearInterval(t);
    }, []);
    return (
        <motion.span layout className="brand-tile"
            transition={{ layout: { duration: 0.38, ease: [0.4, 0, 0.2, 1] } }}
            aria-live="polite" aria-atomic="true">
            <AnimatePresence mode="wait" initial={false}>
                <motion.span key={DISC_PHRASES[idx]}
                    initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    style={{ display: "block", whiteSpace: "nowrap" }}>
                    {DISC_PHRASES[idx]}
                </motion.span>
            </AnimatePresence>
        </motion.span>
    );
}

const disciplines = [
    {
        id: "digital-products",
        icon: Code2,
        title: "Digital Products & Software",
        tagline: "Websites, apps, and custom software built around your business.",
        desc: "We build digital products that solve real business problems — from customer-facing websites and mobile applications to internal management systems and bespoke software platforms designed around your operations.",
        capabilities: ["Corporate Websites", "Web Applications", "iOS & Android Apps", "Custom Business Software", "SaaS Platforms", "API Development"],
        cta: { label: "Website & App Development", href: "/services/web-development" },
        visual: <DigitalProductsVisual />,
    },
    {
        id: "marketing",
        icon: Megaphone,
        title: "Marketing & Customer Acquisition",
        tagline: "Reach your audience. Bring in the right customers.",
        desc: "We help businesses establish their digital presence, run campaigns, and grow their customer base through data-driven marketing strategies — from paid advertising and SEO to email and content marketing.",
        capabilities: ["Google Ads", "Meta & Instagram Ads", "Search Engine Optimisation", "Email Marketing", "Campaign Management", "Performance Analytics"],
        cta: { label: "Digital Marketing Services", href: "/services/marketing" },
        visual: <MarketingVisual />,
    },
    {
        id: "branding",
        icon: Palette,
        title: "Branding & Creative Design",
        tagline: "Build a visual identity that communicates clearly.",
        desc: "We develop brand identities, visual systems, and creative assets that make businesses look professional and communicate their value at every touchpoint — from logos and colour systems to marketing materials and brand guidelines.",
        capabilities: ["Brand Identity Systems", "Logo Design", "Visual Guidelines", "Marketing Graphics", "Graphic Design", "Creative Assets"],
        cta: { label: "Branding & Design", href: "/services/branding" },
        visual: <BrandingVisual />,
    },
    {
        id: "social-media",
        icon: Instagram,
        title: "Social Media & Content",
        tagline: "Manage your presence. Grow your audience.",
        desc: "We manage social media accounts, create content, run campaigns, and build audience engagement across Instagram, Facebook, LinkedIn, and other relevant platforms — consistently and professionally.",
        capabilities: ["Social Media Management", "Content Creation", "Community Management", "Campaign Execution", "Creative Posts & Stories", "Performance Reporting"],
        cta: { label: "Social Media Management", href: "/services/social" },
        visual: <SocialMediaVisual />,
    },
    {
        id: "ai-automation",
        icon: Bot,
        title: "AI & Business Automation",
        tagline: "Automate repetitive work. Connect your systems.",
        desc: "We integrate AI and automation tools to reduce manual work, connect disconnected systems, and improve how businesses operate — from automated workflows and AI assistants to system integrations and data pipelines.",
        capabilities: ["Workflow Automation", "AI Integrations", "System Integrations", "Chatbots & Assistants", "API Connections", "Process Automation"],
        cta: { label: "AI & Automation", href: "/services/automation" },
        visual: <AutomationVisual />,
    },
    {
        id: "ecommerce",
        icon: ShoppingBag,
        title: "E-commerce & Digital Commerce",
        tagline: "Build an online store that converts.",
        desc: "We build e-commerce experiences that make it easy for customers to find, choose, and buy — with product management, secure payment integration, order management, and mobile-optimized checkout flows.",
        capabilities: ["Shopify Development", "Custom Online Stores", "Payment Integration", "Product Management", "Inventory Systems", "Checkout Optimization"],
        cta: { label: "E-commerce Development", href: "/services/web-development" },
        visual: <EcommerceVisual />,
    },
    {
        id: "business-systems",
        icon: Settings,
        title: "Business Systems & Infrastructure",
        tagline: "Build the systems your business runs on.",
        desc: "We build and manage the technical infrastructure businesses need to operate reliably — from custom operational software and CRM systems to server management, cybersecurity, and ongoing technical maintenance.",
        capabilities: ["CRM Systems", "ERP & Operations Software", "Server & Hosting Management", "Cybersecurity", "DevOps & Automation", "Technical Maintenance"],
        cta: { label: "Managed Technology", href: "/services/managed" },
        visual: <BusinessSystemsVisual />,
    },
];

export function DisciplineExplorer() {
    const [active, setActive] = useState(0);
    const disc = disciplines[active];

    return (
        <section id="solutions" className="new-section discipline-explorer-section">
            <div className="shell">
                <div className="section-intro compact">
                    <p className="eyebrow">What we do</p>
                    <h2>We handle your{" "}<RotatingPhrase /></h2>
                    <p>
                        Seven disciplines. One team. Technology, marketing, branding, and automation — without managing multiple agencies.
                    </p>
                </div>
                <div className="dexp-layout">
                    <div className="dexp-nav" role="tablist" aria-label="Business disciplines">
                        {disciplines.map((d, i) => (
                            <button
                                key={d.id}
                                role="tab"
                                aria-selected={active === i}
                                className={`dexp-nav-btn${active === i ? " dexp-nav-btn--active" : ""}`}
                                onClick={() => setActive(i)}
                            >
                                <div className="dexp-nav-icon"><d.icon size={16} strokeWidth={1.6} /></div>
                                <span className="dexp-nav-label">{d.title}</span>
                                {active === i && <motion.div layoutId="dexp-active-line" className="dexp-active-line" transition={{ duration: 0.3 }} />}
                            </button>
                        ))}
                    </div>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={disc.id}
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.26 }}
                            className="dexp-panel"
                            role="tabpanel"
                        >
                            <div className="dexp-panel-left">
                                <div className="dexp-panel-header">
                                    <div className="dexp-panel-icon"><disc.icon size={20} strokeWidth={1.5} /></div>
                                    <div>
                                        <h3>{disc.title}</h3>
                                        <span className="dexp-panel-tagline">{disc.tagline}</span>
                                    </div>
                                </div>
                                <p className="dexp-panel-desc">{disc.desc}</p>
                                <motion.ul
                                    className="dexp-capabilities"
                                    initial="hidden"
                                    animate="visible"
                                    variants={{ visible: { transition: { staggerChildren: 0.055, delayChildren: 0.18 } } }}
                                >
                                    {disc.capabilities.map((c) => (
                                        <motion.li
                                            key={c}
                                            variants={{
                                                hidden: { opacity: 0, x: -10 },
                                                visible: { opacity: 1, x: 0, transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } },
                                            }}
                                        >
                                            <CheckCircle2 size={12} strokeWidth={2} />
                                            <span>{c}</span>
                                        </motion.li>
                                    ))}
                                </motion.ul>
                                <a href={disc.cta.href} className="text-link dexp-cta">
                                    {disc.cta.label} <ArrowUpRight size={14} />
                                </a>
                            </div>
                            <div className="dexp-panel-right">
                                {disc.visual}
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </section>
    );
}

export default DisciplineExplorer;
