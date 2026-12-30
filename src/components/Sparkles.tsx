"use client";

import { useEffect, useRef } from "react";

type Spark = {
  x: number;
  y: number;
  r: number;
  vy: number;
  drift: number;
  phase: number;
  speed: number;
  a: number;
  hue: string;
};

const HUES = ["#ffe7a3", "#f5c542", "#ffffff", "#ff8ec0", "#9ad8ff"];

function makeSprite(color: string) {
  const s = document.createElement("canvas");
  s.width = 32;
  s.height = 32;
  const c = s.getContext("2d");
  if (c) {
    const g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, color);
    g.addColorStop(0.4, color);
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 32, 32);
  }
  return s;
}

/** Soft falling sparkles for the New Year theme. Never blocks clicks. */
export function Sparkles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    const sprites = Object.fromEntries(HUES.map((hue) => [hue, makeSprite(hue)]));
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();
    let t = 0;
    const sparks: Spark[] = [];

    const spawn = (anywhere: boolean): Spark => {
      const depth = Math.random();
      const r = 1.2 + depth * depth * 3.4;
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -r * 2,
        r,
        vy: 12 + depth * 36,
        drift: 8 + depth * 16,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 1.4,
        a: 0.28 + depth * 0.55,
        hue: HUES[Math.floor(Math.random() * HUES.length)]!,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = w < 640 ? 48 : Math.min(110, Math.round(w / 14));
      while (sparks.length < target) sparks.push(spawn(true));
      sparks.length = target;
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      ctx.clearRect(0, 0, w, h);
      const wind = Math.sin(t * 0.22) * 10;
      for (const s of sparks) {
        s.y += s.vy * dt;
        s.x += (wind * (0.35 + s.r / 6) + Math.sin(t * s.speed + s.phase) * s.drift) * dt;
        if (s.y - s.r > h) Object.assign(s, spawn(false));
        if (s.x < -20) s.x = w + 20;
        else if (s.x > w + 20) s.x = -20;
        const twinkle = 0.55 + 0.45 * Math.sin(t * s.speed * 2 + s.phase);
        ctx.globalAlpha = s.a * twinkle;
        const sprite = sprites[s.hue];
        if (sprite) ctx.drawImage(sprite, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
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
