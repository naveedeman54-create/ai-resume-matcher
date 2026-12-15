"use client";

import { useEffect, useRef, useState } from "react";

/**
 * HeroMotionCanvas
 * Continuous 60fps looping kinetic background rendering organic undulating
 * ocean-like light waves, flowing aurora ribbons, and slowly drifting luminous
 * particles in Royal Glimmer hues (#024944, #293C7C, #812B4A, #C7984F).
 * Also supports an optional /hero-bg.mp4 video layer that hides cleanly on error.
 */
export default function HeroMotionCanvas({ className = "" }) {
  const canvasRef = useRef(null);
  const [showVideo, setShowVideo] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;

    // Seed drifting luminous particles
    const PARTICLE_COUNT = 44;
    const particleColors = [
      "rgba(199, 152, 79, 0.72)", // #C7984F gold
      "rgba(255, 255, 255, 0.55)",
      "rgba(129, 43, 74, 0.65)", // #812B4A burgundy
      "rgba(41, 60, 124, 0.72)", // #293C7C navy
    ];

    const particles = Array.from({ length: PARTICLE_COUNT }, (_, idx) => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.2 + Math.random() * 2.6,
      vx: (Math.random() - 0.5) * 0.016,
      vy: -0.008 - Math.random() * 0.014,
      phase: Math.random() * Math.PI * 2,
      color: particleColors[idx % particleColors.length],
    }));

    const ribbons = [
      {
        baseY: 0.28,
        amp: 0.085,
        freq: 2.1,
        speed: 0.42,
        phase: 0.4,
        thickness: 0.24,
        c1: "rgba(41, 60, 124, 0.58)",
        c2: "rgba(2, 73, 68, 0.0)",
      },
      {
        baseY: 0.48,
        amp: 0.1,
        freq: 1.65,
        speed: -0.34,
        phase: 1.9,
        thickness: 0.28,
        c1: "rgba(129, 43, 74, 0.54)",
        c2: "rgba(41, 60, 124, 0.0)",
      },
      {
        baseY: 0.66,
        amp: 0.075,
        freq: 2.45,
        speed: 0.5,
        phase: 3.3,
        thickness: 0.22,
        c1: "rgba(199, 152, 79, 0.34)",
        c2: "rgba(2, 73, 68, 0.0)",
      },
      {
        baseY: 0.78,
        amp: 0.06,
        freq: 1.9,
        speed: -0.28,
        phase: 4.8,
        thickness: 0.26,
        c1: "rgba(2, 73, 68, 0.62)",
        c2: "rgba(2, 73, 68, 0.0)",
      },
    ];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let lastTime = performance.now();
    let elapsed = 0;

    const drawFrame = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      if (!prefersReducedMotion) {
        elapsed += dt;
      }

      // 1. Deep Royal Glimmer base gradient (#024944 -> #293C7C)
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, "#024944");
      bgGrad.addColorStop(0.55, "#153F62");
      bgGrad.addColorStop(1, "#293C7C");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Soft drifting radial aurora glows
      const orbs = [
        {
          cx: width * (0.28 + Math.sin(elapsed * 0.27) * 0.14),
          cy: height * (0.25 + Math.cos(elapsed * 0.23) * 0.12),
          rad: Math.max(width, height) * 0.52,
          color: "rgba(199, 152, 79, 0.26)",
        },
        {
          cx: width * (0.72 + Math.cos(elapsed * 0.21) * 0.15),
          cy: height * (0.62 + Math.sin(elapsed * 0.29) * 0.14),
          rad: Math.max(width, height) * 0.56,
          color: "rgba(129, 43, 74, 0.42)",
        },
        {
          cx: width * (0.5 + Math.sin(elapsed * 0.19 + 1.5) * 0.18),
          cy: height * (0.82 + Math.cos(elapsed * 0.25) * 0.1),
          rad: Math.max(width, height) * 0.48,
          color: "rgba(41, 60, 124, 0.46)",
        },
      ];

      ctx.globalCompositeOperation = "screen";
      for (const orb of orbs) {
        const g = ctx.createRadialGradient(
          orb.cx,
          orb.cy,
          0,
          orb.cx,
          orb.cy,
          orb.rad
        );
        g.addColorStop(0, orb.color);
        g.addColorStop(1, "rgba(2, 73, 68, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }

      // 3. Undulating ocean-like light waves & flowing aurora ribbons
      const segments = 44;
      for (const rb of ribbons) {
        const yCenter = height * rb.baseY;
        const grad = ctx.createLinearGradient(
          0,
          yCenter - height * rb.thickness,
          0,
          yCenter + height * rb.thickness
        );
        grad.addColorStop(0, rb.c2);
        grad.addColorStop(0.5, rb.c1);
        grad.addColorStop(1, rb.c2);

        ctx.beginPath();
        for (let i = 0; i <= segments; i++) {
          const u = i / segments;
          const x = u * width;
          const wave =
            Math.sin(u * Math.PI * rb.freq + elapsed * rb.speed + rb.phase) *
              height *
              rb.amp +
            Math.cos(
              u * Math.PI * (rb.freq * 0.65) - elapsed * rb.speed * 0.7
            ) *
              height *
              (rb.amp * 0.45);
          const y = yCenter + wave;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        // Complete ribbon band thickness
        for (let i = segments; i >= 0; i--) {
          const u = i / segments;
          const x = u * width;
          const wave =
            Math.sin(u * Math.PI * rb.freq + elapsed * rb.speed + rb.phase) *
              height *
              rb.amp +
            Math.cos(
              u * Math.PI * (rb.freq * 0.65) - elapsed * rb.speed * 0.7
            ) *
              height *
              (rb.amp * 0.45);
          const y = yCenter + wave + height * rb.thickness;
          ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Crisp luminous crest line
        ctx.beginPath();
        for (let i = 0; i <= segments; i++) {
          const u = i / segments;
          const x = u * width;
          const wave =
            Math.sin(u * Math.PI * rb.freq + elapsed * rb.speed + rb.phase) *
              height *
              rb.amp +
            Math.cos(
              u * Math.PI * (rb.freq * 0.65) - elapsed * rb.speed * 0.7
            ) *
              height *
              (rb.amp * 0.45);
          const y = yCenter + wave;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "rgba(199, 152, 79, 0.22)";
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      // 4. Slowly drifting luminous particles
      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x = (p.x + p.vx * dt + 1) % 1;
          p.y = (p.y + p.vy * dt + 1) % 1;
        }
        const px = p.x * width;
        const py = p.y * height;
        const twinkle = 0.55 + 0.45 * Math.sin(elapsed * 1.4 + p.phase);

        ctx.save();
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.globalCompositeOperation = "source-over";

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden bg-[#024944] ${className}`}
    >
      {/* Animated CSS Gradient Orbs layered under canvas */}
      <div
        className="rg-orb-a absolute -left-24 -top-24 h-80 w-80 rounded-full blur-3xl"
        style={{ background: "rgba(199, 152, 79, 0.28)" }}
      />
      <div
        className="rg-orb-b absolute -bottom-24 -right-24 h-96 w-96 rounded-full blur-3xl"
        style={{ background: "rgba(129, 43, 74, 0.38)" }}
      />

      {/* 60fps HTML5 Kinetic Wave & Particle Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block h-full w-full"
      />

      {/* Optional Looping Background Video (gracefully hidden if /hero-bg.mp4 is absent) */}
      {showVideo && (
        <video
          autoPlay
          muted
          loop
          playsInline
          src="/hero-bg.mp4"
          onError={() => setShowVideo(false)}
          className="absolute inset-0 h-full w-full object-cover opacity-55 mix-blend-screen"
        />
      )}

      {/* Subtle Vignette for Callout Marker Contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, transparent 25%, rgba(2, 34, 32, 0.42) 100%)",
        }}
      />
    </div>
  );
}
