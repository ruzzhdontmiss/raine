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
        let puffs = [];
        let ledges = [];
        let raf = 0;
        let width = 0;
        let height = 0;
        let lastTime = 0;
        let frameCount = 0;

        // Interactive pointer state for gentle winter wind & swirl around cursor
        const pointer = {
            x: -9999,
            y: -9999,
            vx: 0,
            vy: 0,
            active: false,
        };

        // Pre-render crisp snowflake sprites (3 luminous orbs + 2 4-point ice sparkles)
        const orbSprites = [0.6, 0.85, 0.98].map((alpha, tier) => {
            const size = tier === 0 ? 8 : tier === 1 ? 12 : 18;
            const sprite = document.createElement("canvas");
            sprite.width = size;
            sprite.height = size;
            const sctx = sprite.getContext("2d");
            const c = size / 2;
            const grad = sctx.createRadialGradient(c, c, 0, c, c, c);
            grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
            grad.addColorStop(0.55, `rgba(240, 249, 255, ${alpha * 0.88})`);
            grad.addColorStop(1, "rgba(225, 242, 255, 0)");
            sctx.fillStyle = grad;
            sctx.beginPath();
            sctx.arc(c, c, c, 0, Math.PI * 2);
            sctx.fill();
            return sprite;
        });

        const sparkleSprites = [10, 14].map((size) => {
            const sprite = document.createElement("canvas");
            sprite.width = size;
            sprite.height = size;
            const sctx = sprite.getContext("2d");
            const c = size / 2;
            sctx.fillStyle = "rgba(255, 255, 255, 0.95)";
            sctx.beginPath();
            sctx.moveTo(c, 0.5);
            sctx.quadraticCurveTo(c, c, size - 0.5, c);
            sctx.quadraticCurveTo(c, c, c, size - 0.5);
            sctx.quadraticCurveTo(c, c, 0.5, c);
            sctx.quadraticCurveTo(c, c, c, 0.5);
            sctx.fill();
            return sprite;
        });

        function refreshLedges() {
            const els = document.querySelectorAll(".tabs, .search");
            const next = [];
            for (const el of els) {
                const r = el.getBoundingClientRect();
                if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < height) {
                    next.push({
                        left: r.left + 12,
                        right: r.right - 12,
                        top: r.top - 2,
                    });
                }
            }
            ledges = next;
        }

        function createFlake(randomY = false) {
            const isSparkle = Math.random() < 0.18;
            const tier = Math.random() < 0.48 ? 0 : Math.random() < 0.8 ? 1 : 2;
            const size = isSparkle
                ? tier === 2 ? 9 : 6
                : tier === 0 ? 3.5 + Math.random() * 2 : tier === 1 ? 6 + Math.random() * 2.5 : 9 + Math.random() * 3;
            return {
                isSparkle,
                tier,
                x: Math.random() * width,
                y: randomY ? Math.random() * height : -size * 2,
                size,
                vy: (tier === 0 ? 28 : tier === 1 ? 44 : 62) + Math.random() * 22,
                vx: -10 + Math.random() * 20,
                gustVx: 0,
                gustVy: 0,
                swayAmp: 12 + Math.random() * 20,
                swayFreq: 0.45 + Math.random() * 0.75,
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

            const count = width < 640 ? 68 : 118;
            flakes = Array.from({ length: count }, () => createFlake(true));
            refreshLedges();
        }

        function drawFrame(now) {
            const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
            lastTime = now;
            const t = now * 0.001;
            frameCount++;

            // Periodically sync nav/search ledges for scroll or search-bar focus growth
            if (frameCount % 20 === 0) {
                refreshLedges();
            }

            // Decay pointer velocity smoothly
            pointer.vx *= 0.88;
            pointer.vy *= 0.88;

            ctx.clearRect(0, 0, width, height);

            const interactRadius = 140;
            const interactRadiusSq = interactRadius * interactRadius;

            for (let i = 0; i < flakes.length; i++) {
                const f = flakes[i];
                if (!reducedMotion) {
                    // Cursor wind & gentle radial swirl
                    if (pointer.active) {
                        const dx = f.x - pointer.x;
                        const dy = f.y - pointer.y;
                        const distSq = dx * dx + dy * dy;
                        if (distSq > 1 && distSq < interactRadiusSq) {
                            const dist = Math.sqrt(distSq);
                            const strength = 1 - dist / interactRadius;
                            f.gustVx += ((dx / dist) * 55 + pointer.vx * 0.25) * strength * dt * 4;
                            f.gustVy += ((dy / dist) * 35 + pointer.vy * 0.15) * strength * dt * 4;
                        }
                    }

                    f.gustVx *= 0.94;
                    f.gustVy *= 0.94;

                    const prevY = f.y;
                    f.y += (f.vy + f.gustVy) * dt;
                    f.x += (f.vx + f.gustVx + Math.sin(t * f.swayFreq + f.phase) * f.swayAmp) * dt;

                    // Settle onto nav bar tabs & search button snowcap
                    let landed = false;
                    for (let j = 0; j < ledges.length; j++) {
                        const l = ledges[j];
                        if (f.x >= l.left && f.x <= l.right && prevY <= l.top && f.y >= l.top) {
                            if (puffs.length < 18) {
                                puffs.push({ x: f.x, y: l.top, life: 0.75, r: Math.min(2.6, f.size * 0.35) });
                            }
                            f.y = -f.size;
                            f.x = Math.random() * width;
                            f.gustVx = 0;
                            f.gustVy = 0;
                            landed = true;
                            break;
                        }
                    }

                    if (!landed) {
                        if (f.y > height + f.size) {
                            f.y = -f.size;
                            f.x = Math.random() * width;
                            f.gustVx = 0;
                            f.gustVy = 0;
                        } else if (f.x > width + f.size) {
                            f.x = -f.size;
                        } else if (f.x < -f.size) {
                            f.x = width + f.size;
                        }
                    }
                }

                const half = f.size / 2;
                if (f.isSparkle) {
                    const twinkle = 0.55 + 0.45 * Math.sin(t * 2.6 + f.phase);
                    ctx.globalAlpha = twinkle;
                    ctx.drawImage(sparkleSprites[f.tier === 2 ? 1 : 0], f.x - half, f.y - half, f.size, f.size);
                    ctx.globalAlpha = 1;
                } else {
                    ctx.drawImage(orbSprites[f.tier], f.x - half, f.y - half, f.size, f.size);
                }
            }

            // Render tiny snow puffs melting softly into the nav & search snowcaps
            for (let i = puffs.length - 1; i >= 0; i--) {
                const p = puffs[i];
                p.life -= dt;
                if (p.life <= 0) {
                    puffs.splice(i, 1);
                    continue;
                }
                ctx.globalAlpha = p.life;
                ctx.fillStyle = "#ffffff";
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            if (!reducedMotion) {
                raf = requestAnimationFrame(drawFrame);
            }
        }

        function handlePointerMove(e) {
            if (pointer.active) {
                pointer.vx = Math.max(-180, Math.min(180, (e.clientX - pointer.x) * 4));
                pointer.vy = Math.max(-180, Math.min(180, (e.clientY - pointer.y) * 4));
            }
            pointer.x = e.clientX;
            pointer.y = e.clientY;
            pointer.active = true;
        }

        function handlePointerLeave() {
            pointer.active = false;
        }

        function handlePointerDown(e) {
            if (reducedMotion) return;
            const radius = 175;
            for (let i = 0; i < flakes.length; i++) {
                const f = flakes[i];
                const dx = f.x - e.clientX;
                const dy = f.y - e.clientY;
                const dist = Math.hypot(dx, dy);
                if (dist > 1 && dist < radius) {
                    const force = (1 - dist / radius) * 140;
                    f.gustVx += (dx / dist) * force;
                    f.gustVy += (dy / dist) * force - 25;
                }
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
        window.addEventListener("scroll", refreshLedges, { passive: true });
        window.addEventListener("pointermove", handlePointerMove, { passive: true });
        window.addEventListener("pointerleave", handlePointerLeave);
        window.addEventListener("pointerdown", handlePointerDown, { passive: true });
        document.addEventListener("visibilitychange", handleVisibility);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", resize);
            window.removeEventListener("scroll", refreshLedges);
            window.removeEventListener("pointermove", handlePointerMove);
            window.removeEventListener("pointerleave", handlePointerLeave);
            window.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("visibilitychange", handleVisibility);
        };
    }, []);

    return <canvas id="rain" ref={ref} aria-hidden="true" />;
}
