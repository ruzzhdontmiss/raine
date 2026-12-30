"use client";
import { useEffect, useRef } from "react";

export default function RainCanvas() {
    const ref = useRef(null);

    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let flakes = [];
        let raf = 0;
        let width = 0;
        let height = 0;
        let lastTime = 0;

        // Pre-render 3 crisp radial snowflake sprites once to avoid per-frame shadowBlur lag
        const sprites = [0.45, 0.72, 0.95].map((alpha, tier) => {
            const size = (tier + 2) * 6;
            const sprite = document.createElement("canvas");
            sprite.width = size;
            sprite.height = size;
            const sctx = sprite.getContext("2d");
            const c = size / 2;
            const grad = sctx.createRadialGradient(c, c, 0, c, c, c);
            grad.addColorStop(0, `rgba(248, 252, 255, ${alpha})`);
            grad.addColorStop(0.45, `rgba(226, 240, 250, ${alpha * 0.65})`);
            grad.addColorStop(1, "rgba(226, 240, 250, 0)");
            sctx.fillStyle = grad;
            sctx.beginPath();
            sctx.arc(c, c, c, 0, Math.PI * 2);
            sctx.fill();
            return sprite;
        });

        function createFlake(randomY = false) {
            const tier = Math.random() < 0.5 ? 0 : Math.random() < 0.75 ? 1 : 2;
            const radius = tier === 0 ? 3 + Math.random() * 2 : tier === 1 ? 5 + Math.random() * 3 : 8 + Math.random() * 3.5;
            return {
                tier,
                x: Math.random() * width,
                y: randomY ? Math.random() * height : -radius * 2,
                size: radius * 2,
                vy: (tier === 0 ? 22 : tier === 1 ? 36 : 52) + Math.random() * 18,
                vx: -8 + Math.random() * 16,
                swayAmp: 10 + Math.random() * 18,
                swayFreq: 0.4 + Math.random() * 0.7,
                phase: Math.random() * Math.PI * 2,
            };
        }

        function resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const count = width < 640 ? 55 : 85;
            flakes = Array.from({ length: count }, () => createFlake(true));
        }

        function drawFrame(now) {
            const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
            lastTime = now;
            const t = now * 0.001;

            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < flakes.length; i++) {
                const f = flakes[i];
                if (!reducedMotion) {
                    f.y += f.vy * dt;
                    f.x += (f.vx + Math.sin(t * f.swayFreq + f.phase) * f.swayAmp) * dt;

                    if (f.y > height + f.size) {
                        f.y = -f.size;
                        f.x = Math.random() * width;
                    } else if (f.x > width + f.size) {
                        f.x = -f.size;
                    } else if (f.x < -f.size) {
                        f.x = width + f.size;
                    }
                }

                const half = f.size / 2;
                ctx.drawImage(sprites[f.tier], f.x - half, f.y - half, f.size, f.size);
            }

            if (!reducedMotion) {
                raf = requestAnimationFrame(drawFrame);
            }
        }

        function handleVisibility() {
            if (document.hidden) {
                cancelAnimationFrame(raf);
                raf = 0;
                lastTime = 0;
            } else if (!reducedMotion && !raf) {
                lastTime = performance.now();
                raf = requestAnimationFrame(drawFrame);
            }
        }

        resize();
        raf = requestAnimationFrame(drawFrame);
        window.addEventListener("resize", resize);
        document.addEventListener("visibilitychange", handleVisibility);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", resize);
            document.removeEventListener("visibilitychange", handleVisibility);
        };
    }, []);

    return <canvas id="rain" ref={ref} aria-hidden="true" />;
}
