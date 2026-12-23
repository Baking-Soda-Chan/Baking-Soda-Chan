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

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.24, -size * 0.24);
  ctx.lineTo(size, 0);
  ctx.lineTo(size * 0.24, size * 0.24);
  ctx.lineTo(0, size);
  ctx.lineTo(-size * 0.24, size * 0.24);
  ctx.lineTo(-size, 0);
  ctx.lineTo(-size * 0.24, -size * 0.24);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawJellyfish(
  ctx: CanvasRenderingContext2D,
  agent: JellyfishAgent,
  palette: OceanPalette
) {
  const species = palette.variants[agent.id % palette.variants.length] ?? palette;
  const pulse = Math.sin(agent.pulsePhase);
  const stretchX = 1 - pulse * 0.12 + agent.squish * 0.38;
  const stretchY = 1 + pulse * 0.14 - agent.squish * 0.3;
  const r = agent.radius;
  const baseAlpha = 0.56 + agent.depth * 0.42 + agent.excited * 0.24;

  ctx.save();
  ctx.translate(agent.x, agent.y);
  ctx.rotate(agent.angle + Math.PI / 2);

  // 1. Vivid 3-layer pure-vector bioluminescent aura
  const boost = agent.excited * 0.16;
  ctx.fillStyle = `rgba(${species.glowRgb}, ${0.07 + boost * 0.55})`;
  ctx.beginPath();
  ctx.arc(0, 0, r * (2.45 + agent.excited * 0.6), 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(${species.glowRgb}, ${0.12 + boost * 0.75})`;
  ctx.beginPath();
  ctx.arc(0, -r * 0.05, r * (1.72 + agent.excited * 0.4), 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(${species.glowRgb}, ${0.18 + boost})`;
  ctx.beginPath();
  ctx.arc(0, -r * 0.1, r * (1.22 + agent.excited * 0.22), 0, Math.PI * 2);
  ctx.fill();

  // 2. Flowing luminous ribbon tentacles trailing below bell rim
  const tentacleCount = Math.min(6, agent.tentacleCount);
  ctx.lineCap = 'round';
  for (let t = 0; t < tentacleCount; t += 1) {
    const ratio = tentacleCount === 1 ? 0 : t / (tentacleCount - 1) - 0.5;
    const anchorX = ratio * r * 1.35 * stretchX;
    const length = r * (2.05 + (1 - Math.abs(ratio)) * 1.25);
    const waveSpeed = agent.pulsePhase * 1.45 + t * 1.15;
    const amp = r * (0.3 + agent.excited * 0.22);

    const cp1x = anchorX + Math.sin(waveSpeed) * amp;
    const cp1y = r * 0.24 + length * 0.34;
    const midX = anchorX;
    const midY = r * 0.24 + length * 0.56;
    const cp2x = anchorX - Math.sin(waveSpeed + 1.4) * amp * 1.18;
    const cp2y = r * 0.24 + length * 0.78;
    const endX = anchorX + Math.sin(waveSpeed + 2.5) * amp * 0.9;
    const endY = r * 0.24 + length;

    ctx.beginPath();
    ctx.moveTo(anchorX, r * 0.16);
    ctx.quadraticCurveTo(cp1x, cp1y, midX, midY);
    ctx.quadraticCurveTo(cp2x, cp2y, endX, endY);
    ctx.strokeStyle = t % 2 === 0 ? species.tentaclePrimary : species.tentacleSecondary;
    ctx.globalAlpha = Math.min(0.94, baseAlpha * (0.64 + (1 - Math.abs(ratio)) * 0.34));
    ctx.lineWidth = Math.max(1.2, r * (t % 2 === 0 ? 0.075 : 0.055));
    ctx.stroke();
  }

  // 3. Sculpted translucent bioluminescent bell dome
  ctx.scale(stretchX, stretchY);

  ctx.globalAlpha = Math.min(0.95, baseAlpha);
  ctx.fillStyle = agent.excited > 0.35 ? species.bellCore : species.bellMid;
  ctx.beginPath();
  ctx.moveTo(-r, r * 0.2);
  ctx.bezierCurveTo(-r, -r * 1.14, r, -r * 1.14, r, r * 0.2);
  ctx.quadraticCurveTo(r * 0.55, r * 0.44, r * 0.25, r * 0.16);
  ctx.quadraticCurveTo(0, r * 0.42, -r * 0.25, r * 0.16);
  ctx.quadraticCurveTo(-r * 0.55, r * 0.44, -r, r * 0.2);
  ctx.closePath();
  ctx.fill();

  // Inner luminous bell core
  ctx.globalAlpha = Math.min(0.86, 0.5 + agent.excited * 0.36);
  ctx.fillStyle = species.bellCore;
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.34, r * 0.64, r * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glossy starlight crown highlight
  ctx.globalAlpha = Math.min(0.92, 0.52 + agent.excited * 0.4);
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(-r * 0.2, -r * 0.52, r * 0.32, r * 0.14, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Glowing neon rim
  ctx.globalAlpha = Math.min(0.95, 0.58 + agent.excited * 0.38);
  ctx.strokeStyle = species.bellCore;
  ctx.lineWidth = Math.max(1, r * 0.052);
  ctx.stroke();

  ctx.restore();
}

export const JellyfishOceanCanvas = forwardRef<JellyfishOceanHandle, JellyfishOceanCanvasProps>(
  function JellyfishOceanCanvas({ paletteId, onStatsChange }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const stateRef = useRef<OceanState | null>(null);
    const paletteRef = useRef<OceanPalette>(OCEAN_PALETTES[paletteId] ?? OCEAN_PALETTES['starlight-reef']);
    const onStatsChangeRef = useRef(onStatsChange);
    const pointerRef = useRef<PointerState>({
      active: false,
      down: false,
      x: 0,
      y: 0,
    });
    const trailCooldownRef = useRef(0);

    paletteRef.current = OCEAN_PALETTES[paletteId] ?? OCEAN_PALETTES['starlight-reef'];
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
        spawnSparks(s, x, y, 22, 1.35);
        s.ripples.push({
          x,
          y,
          radius: 16,
          maxRadius: 175,
          alpha: 0.85,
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
          const initialCount = w < 640 ? 24 : 38;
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
        if (stateRef.current && now - trailCooldownRef.current > 65) {
          trailCooldownRef.current = now;
          spawnSparks(stateRef.current, event.clientX, event.clientY, 2, 0.42);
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
        const elapsed = now * 0.001;

        const state = stateRef.current;
        const palette = paletteRef.current;
        if (state) {
          stepOceanState(state, dt, pointerRef.current);

          // 1. Vivid multi-stop twilight aurora ocean gradient
          const bg = ctx.createLinearGradient(0, 0, state.width * 0.4, state.height);
          bg.addColorStop(0, palette.bgTop);
          bg.addColorStop(0.5, palette.bgMid);
          bg.addColorStop(1, palette.bgBottom);
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, state.width, state.height);

          // 2. Soft drifting bioluminescent aurora washes (lightweight pure-vector circles)
          const drift1 = Math.sin(elapsed * 0.35) * 45;
          const drift2 = Math.cos(elapsed * 0.28) * 45;
          const maxDim = Math.max(state.width, state.height);

          ctx.fillStyle = `rgba(${palette.auroraPrimaryRgb}, 0.065)`;
          ctx.beginPath();
          ctx.arc(state.width * 0.2 + drift1, state.height * 0.2, maxDim * 0.38, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(${palette.auroraPrimaryRgb}, 0.08)`;
          ctx.beginPath();
          ctx.arc(state.width * 0.2 + drift1, state.height * 0.2, maxDim * 0.22, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(${palette.auroraSecondaryRgb}, 0.07)`;
          ctx.beginPath();
          ctx.arc(state.width * 0.8 + drift2, state.height * 0.72, maxDim * 0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(${palette.auroraSecondaryRgb}, 0.09)`;
          ctx.beginPath();
          ctx.arc(state.width * 0.8 + drift2, state.height * 0.72, maxDim * 0.24, 0, Math.PI * 2);
          ctx.fill();

          // 3. Underwater caustics light rays
          ctx.save();
          ctx.fillStyle = `rgba(${palette.auroraPrimaryRgb}, 0.04)`;
          ctx.beginPath();
          ctx.moveTo(state.width * 0.08 + drift1 * 0.4, 0);
          ctx.lineTo(state.width * 0.24 + drift1 * 0.4, 0);
          ctx.lineTo(state.width * 0.14 + drift1 * 0.4, state.height);
          ctx.lineTo(-state.width * 0.02 + drift1 * 0.4, state.height);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = `rgba(${palette.auroraSecondaryRgb}, 0.045)`;
          ctx.beginPath();
          ctx.moveTo(state.width * 0.68 + drift2 * 0.4, 0);
          ctx.lineTo(state.width * 0.86 + drift2 * 0.4, 0);
          ctx.lineTo(state.width * 0.96 + drift2 * 0.4, state.height);
          ctx.lineTo(state.width * 0.74 + drift2 * 0.4, state.height);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          // 4. Twinkling bioluminescent motes & starlight bubbles
          for (let i = 0; i < state.motes.length; i += 1) {
            const mote = state.motes[i];
            const twinkle = 0.55 + 0.45 * Math.sin(elapsed * 2.4 + mote.driftPhase * 2);
            const color = palette.sparkColors[i % palette.sparkColors.length];
            if (i % 5 === 0) {
              drawFourPointStar(ctx, mote.x, mote.y, mote.radius * 3.1, color, mote.alpha * 1.45 * twinkle);
            } else {
              ctx.beginPath();
              ctx.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
              ctx.fillStyle = color;
              ctx.globalAlpha = Math.min(0.88, mote.alpha * 1.35 * twinkle);
              ctx.fill();
            }
          }
          ctx.globalAlpha = 1;

          // 5. Luminous expanding touch ripples
          for (const ripple of state.ripples) {
            ctx.beginPath();
            ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${palette.auroraPrimaryRgb}, ${Math.max(0, ripple.alpha)})`;
            ctx.lineWidth = 2.1;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(ripple.x, ripple.y, ripple.radius * 0.72, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${palette.auroraSecondaryRgb}, ${Math.max(0, ripple.alpha * 0.7)})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }

          // 6. Multi-color glowing jellyfish sea (sorted back-to-front by depth)
          for (const agent of state.jellyfish) {
            drawJellyfish(ctx, agent, palette);
          }

          // 7. Vibrant 4-point star & orb touch sparks
          for (const spark of state.sparks) {
            const color = palette.sparkColors[spark.colorIndex % palette.sparkColors.length];
            if (spark.colorIndex % 2 === 0) {
              drawFourPointStar(ctx, spark.x, spark.y, spark.size * 2.4, color, spark.alpha);
            } else {
              ctx.beginPath();
              ctx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
              ctx.fillStyle = color;
              ctx.globalAlpha = Math.max(0, spark.alpha);
              ctx.fill();
            }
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
