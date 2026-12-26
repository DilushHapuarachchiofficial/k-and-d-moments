import { useEffect, useRef } from 'react';

const PETAL_COLORS = [
  { fill: 'rgba(252, 251, 248, 0.72)', highlight: 'rgba(255, 255, 255, 0.4)' }, // Warm Pearl
  { fill: 'rgba(245, 239, 230, 0.65)', highlight: 'rgba(252, 251, 248, 0.35)' }, // Ivory
  { fill: 'rgba(223, 199, 156, 0.55)', highlight: 'rgba(239, 227, 204, 0.4)' }, // Champagne Gold
  { fill: 'rgba(230, 213, 193, 0.58)', highlight: 'rgba(245, 239, 230, 0.3)' }, // Soft Beige
];

function createPetal(width, height, randomY = false) {
  const palette = PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)];
  const depth = 0.5 + Math.random() * 0.85; // Controls size, speed & opacity
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -20 - Math.random() * height * 0.2,
    size: (6 + Math.random() * 7) * depth,
    speedY: (0.38 + Math.random() * 0.48) * depth,
    swayAmp: 0.35 + Math.random() * 0.65,
    swayFreq: 0.008 + Math.random() * 0.012,
    swayPhase: Math.random() * Math.PI * 2,
    rotation: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.018,
    flipPhase: Math.random() * Math.PI * 2,
    flipSpeed: 0.012 + Math.random() * 0.02,
    opacity: 0.35 + depth * 0.38,
    palette,
  };
}

function drawPetal(ctx, p) {
  const flipScale = 0.35 + 0.65 * Math.abs(Math.cos(p.flipPhase));
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.scale(1, flipScale);
  ctx.globalAlpha = p.opacity;

  // Soft organic rose/jasmine petal silhouette
  const s = p.size;
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.bezierCurveTo(s * 0.85, -s * 0.6, s * 0.9, s * 0.55, 0, s);
  ctx.bezierCurveTo(-s * 0.9, s * 0.55, -s * 0.85, -s * 0.6, 0, -s);
  ctx.closePath();

  const grad = ctx.createLinearGradient(-s * 0.5, -s, s * 0.5, s);
  grad.addColorStop(0, p.palette.highlight);
  grad.addColorStop(0.55, p.palette.fill);
  grad.addColorStop(1, 'rgba(198, 164, 108, 0.25)');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.restore();
}

/**
 * Delicate, GPU-light falling flower petal animation matching the K & D Moments palette.
 * Respects prefers-reduced-motion and pauses automatically when the tab is hidden.
 */
export function PetalRain({ className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = null;
    let width = 0;
    let height = 0;
    let petals = [];
    let tick = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 640 ? 15 : 26;
      petals = Array.from({ length: count }, () => createPetal(width, height, true));
    };

    const render = () => {
      if (document.hidden) {
        rafId = requestAnimationFrame(render);
        return;
      }

      tick += 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < petals.length; i += 1) {
        const p = petals[i];
        p.y += p.speedY;
        p.x += Math.sin(tick * p.swayFreq + p.swayPhase) * p.swayAmp;
        p.rotation += p.rotSpeed;
        p.flipPhase += p.flipSpeed;

        if (p.y > height + 24 || p.x < -30 || p.x > width + 30) {
          petals[i] = createPetal(width, height, false);
        } else {
          drawPetal(ctx, p);
        }
      }

      rafId = requestAnimationFrame(render);
    };

    resize();
    render();
    window.addEventListener('resize', resize);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-[5] h-full w-full ${className}`}
    />
  );
}
