import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import {
  OCEAN_PALETTES,
  createOceanState,
  interactAtPoint,
  resizeOceanState,
  spawnJellyfishBurst,
  spawnSparks,
  stepOceanState,
  type JellyfishAgent,
  type OceanPalette,
  type OceanPaletteId,
  type OceanState,
  type PointerState,
} from '../lib/jellyfishOcean';

export interface JellyfishOceanHandle {
  summonBurst: (count?: number) => void;
  sparkAt: (x: number, y: number) => void;
}

interface JellyfishOceanCanvasProps {
  paletteId: OceanPaletteId;
  onStatsChange?: (jellyfishCount: number, touchCount: number) => void;
}

function drawJellyfish(
  ctx: CanvasRenderingContext2D,
  agent: JellyfishAgent,
  palette: OceanPalette
) {
  const pulse = Math.sin(agent.pulsePhase);
  const stretchX = 1 - pulse * 0.11 + agent.squish * 0.35;
  const stretchY = 1 + pulse * 0.13 - agent.squish * 0.28;
  const r = agent.radius;
  const baseAlpha = 0.48 + agent.depth * 0.45 + agent.excited * 0.22;

  ctx.save();
  ctx.translate(agent.x, agent.y);
  ctx.rotate(agent.angle + Math.PI / 2);

  // 1. Soft 3-layer pure-vector bioluminescent bloom (silky & zero bitmap scaling overhead)
  const boost = agent.excited * 0.12;
  ctx.fillStyle = `rgba(${palette.glowRgb}, ${0.045 + boost * 0.45})`;
  ctx.beginPath();
  ctx.arc(0, 0, r * (2.25 + agent.excited * 0.5), 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(${palette.glowRgb}, ${0.075 + boost * 0.65})`;
  ctx.beginPath();
  ctx.arc(0, -r * 0.05, r * (1.62 + agent.excited * 0.35), 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(${palette.glowRgb}, ${0.12 + boost})`;
  ctx.beginPath();
  ctx.arc(0, -r * 0.1, r * (1.18 + agent.excited * 0.2), 0, Math.PI * 2);
  ctx.fill();

  // 2. Fluid S-curve tentacles trailing below bell rim
  const tentacleCount = Math.min(5, agent.tentacleCount);
  ctx.lineCap = 'round';
  for (let t = 0; t < tentacleCount; t += 1) {
    const ratio = tentacleCount === 1 ? 0 : t / (tentacleCount - 1) - 0.5;
    const anchorX = ratio * r * 1.3 * stretchX;
    const length = r * (1.9 + (1 - Math.abs(ratio)) * 1.15);
    const waveSpeed = agent.pulsePhase * 1.35 + t * 1.2;
    const amp = r * (0.28 + agent.excited * 0.18);

    const cp1x = anchorX + Math.sin(waveSpeed) * amp;
    const cp1y = r * 0.25 + length * 0.34;
    const midX = anchorX;
    const midY = r * 0.25 + length * 0.55;
    const cp2x = anchorX - Math.sin(waveSpeed + 1.4) * amp * 1.15;
    const cp2y = r * 0.25 + length * 0.78;
    const endX = anchorX + Math.sin(waveSpeed + 2.5) * amp * 0.85;
    const endY = r * 0.25 + length;

    ctx.beginPath();
    ctx.moveTo(anchorX, r * 0.16);
    ctx.quadraticCurveTo(cp1x, cp1y, midX, midY);
    ctx.quadraticCurveTo(cp2x, cp2y, endX, endY);
    ctx.strokeStyle = t % 2 === 0 ? palette.tentaclePrimary : palette.tentacleSecondary;
    ctx.globalAlpha = Math.min(0.88, baseAlpha * (0.58 + (1 - Math.abs(ratio)) * 0.34));
    ctx.lineWidth = Math.max(1.1, r * (t % 2 === 0 ? 0.068 : 0.05));
    ctx.stroke();
  }

  // 3. Sculpted translucent bell dome
  ctx.scale(stretchX, stretchY);

  ctx.globalAlpha = Math.min(0.92, baseAlpha);
  ctx.fillStyle = agent.excited > 0.35 ? palette.bellCore : palette.bellMid;
  ctx.beginPath();
  ctx.moveTo(-r, r * 0.2);
  ctx.bezierCurveTo(-r, -r * 1.12, r, -r * 1.12, r, r * 0.2);
  ctx.quadraticCurveTo(r * 0.55, r * 0.42, r * 0.25, r * 0.16);
  ctx.quadraticCurveTo(0, r * 0.4, -r * 0.25, r * 0.16);
  ctx.quadraticCurveTo(-r * 0.55, r * 0.42, -r, r * 0.2);
  ctx.closePath();
  ctx.fill();

  // Inner luminous bell core
  ctx.globalAlpha = Math.min(0.75, 0.4 + agent.excited * 0.35);
  ctx.fillStyle = palette.bellCore;
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.34, r * 0.62, r * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bright crown highlight
  ctx.globalAlpha = Math.min(0.82, 0.36 + agent.excited * 0.44);
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(-r * 0.18, -r * 0.5, r * 0.3, r * 0.13, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Delicate rim highlight
  ctx.globalAlpha = Math.min(0.85, 0.42 + agent.excited * 0.4);
  ctx.strokeStyle = palette.bellCore;
  ctx.lineWidth = Math.max(0.8, r * 0.045);
  ctx.stroke();

  ctx.restore();
}

export const JellyfishOceanCanvas = forwardRef<JellyfishOceanHandle, JellyfishOceanCanvasProps>(
  function JellyfishOceanCanvas({ paletteId, onStatsChange }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const stateRef = useRef<OceanState | null>(null);
    const paletteRef = useRef<OceanPalette>(OCEAN_PALETTES[paletteId]);
    const onStatsChangeRef = useRef(onStatsChange);
    const pointerRef = useRef<PointerState>({
      active: false,
      down: false,
      x: 0,
      y: 0,
    });
    const trailCooldownRef = useRef(0);

    paletteRef.current = OCEAN_PALETTES[paletteId] ?? OCEAN_PALETTES['kana-red'];
    onStatsChangeRef.current = onStatsChange;

    const notifyStats = () => {
      const s = stateRef.current;
      if (!s) return;
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.dataset.jellyfishCount = String(s.jellyfish.length);
        canvas.dataset.touchCount = String(s.touchCount);
      }
      onStatsChangeRef.current?.(s.jellyfish.length, s.touchCount);
    };

    useImperativeHandle(ref, () => ({
      summonBurst(count = 6) {
        const s = stateRef.current;
        if (!s) return;
        spawnJellyfishBurst(s, count);
        notifyStats();
      },
      sparkAt(x: number, y: number) {
        const s = stateRef.current;
        if (!s) return;
        spawnSparks(s, x, y, 18, 1.3);
        s.ripples.push({
          x,
          y,
          radius: 16,
          maxRadius: 150,
          alpha: 0.7,
        });
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const syncSize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const w = window.innerWidth;
        const h = window.innerHeight;
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        if (!stateRef.current) {
          const initialCount = w < 640 ? 22 : 34;
          stateRef.current = createOceanState(w, h, initialCount);
          notifyStats();
        } else {
          resizeOceanState(stateRef.current, w, h);
        }
      };

      syncSize();
      window.addEventListener('resize', syncSize);

      const isInteractiveUiTarget = (target: EventTarget | null): boolean => {
        if (!(target instanceof Element)) return false;
        return Boolean(
          target.closest('button, a, input, label, select, textarea, [role="dialog"], [data-ui-card="true"]')
        );
      };

      const handlePointerMove = (event: PointerEvent) => {
        pointerRef.current.active = true;
        pointerRef.current.x = event.clientX;
        pointerRef.current.y = event.clientY;

        const now = performance.now();
        if (stateRef.current && now - trailCooldownRef.current > 75) {
          trailCooldownRef.current = now;
          spawnSparks(stateRef.current, event.clientX, event.clientY, 1, 0.35);
        }
      };

      const handlePointerDown = (event: PointerEvent) => {
        if (isInteractiveUiTarget(event.target)) return;
        pointerRef.current.active = true;
        pointerRef.current.down = true;
        pointerRef.current.x = event.clientX;
        pointerRef.current.y = event.clientY;

        if (stateRef.current) {
          interactAtPoint(stateRef.current, event.clientX, event.clientY);
          notifyStats();
        }
      };

      const handlePointerUp = () => {
        pointerRef.current.down = false;
      };

      const handlePointerLeave = () => {
        pointerRef.current.active = false;
        pointerRef.current.down = false;
      };

      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('pointerdown', handlePointerDown);
      window.addEventListener('pointerup', handlePointerUp);
      window.addEventListener('pointercancel', handlePointerUp);
      document.addEventListener('mouseleave', handlePointerLeave);

      let frameId = 0;
      let timeoutId = 0;
      let disposed = false;
      let lastTime = performance.now();

      const renderFrame = (now: number) => {
        if (disposed) return;
        const drawStart = performance.now();
        const dt = (now - lastTime) / 1000;
        lastTime = now;

        const state = stateRef.current;
        const palette = paletteRef.current;
        if (state) {
          stepOceanState(state, dt, pointerRef.current);

          const bg = ctx.createLinearGradient(0, 0, 0, state.height);
          bg.addColorStop(0, palette.bgTop);
          bg.addColorStop(1, palette.bgBottom);
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, state.width, state.height);

          // Ambient drifting ocean motes
          for (const mote of state.motes) {
            ctx.beginPath();
            ctx.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${palette.glowRgb}, ${mote.alpha})`;
            ctx.fill();
          }

          // Expanding touch ripples
          for (const ripple of state.ripples) {
            ctx.beginPath();
            ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${palette.glowRgb}, ${Math.max(0, ripple.alpha)})`;
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }

          // Jellyfish sea (sorted back-to-front by depth)
          for (const agent of state.jellyfish) {
            drawJellyfish(ctx, agent, palette);
          }

          // Glowing touch & trail sparks
          for (const spark of state.sparks) {
            ctx.beginPath();
            ctx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
            ctx.fillStyle = palette.sparkColors[spark.colorIndex % palette.sparkColors.length];
            ctx.globalAlpha = Math.max(0, spark.alpha);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }

        const drawMs = performance.now() - drawStart;
        timeoutId = window.setTimeout(() => {
          if (!disposed) frameId = window.requestAnimationFrame(renderFrame);
        }, Math.max(16, Math.min(40, Math.round(drawMs))));
      };

      frameId = window.requestAnimationFrame(renderFrame);

      return () => {
        disposed = true;
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(timeoutId);
        window.removeEventListener('resize', syncSize);
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerdown', handlePointerDown);
        window.removeEventListener('pointerup', handlePointerUp);
        window.removeEventListener('pointercancel', handlePointerUp);
        document.removeEventListener('mouseleave', handlePointerLeave);
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        data-testid="jellyfish-ocean-canvas"
        data-palette={paletteId}
        aria-label="Interactive bioluminescent sea of jellyfish. Click any jellyfish to poke it or click open water to spawn more."
        className="fixed inset-0 z-0 h-full w-full cursor-crosshair touch-none"
      />
    );
  }
);
