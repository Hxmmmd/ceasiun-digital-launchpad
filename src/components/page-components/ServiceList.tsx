"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { services } from "@/data/site-data";
import { ServiceArtwork } from "./ServiceArtwork";
import "./ServiceList.css";

export { services };

// ─── Single config: change to 4 for a 4-column desktop grid ───────────────
const DESKTOP_COLUMNS: 3 | 4 = 4;
// ──────────────────────────────────────────────────────────────────────────

const DESKTOP_BREAKPOINT = 900; // px — above this: grid; below: carousel
const GAP = 16;

const serviceListAreas = services.map((service) => ({
    slug: service.slug,
    title: service.title,
    detail: service.description,
    icon: service.icon,
}));

const formatNum = (num: number) => String(num).padStart(2, "0");

// ─── Shared card JSX (used by both desktop grid and mobile carousel) ───────
function ServiceCard({ service, index, tabIndex, onClick }: {
    service: typeof serviceListAreas[0];
    index: number;
    tabIndex?: number;
    onClick?: (e: React.MouseEvent) => void;
}) {
    const ServiceIcon = service.icon;
    return (
        <Link
            className={`service-list-detail service-list-card-static service-list-card-${service.slug}`}
            href={`/services/${service.slug}`}
            tabIndex={tabIndex}
            onClick={onClick}
        >
            <ServiceArtwork slug={service.slug} />
            <div className="service-list-card-heading">
                <span className="service-list-card-icon">
                    <ServiceIcon size={22} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className="service-list-card-number">{formatNum(index + 1)}</span>
            </div>
            <h3>{service.title}</h3>
            <p>{service.detail}</p>
            <span className="card-link">
                View service <ArrowUpRight size={16} aria-hidden="true" />
            </span>
        </Link>
    );
}

// ─── Desktop Grid ──────────────────────────────────────────────────────────
function DesktopGrid() {
    return (
        <div
            className="services-desktop-grid"
            style={{ "--service-cols": DESKTOP_COLUMNS } as React.CSSProperties}
        >
            {serviceListAreas.map((service, index) => (
                <div key={service.slug} className="services-desktop-grid-item">
                    <ServiceCard service={service} index={index} />
                </div>
            ))}
        </div>
    );
}

