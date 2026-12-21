"use client";

import { useEffect, useRef } from "react";

/** A small canvas scene: a wind-shaped red and white ribbon above mountain mist. */
export default function HeroAtmosphere() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const ctx = context;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastDraw = 0;
    let visible = true;
    let pointerX = 0;
    let pointerY = 0;
    let driftX = 0;
    let driftY = 0;

    function resize() {
      const bounds = canvas!.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas!.width = Math.round(width * ratio);
      canvas!.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(0);
    }

    function point(u: number, v: number, t: number) {
      const wave = Math.sin(u * 8.3 - t * 0.8 + v * 1.5);
      const ripple = Math.sin(u * 15.5 - t * 1.12 + v * 2.2);
      return {
        x: width * (0.07 + u * 0.88 + v * 0.055) + driftX * 7,
        y: height * (0.24 + v * 0.37 + Math.sin(u * 3.2 - 0.8) * 0.075 + wave * 0.055 + ripple * 0.012) + driftY * 5,
        light: wave * 0.5 + ripple * 0.2,
      };
    }

    function draw(time: number) {
      if (!width || !height) return;
      const t = time * 0.001;
      driftX += (pointerX - driftX) * 0.025;
      driftY += (pointerY - driftY) * 0.025;
      ctx.clearRect(0, 0, width, height);

      // Soft, overlapping cloud banks move independently below the fabric.
      for (let i = 0; i < 11; i++) {
        const x = width * (0.1 + i * 0.085 + Math.sin(t * 0.13 + i * 1.9) * 0.035) + driftX * (8 + i);
        const y = height * (0.67 + Math.sin(i * 1.7 + t * 0.17) * 0.045) + driftY * 8;
        const radius = width * (0.10 + (i % 3) * 0.025);
        const fog = ctx.createRadialGradient(x, y, 0, x, y, radius);
        fog.addColorStop(0, "rgba(229, 237, 229, 0.17)");
        fog.addColorStop(0.5, "rgba(208, 222, 214, 0.075)");
        fog.addColorStop(1, "rgba(208, 222, 214, 0)");
        ctx.fillStyle = fog;
        ctx.beginPath();
        ctx.ellipse(x, y, radius, radius * 0.43, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      const columns = 42;
      const rows = 14;
      for (let row = 0; row < rows; row++) {
        const v = row / rows;
        for (let col = 0; col < columns; col++) {
          const u = col / columns;
          const a = point(u, v, t);
          const b = point((col + 1) / columns, v, t);
          const c = point((col + 1) / columns, (row + 1) / rows, t);
          const d = point(u, (row + 1) / rows, t);
          const shade = Math.round(a.light * 21);
          const edge = Math.min(1, 0.35 + Math.sin(u * Math.PI) * 1.2);
          ctx.fillStyle = row < rows / 2
            ? `rgba(${Math.max(0, 170 + shade)}, ${Math.max(0, 36 + shade * 0.45)}, ${Math.max(0, 37 + shade * 0.4)}, ${0.84 * edge})`
            : `rgba(${Math.min(255, 228 + shade)}, ${Math.min(255, 231 + shade)}, ${Math.min(255, 222 + shade)}, ${0.83 * edge})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x + 0.5, b.y);
          ctx.lineTo(c.x + 0.5, c.y + 0.5);
          ctx.lineTo(d.x, d.y + 0.5);
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    function animate(time: number) {
      if (!visible || document.hidden || reducedMotion.matches) return;
      if (time - lastDraw >= 1000 / 30) {
        draw(time);
        lastDraw = time;
      }
      frame = window.requestAnimationFrame(animate);
    }
    function start() {
      window.cancelAnimationFrame(frame);
      if (reducedMotion.matches) draw(0);
      else if (visible && !document.hidden) frame = window.requestAnimationFrame(animate);
    }
    function move(event: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      pointerX = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
      pointerY = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
    }
    function reset() { pointerX = 0; pointerY = 0; }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; start(); });
    observer.observe(canvas);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerout", reset);
    document.addEventListener("visibilitychange", start);
    reducedMotion.addEventListener("change", start);
    resize();
    start();
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerout", reset);
      document.removeEventListener("visibilitychange", start);
      reducedMotion.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-atmosphere" aria-hidden="true" />;
}
