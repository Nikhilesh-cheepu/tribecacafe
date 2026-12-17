"use client";

import { useEffect, useRef } from "react";

type Flake = {
  x: number;
  y: number;
  r: number;
  vy: number;
  drift: number;
  phase: number;
  speed: number;
  a: number;
};

/** Soft round flake, drawn once and stamped per flake (cheap). */
function makeSprite() {
  const s = document.createElement("canvas");
  s.width = 32;
  s.height = 32;
  const c = s.getContext("2d");
  if (c) {
    const g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.45, "rgba(255,255,255,0.85)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 32, 32);
  }
  return s;
}

/** Full-screen falling snow with depth + gentle wind. Never blocks clicks. */
export function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    const sprite = makeSprite();
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();
    let t = 0;
    const flakes: Flake[] = [];

    const spawn = (anywhere: boolean): Flake => {
      const depth = Math.random(); // 0 = far, 1 = near
      const r = 1.6 + depth * depth * 4.6;
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -r * 2,
        r,
        vy: 20 + depth * 58,
        drift: 6 + depth * 18,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.8,
        a: 0.35 + depth * 0.6,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = w < 640 ? 70 : Math.min(170, Math.round(w / 9));
      while (flakes.length < target) flakes.push(spawn(true));
      flakes.length = target;
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      ctx.clearRect(0, 0, w, h);
      const wind = Math.sin(t * 0.25) * 14;
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.x += (wind * (0.4 + f.r / 6) + Math.sin(t * f.speed + f.phase) * f.drift) * dt;
        if (f.y - f.r > h) Object.assign(f, spawn(false));
        if (f.x < -20) f.x = w + 20;
        else if (f.x > w + 20) f.x = -20;
        ctx.globalAlpha = f.a;
        ctx.drawImage(sprite, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else start();
    };

    resize();
    start();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[60] h-full w-full"
    />
  );
}
