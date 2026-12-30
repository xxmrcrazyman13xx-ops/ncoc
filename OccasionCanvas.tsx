import { useEffect, useRef } from 'react';
import type { OccasionThemeId } from '../data/defaultContent';

interface Particle {
  x: number;
  y: number;
  size: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
  rotation: number;
  vRot: number;
}

interface OccasionCanvasProps {
  theme: OccasionThemeId;
  density?: number;
  className?: string;
}

function drawHeart(ctx: CanvasRenderingContext2D, size: number) {
  ctx.beginPath();
  const topCurveHeight = size * 0.3;
  ctx.moveTo(0, topCurveHeight);
  ctx.bezierCurveTo(0, 0, -size, 0, -size, topCurveHeight);
  ctx.bezierCurveTo(-size, size * 0.72, 0, size * 0.98, 0, size * 1.25);
  ctx.bezierCurveTo(0, size * 0.98, size, size * 0.72, size, topCurveHeight);
  ctx.bezierCurveTo(size, 0, 0, 0, 0, topCurveHeight);
  ctx.closePath();
  ctx.fill();
}

function drawSparkle(ctx: CanvasRenderingContext2D, size: number) {
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const outerX = Math.cos(angle) * size * 1.4;
    const outerY = Math.sin(angle) * size * 1.4;
    const innerAngle = angle + Math.PI / 4;
    const innerX = Math.cos(innerAngle) * size * 0.35;
    const innerY = Math.sin(innerAngle) * size * 0.35;
    if (i === 0) ctx.moveTo(outerX, outerY);
    else ctx.lineTo(outerX, outerY);
    ctx.lineTo(innerX, innerY);
  }
  ctx.closePath();
  ctx.fill();
}

/**
 * Theme-aware 2D canvas animation layer:
 * - sage: calm drifting botanical/light motes
 * - womens-month: rising warm blush hearts
 * - christmas: soft falling snowflakes
 * - anniversary: twinkling golden sparkles
 * - easter: gentle rising ivory light sparkles
 * - thanksgiving: drifting autumn leaves
 * Pauses automatically when tab is hidden and respects prefers-reduced-motion.
 */
export function OccasionCanvas({
  theme,
  density = 32,
  className = '',
}: OccasionCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = motionQuery.matches;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let rafId: number | null = null;
    let isTabVisible = !document.hidden;

    const fallsDown = theme === 'christmas' || theme === 'thanksgiving';

    const initParticles = () => {
      const target =
        theme === 'womens-month' ? Math.max(density, 38) : density;
      const count = Math.max(14, Math.min(target, Math.round((width * height) / 18000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size:
          theme === 'womens-month'
            ? 5 + Math.random() * 6
            : theme === 'thanksgiving'
            ? 4 + Math.random() * 4.5
            : theme === 'anniversary'
            ? 2.5 + Math.random() * 3.5
            : 1.6 + Math.random() * 2.8,
        vy: fallsDown
          ? 0.35 + Math.random() * 0.45
          : -(0.22 + Math.random() * 0.42),
        vx: (Math.random() - 0.5) * 0.28,
        alpha: theme === 'womens-month' ? 0.28 + Math.random() * 0.42 : 0.2 + Math.random() * 0.4,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.015,
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
    };

    const drawParticle = (p: Particle, alpha: number) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      if (theme === 'womens-month') {
        ctx.fillStyle = `rgba(244, 143, 177, ${alpha.toFixed(3)})`;
        drawHeart(ctx, p.size);
      } else if (theme === 'christmas') {
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (theme === 'anniversary') {
        ctx.fillStyle = `rgba(246, 213, 114, ${alpha.toFixed(3)})`;
        drawSparkle(ctx, p.size);
      } else if (theme === 'easter') {
        ctx.fillStyle = `rgba(248, 238, 194, ${alpha.toFixed(3)})`;
        drawSparkle(ctx, p.size * 1.1);
      } else if (theme === 'thanksgiving') {
        ctx.fillStyle = `rgba(229, 152, 86, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.3, p.size * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(222, 238, 224, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) drawParticle(p, p.alpha * 0.8);
    };

    const step = (time: number) => {
      if (!isTabVisible || reduced) {
        rafId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(time * 0.0007 + p.phase) * 0.16;
        p.rotation += p.vRot;

        if (fallsDown && p.y > height + 16) {
          p.y = -16;
          p.x = Math.random() * width;
        } else if (!fallsDown && p.y < -18) {
          p.y = height + 16;
          p.x = Math.random() * width;
        }
        if (p.x < -16) p.x = width + 16;
        if (p.x > width + 16) p.x = -16;

        const twinkle = 0.72 + Math.sin(time * 0.0018 + p.phase) * 0.28;
        drawParticle(p, p.alpha * twinkle);
      }

      rafId = window.requestAnimationFrame(step);
    };

    const start = () => {
      if (reduced) {
        drawStatic();
        return;
      }
      if (isTabVisible && rafId === null) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const stop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) start();
      else stop();
    };

    const onMotion = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      stop();
      if (reduced) drawStatic();
      else start();
    };

    resize();
    start();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    motionQuery.addEventListener('change', onMotion);

    return () => {
      stop();
      ro?.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      motionQuery.removeEventListener('change', onMotion);
    };
  }, [theme, density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