// ─── Mobile Carousel ───────────────────────────────────────────────────────
function MobileCarousel() {
    const [activeIndex, setActiveIndex] = useState(0);
    const [cardWidth, setCardWidth] = useState(320);
    const [dragOffset, setDragOffset] = useState(0);
    const [isDragging, setIsDragging] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const isPointerDown = useRef(false);
    const pointerStartX = useRef(0);
    const hasMovedFar = useRef(false);

    // Compute card width from container
    const computeDimensions = useCallback(() => {
        const container = containerRef.current;
        if (!container) return;
        const available = container.clientWidth;
        if (!available) return;
        // Single card: take almost full width, capped at 345px
        const w = Math.min(available - 20, 345);
        setCardWidth(w);
    }, []);

    useEffect(() => {
        computeDimensions();
        const container = containerRef.current;
        if (!container) return;
        const observer = new ResizeObserver(computeDimensions);
        observer.observe(container);
        return () => observer.disconnect();
    }, [computeDimensions]);

    const handlePrev = () => {
        if (activeIndex > 0) setActiveIndex((p) => p - 1);
    };
    const handleNext = () => {
        if (activeIndex < serviceListAreas.length - 1) setActiveIndex((p) => p + 1);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); handlePrev(); }
        else if (e.key === "ArrowRight") { e.preventDefault(); handleNext(); }
    };

    const handlePointerDown = (e: React.PointerEvent) => {
        if (e.button !== 0) return;
        isPointerDown.current = true;
        pointerStartX.current = e.clientX;
        hasMovedFar.current = false;
        setIsDragging(true);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
        if (!isPointerDown.current) return;
        const deltaX = e.clientX - pointerStartX.current;
        if (Math.abs(deltaX) > 6) hasMovedFar.current = true;
        // Dampen at bounds
        let d = deltaX;
        if ((activeIndex === 0 && deltaX > 0) ||
            (activeIndex === serviceListAreas.length - 1 && deltaX < 0)) {
            d = deltaX * 0.28;
        }
        setDragOffset(d);
    };

    const handlePointerUp = () => {
        if (!isPointerDown.current) return;
        isPointerDown.current = false;
        setIsDragging(false);
        const threshold = 40;
        if (dragOffset < -threshold && activeIndex < serviceListAreas.length - 1) {
            setActiveIndex((p) => p + 1);
        } else if (dragOffset > threshold && activeIndex > 0) {
            setActiveIndex((p) => p - 1);
        }
        setDragOffset(0);
    };

    const handlePointerCancel = () => {
        isPointerDown.current = false;
        setIsDragging(false);
        setDragOffset(0);
    };

    const handleCardClick = (e: React.MouseEvent, index: number) => {
        if (hasMovedFar.current) { e.preventDefault(); return; }
        if (index !== activeIndex) { e.preventDefault(); setActiveIndex(index); }
    };

    // Track translate: center the active card
    // translateX = -(activeIndex * (cardWidth + GAP)) + (containerWidth - cardWidth) / 2
    // We simplify: stage width = cardWidth, so offset = -activeIndex * (cardWidth + GAP)
    const translateX = -activeIndex * (cardWidth + GAP) + dragOffset;

    const canPrev = activeIndex > 0;
    const canNext = activeIndex < serviceListAreas.length - 1;
    const activeService = serviceListAreas[activeIndex] || serviceListAreas[0];

    return (
        <div className="services-showcase-container" ref={containerRef}>
            {/* Status + Controls Strip */}
            <div className="services-status-strip">
                <div className="services-status-info">
                    <span className="status-live-dot" aria-hidden="true" />
                    <span className="status-label">
                        <strong className="status-number">{formatNum(activeIndex + 1)}</strong>
                        <span className="status-sep">/</span>
                        <span className="status-total">{formatNum(serviceListAreas.length)}</span>
                        <span className="status-dash" aria-hidden="true">—</span>
                        <span className="status-title">{activeService.title}</span>
                    </span>
                </div>
                <div className="services-controls-cluster">
                    <div className="services-nav-buttons" role="group" aria-label="Service navigation">
                        <button
                            type="button"
                            className="services-nav-btn prev"
                            onClick={handlePrev}
                            disabled={!canPrev}
                            aria-label="Previous service"
                        >
                            <ChevronLeft size={18} strokeWidth={2} />
                        </button>
                        <button
                            type="button"
                            className="services-nav-btn next"
                            onClick={handleNext}
                            disabled={!canNext}
                            aria-label="Next service"
                        >
                            <ChevronRight size={18} strokeWidth={2} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Progress Rail */}
            <div className="services-progress-rail" aria-hidden="true">
                <div
                    className="services-progress-fill"
                    style={{ width: `${((activeIndex + 1) / serviceListAreas.length) * 100}%` }}
                />
            </div>

            {/* Carousel Stage — fixed width = one card, overflow hidden */}
            <div
                className="services-carousel-stage"
                style={{ width: `${cardWidth}px` }}
                onKeyDown={handleKeyDown}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerCancel}
                onPointerCancel={handlePointerCancel}
                tabIndex={0}
                role="region"
                aria-label="Services carousel. Use arrow keys or controls to browse."
            >
                {/* Track: all cards laid out horizontally, no vertical transforms */}
                <div
                    className="services-carousel-track"
                    style={{
                        transform: `translateX(${translateX}px)`,
                        transition: isDragging
                            ? "none"
                            : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
                        width: `${serviceListAreas.length * cardWidth + (serviceListAreas.length - 1) * GAP}px`,
                    }}
                >
                    {serviceListAreas.map((service, index) => (
                        <div
                            key={service.slug}
                            className="services-carousel-slide"
                            style={{
                                width: `${cardWidth}px`,
                                flex: `0 0 ${cardWidth}px`,
                            }}
                        >
                            <ServiceCard
                                service={service}
                                index={index}
                                tabIndex={activeIndex === index ? 0 : -1}
                                onClick={(e) => handleCardClick(e, index)}
                            />
                        </div>
                    ))}
                </div>
            </div>

            {/* Mobile drag hint */}
            <div className="services-mobile-footer" aria-hidden="true">
                <span className="services-drag-hint">
                    <span className="drag-hint-pulse" />
                    Swipe or use arrows to navigate services
                </span>
            </div>
        </div>
    );
}

// ─── Main Export ───────────────────────────────────────────────────────────
export function ServiceList() {
    const [isDesktop, setIsDesktop] = useState<boolean | null>(null);

    useEffect(() => {
        const mq = window.matchMedia(`(min-width: ${DESKTOP_BREAKPOINT}px)`);
        setIsDesktop(mq.matches);
        const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
        mq.addEventListener("change", handler);
        return () => mq.removeEventListener("change", handler);
    }, []);

    // SSR: render nothing until we know viewport size (avoids hydration mismatch)
    if (isDesktop === null) return <div className="services-ssr-placeholder" aria-hidden="true" />;

    return isDesktop ? <DesktopGrid /> : <MobileCarousel />;
}

export default ServiceList;
