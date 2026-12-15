"use client";

import { useEffect, useRef } from "react";

/** Lightweight, dependency-free version of the reference's animated dot field. */
export default function ModernLoginSignup() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas?.getContext("2d", { alpha: true });
        if (!canvas || !context) return;

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        ).matches;
        let frame = 0;
        let width = 0;
        let height = 0;
        let dpr = 1;
        const spacing = 26;
        const resize = () => {
            const bounds = canvas.getBoundingClientRect();
            dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            width = bounds.width;
            height = bounds.height;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            context.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        const draw = (time: number) => {
            context.clearRect(0, 0, width, height);
            const columns = Math.ceil(width / spacing);
            const rows = Math.ceil(height / spacing);
            for (let y = 0; y <= rows; y++) {
                for (let x = 0; x <= columns; x++) {
                    const seed = (x * 17 + y * 31) % 97;
                    const pulse = reducedMotion
                        ? 0
                        : (Math.sin(time * 0.00035 + seed) + 1) / 2;
                    const alpha = 0.12 + pulse * (seed % 9 === 0 ? 0.48 : 0.16);
                    const radius = seed % 9 === 0 ? 1.45 : 0.9;
                    context.beginPath();
                    context.arc(
                        x * spacing + 1,
                        y * spacing + 1,
                        radius,
                        0,
                        Math.PI * 2,
                    );
                    context.fillStyle =
                        seed % 9 === 0
                            ? `rgba(71, 220, 190, ${alpha})`
                            : `rgba(154, 176, 195, ${alpha})`;
                    context.fill();
                }
            }
            if (!reducedMotion) frame = window.requestAnimationFrame(draw);
        };

        resize();
        const observer = new ResizeObserver(resize);
        observer.observe(canvas);
        frame = window.requestAnimationFrame(draw);
        return () => {
            observer.disconnect();
            window.cancelAnimationFrame(frame);
        };
    }, []);

    return (
        <canvas ref={canvasRef} className="awp-dot-field" aria-hidden="true" />
    );
}
