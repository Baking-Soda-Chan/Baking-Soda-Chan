export type OceanPaletteId = 'starlight-reef' | 'kana-red' | 'ocean-cyan' | 'sakura-glow';

export interface JellyfishSpeciesColors {
  bellCore: string;
  bellMid: string;
  bellEdge: string;
  tentaclePrimary: string;
  tentacleSecondary: string;
  glowRgb: string;
}

export interface OceanPalette {
  id: OceanPaletteId;
  name: string;
  accent: string;
  bellCore: string;
  bellMid: string;
  bellEdge: string;
  tentaclePrimary: string;
  tentacleSecondary: string;
  glowRgb: string;
  sparkColors: string[];
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  auroraPrimaryRgb: string;
  auroraSecondaryRgb: string;
  variants: JellyfishSpeciesColors[];
}

export const OCEAN_PALETTES: Record<OceanPaletteId, OceanPalette> = {
  'starlight-reef': {
    id: 'starlight-reef',
    name: 'Starlight',
    accent: '#FF2E63',
    bellCore: '#FFF0F5',
    bellMid: '#FF2E63',
    bellEdge: '#C9184A',
    tentaclePrimary: '#FFD166',
    tentacleSecondary: '#FF6B9D',
    glowRgb: '255, 46, 99',
    sparkColors: ['#FFD166', '#00F5D4', '#FF6B9D', '#FFFFFF'],
    bgTop: '#071130',
    bgMid: '#120D38',
    bgBottom: '#260829',
    auroraPrimaryRgb: '0, 245, 212',
    auroraSecondaryRgb: '255, 46, 99',
    variants: [
      {
        bellCore: '#FFF0F5',
        bellMid: '#FF2E63',
        bellEdge: '#B51748',
        tentaclePrimary: '#FF8FAB',
        tentacleSecondary: '#FFD166',
        glowRgb: '255, 46, 99',
      },
      {
        bellCore: '#E6FFFF',
        bellMid: '#00F5D4',
        bellEdge: '#0284C7',
        tentaclePrimary: '#72EFDD',
        tentacleSecondary: '#38BDF8',
        glowRgb: '0, 245, 212',
      },
      {
        bellCore: '#FFFBEB',
        bellMid: '#FFB703',
        bellEdge: '#FB5607',
        tentaclePrimary: '#FFD166',
        tentacleSecondary: '#FF8FAB',
        glowRgb: '255, 209, 102',
      },
      {
        bellCore: '#FAF5FF',
        bellMid: '#C77DFF',
        bellEdge: '#7209B7',
        tentaclePrimary: '#E0AAFF',
        tentacleSecondary: '#00F5D4',
        glowRgb: '199, 125, 255',
      },
    ],
  },
  'kana-red': {
    id: 'kana-red',
    name: 'Kana Red',
    accent: '#E63946',
    bellCore: '#FFFFFF',
    bellMid: '#E63946',
    bellEdge: '#C1121F',
    tentaclePrimary: '#FF758F',
    tentacleSecondary: '#E63946',
    glowRgb: '230, 57, 70',
    sparkColors: ['#FFFFFF', '#E63946', '#FF758F', '#C1121F'],
    bgTop: '#0D0D0F',
    bgMid: '#110A0C',
    bgBottom: '#16080B',
    auroraPrimaryRgb: '193, 18, 31',
    auroraSecondaryRgb: '230, 57, 70',
    variants: [
      {
        bellCore: '#FFFFFF',
        bellMid: '#E63946',
        bellEdge: '#C1121F',
        tentaclePrimary: '#FF758F',
        tentacleSecondary: '#E63946',
        glowRgb: '230, 57, 70',
      },
      {
        bellCore: '#FFE5EC',
        bellMid: '#C1121F',
        bellEdge: '#8A1522',
        tentaclePrimary: '#E63946',
        tentacleSecondary: '#FFFFFF',
        glowRgb: '193, 18, 31',
      },
      {
        bellCore: '#FFFFFF',
        bellMid: '#FFD6DE',
        bellEdge: '#E63946',
        tentaclePrimary: '#FFFFFF',
        tentacleSecondary: '#FF758F',
        glowRgb: '255, 255, 255',
      },
    ],
  },
  'ocean-cyan': {
    id: 'ocean-cyan',
    name: 'Ocean Cyan',
    accent: '#00F5D4',
    bellCore: '#E0FFFF',
    bellMid: '#00F5D4',
    bellEdge: '#0284C7',
    tentaclePrimary: '#72EFDD',
    tentacleSecondary: '#38BDF8',
    glowRgb: '0, 245, 212',
    sparkColors: ['#E0FFFF', '#00F5D4', '#38BDF8', '#C77DFF'],
    bgTop: '#041226',
    bgMid: '#06203A',
    bgBottom: '#0A1032',
    auroraPrimaryRgb: '0, 245, 212',
    auroraSecondaryRgb: '56, 189, 248',
    variants: [
      {
        bellCore: '#E6FFFF',
        bellMid: '#00F5D4',
        bellEdge: '#0369A1',
        tentaclePrimary: '#72EFDD',
        tentacleSecondary: '#38BDF8',
        glowRgb: '0, 245, 212',
      },
      {
        bellCore: '#EFF6FF',
        bellMid: '#38BDF8',
        bellEdge: '#4F46E5',
        tentaclePrimary: '#93C5FD',
        tentacleSecondary: '#C77DFF',
        glowRgb: '56, 189, 248',
      },
    ],
  },
  'sakura-glow': {
    id: 'sakura-glow',
    name: 'Sakura',
    accent: '#F472B6',
    bellCore: '#FCE7F3',
    bellMid: '#F472B6',
    bellEdge: '#DB2777',
    tentaclePrimary: '#F9A8D4',
    tentacleSecondary: '#FFD166',
    glowRgb: '244, 114, 182',
    sparkColors: ['#FCE7F3', '#FFD166', '#F472B6', '#C77DFF'],
    bgTop: '#120826',
    bgMid: '#210B32',
    bgBottom: '#2B0C26',
    auroraPrimaryRgb: '244, 114, 182',
    auroraSecondaryRgb: '199, 125, 255',
    variants: [
      {
        bellCore: '#FDF2F8',
        bellMid: '#F472B6',
        bellEdge: '#BE185D',
        tentaclePrimary: '#FBCFE8',
        tentacleSecondary: '#FFD166',
        glowRgb: '244, 114, 182',
      },
      {
        bellCore: '#FAF5FF',
        bellMid: '#C77DFF',
        bellEdge: '#7E22CE',
        tentaclePrimary: '#E9D5FF',
        tentacleSecondary: '#F472B6',
        glowRgb: '199, 125, 255',
      },
    ],
  },
};

export interface JellyfishAgent {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  radius: number;
  depth: number;
  pulsePhase: number;
  pulseSpeed: number;
  wanderPhase: number;
  tentacleCount: number;
  excited: number;
  squish: number;
  hueOffset: number;
}

export interface OceanRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  colorIndex: number;
}

export interface AmbientMote {
  x: number;
  y: number;
  radius: number;
  vy: number;
  driftPhase: number;
  alpha: number;
}

export interface PointerState {
  active: boolean;
  down: boolean;
  x: number;
  y: number;
}

export interface OceanState {
  width: number;
  height: number;
  nextId: number;
  jellyfish: JellyfishAgent[];
  ripples: OceanRipple[];
  sparks: SparkParticle[];
  motes: AmbientMote[];
  touchCount: number;
}

export interface InteractionResult {
  hit: boolean;
  jellyfishId: number | null;
  spawned: boolean;
}

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createJellyfishAgent(
  id: number,
  x: number,
  y: number,
  rand: () => number,
  depthOverride?: number
): JellyfishAgent {
  const depth = depthOverride ?? 0.35 + rand() * 0.65;
  const radius = 14 + depth * 24 + rand() * 6;
  const angle = -Math.PI / 2 + (rand() - 0.5) * Math.PI * 1.4;
  const baseSpeed = (16 + rand() * 24) * (0.55 + depth * 0.55);

  return {
    id,
    x,
    y,
    vx: Math.cos(angle) * baseSpeed,
    vy: Math.sin(angle) * baseSpeed,
    angle,
    radius,
    depth,
    pulsePhase: rand() * Math.PI * 2,
    pulseSpeed: 1.7 + rand() * 1.2,
    wanderPhase: rand() * Math.PI * 2,
    tentacleCount: 5 + Math.floor(rand() * 3),
    excited: 0,
    squish: 0,
    hueOffset: (rand() - 0.5) * 14,
  };
}

export function createOceanState(
  width: number,
  height: number,
  count = 32,
  seed = 2026
): OceanState {
  const safeW = Math.max(320, width);
  const safeH = Math.max(320, height);
  const rand = createRng(seed);

  const jellyfish: JellyfishAgent[] = [];
  for (let i = 0; i < count; i += 1) {
    const x = rand() * safeW;
    const y = rand() * safeH;
    jellyfish.push(createJellyfishAgent(i + 1, x, y, rand));
  }

  // Keep back-to-front ordering for crisp parallax layering
  jellyfish.sort((a, b) => a.depth - b.depth);

  const motes: AmbientMote[] = [];
  const moteCount = Math.min(70, Math.max(28, Math.floor((safeW * safeH) / 24000)));
  for (let i = 0; i < moteCount; i += 1) {
    motes.push({
      x: rand() * safeW,
      y: rand() * safeH,
      radius: 0.8 + rand() * 1.8,
      vy: -(4 + rand() * 10),
      driftPhase: rand() * Math.PI * 2,
      alpha: 0.14 + rand() * 0.35,
    });
  }

  return {
    width: safeW,
    height: safeH,
    nextId: count + 1,
    jellyfish,
    ripples: [],
    sparks: [],
    motes,
    touchCount: 0,
  };
}

export function resizeOceanState(state: OceanState, width: number, height: number): void {
  state.width = Math.max(320, width);
  state.height = Math.max(320, height);
}

export function spawnSparks(
  state: OceanState,
  x: number,
  y: number,
  count: number,
  speedScale = 1,
  rand: () => number = Math.random
): void {
  for (let i = 0; i < count; i += 1) {
    const angle = rand() * Math.PI * 2;
    const speed = (28 + rand() * 95) * speedScale;
    state.sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 12,
      size: 1.8 + rand() * 3.2,
      alpha: 0.95,
      decay: 0.85 + rand() * 0.75,
      colorIndex: Math.floor(rand() * 4),
    });
  }

  if (state.sparks.length > 260) {
    state.sparks.splice(0, state.sparks.length - 260);
  }
}

export function interactAtPoint(
  state: OceanState,
  x: number,
  y: number,
  maxJellyfish = 58,
  rand: () => number = Math.random
): InteractionResult {
  // Search front-to-back so tapping overlapping jellyfish hits the nearest foreground one
  let hitAgent: JellyfishAgent | null = null;
  let bestDist = Infinity;

  for (let i = state.jellyfish.length - 1; i >= 0; i -= 1) {
    const agent = state.jellyfish[i];
    const dx = agent.x - x;
    const dy = agent.y - y;
    const dist = Math.hypot(dx, dy);
    const hitRadius = agent.radius * 1.7;

    if (dist <= hitRadius && dist < bestDist) {
      hitAgent = agent;
      bestDist = dist;
    }
  }

  state.ripples.push({
    x,
    y,
    radius: hitAgent ? hitAgent.radius * 0.6 : 10,
    maxRadius: hitAgent ? hitAgent.radius * 3.6 + 48 : 110,
    alpha: hitAgent ? 0.8 : 0.55,
  });

  if (hitAgent) {
    const awayAngle =
      bestDist > 2
        ? Math.atan2(hitAgent.y - y, hitAgent.x - x)
        : -Math.PI / 2 + (rand() - 0.5) * 1.2;
    const burstSpeed = 165 + hitAgent.depth * 85;

    hitAgent.vx = Math.cos(awayAngle) * burstSpeed;
    hitAgent.vy = Math.sin(awayAngle) * burstSpeed;
    hitAgent.angle = awayAngle;
    hitAgent.excited = 1;
    hitAgent.squish = 0.45;
    hitAgent.pulsePhase = 0;

    state.touchCount += 1;
    spawnSparks(state, hitAgent.x, hitAgent.y, 16, 1.2, rand);

    return {
      hit: true,
      jellyfishId: hitAgent.id,
      spawned: false,
    };
  }

  // Open water tap: gentle shockwave on nearby jellyfish + spawn a playful new jellyfish
  for (const agent of state.jellyfish) {
    const dx = agent.x - x;
    const dy = agent.y - y;
    const dist = Math.hypot(dx, dy);
    if (dist > 1 && dist < 190) {
      const push = ((190 - dist) / 190) * 85;
      agent.vx += (dx / dist) * push;
      agent.vy += (dy / dist) * push;
      agent.excited = Math.max(agent.excited, 0.45);
    }
  }

  spawnSparks(state, x, y, 8, 0.75, rand);

  if (state.jellyfish.length < maxJellyfish) {
    const spawnedAgent = createJellyfishAgent(
      state.nextId++,
      x,
      y,
      rand,
      0.55 + rand() * 0.45
    );
    spawnedAgent.excited = 0.85;
    spawnedAgent.squish = 0.32;
    state.jellyfish.push(spawnedAgent);
    state.jellyfish.sort((a, b) => a.depth - b.depth);
    return {
      hit: false,
      jellyfishId: spawnedAgent.id,
      spawned: true,
    };
  }

  return {
    hit: false,
    jellyfishId: null,
    spawned: false,
  };
}

export function spawnJellyfishBurst(
  state: OceanState,
  count = 6,
  maxJellyfish = 58,
  rand: () => number = Math.random
): number {
  let added = 0;
  for (let i = 0; i < count; i += 1) {
    if (state.jellyfish.length >= maxJellyfish) break;
    const x = state.width * (0.12 + rand() * 0.76);
    const y = state.height * (0.18 + rand() * 0.68);
    const agent = createJellyfishAgent(state.nextId++, x, y, rand, 0.5 + rand() * 0.5);
    agent.excited = 0.9;
    agent.squish = 0.35;
    state.jellyfish.push(agent);
    spawnSparks(state, x, y, 8, 0.9, rand);
    state.ripples.push({
      x,
      y,
      radius: 8,
      maxRadius: 85,
      alpha: 0.5,
    });
    added += 1;
  }

  if (added > 0) {
    state.jellyfish.sort((a, b) => a.depth - b.depth);
  }
  return added;
}

export function stepOceanState(
  state: OceanState,
  rawDt: number,
  pointer: PointerState,
  rand: () => number = Math.random
): void {
  const dt = Math.min(0.05, Math.max(0.001, rawDt));

  for (const agent of state.jellyfish) {
    // Organic rhythmic propulsion pulse
    const speedBoost = 1 + agent.excited * 1.4;
    agent.pulsePhase += agent.pulseSpeed * speedBoost * dt;
    agent.wanderPhase += (0.45 + agent.depth * 0.35) * dt;

    const pulseWave = Math.sin(agent.pulsePhase);
    const thrust = Math.max(0, pulseWave) * (24 + agent.depth * 22);

    // Gentle meandering current steering
    const steerAngle = agent.angle + Math.sin(agent.wanderPhase) * 0.65 * dt;
    agent.vx += Math.cos(steerAngle) * thrust * dt;
    agent.vy += Math.sin(steerAngle) * thrust * dt - 4.5 * dt;

    // Interactive pointer wake / swirl
    if (pointer.active) {
      const dx = agent.x - pointer.x;
      const dy = agent.y - pointer.y;
      const dist = Math.hypot(dx, dy);
      const influenceRadius = pointer.down ? 240 : 155;

      if (dist > 4 && dist < influenceRadius) {
        const falloff = (influenceRadius - dist) / influenceRadius;
        if (pointer.down) {
          // Holding pointer gently draws jellyfish in a luminous spiral
          const attract = falloff * 120 * dt;
          const swirlX = -dy / dist;
          const swirlY = dx / dist;
          agent.vx += ((-dx / dist) * attract + swirlX * attract * 0.55);
          agent.vy += ((-dy / dist) * attract + swirlY * attract * 0.55);
          agent.excited = Math.max(agent.excited, falloff * 0.7);
        } else {
          // Hovering creates a subtle parting water wake
          const repel = falloff * 95 * dt;
          agent.vx += (dx / dist) * repel;
          agent.vy += (dy / dist) * repel;
          agent.excited = Math.max(agent.excited, falloff * 0.38);
        }
      }
    }

    // Fluid water drag
    const drag = Math.pow(0.28, dt);
    agent.vx *= drag;
    agent.vy *= drag;

    // Ensure a gentle minimum drift so jellyfish never stall completely
    const speed = Math.hypot(agent.vx, agent.vy);
    const minSpeed = 12 + agent.depth * 10;
    if (speed < minSpeed) {
      const dir = speed > 0.1 ? Math.atan2(agent.vy, agent.vx) : agent.angle;
      agent.vx = Math.cos(dir) * minSpeed;
      agent.vy = Math.sin(dir) * minSpeed;
    }

    // Smoothly align bell orientation toward velocity
    const targetAngle = Math.atan2(agent.vy, agent.vx);
    let diff = targetAngle - agent.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    agent.angle += diff * Math.min(1, dt * 4.5);

    agent.x += agent.vx * dt;
    agent.y += agent.vy * dt;

    // Soft wrap around viewport edges so the sea stays endlessly alive
    const margin = agent.radius * 2.6 + 30;
    if (agent.x < -margin) agent.x = state.width + margin;
    if (agent.x > state.width + margin) agent.x = -margin;
    if (agent.y < -margin) agent.y = state.height + margin;
    if (agent.y > state.height + margin) agent.y = -margin;

    // Smooth decay for excitement glow & tap squish
    agent.excited = Math.max(0, agent.excited - dt * 0.75);
    agent.squish = Math.max(0, agent.squish - dt * 1.9);
  }

  // Ambient dust motes rising gently
  for (const mote of state.motes) {
    mote.driftPhase += dt * 0.8;
    mote.x += Math.sin(mote.driftPhase) * 8 * dt;
    mote.y += mote.vy * dt;
    if (mote.y < -10) {
      mote.y = state.height + 10;
      mote.x = rand() * state.width;
    }
  }

  // Ripples expand and fade
  for (let i = state.ripples.length - 1; i >= 0; i -= 1) {
    const ripple = state.ripples[i];
    ripple.radius += (ripple.maxRadius - ripple.radius) * Math.min(1, dt * 4.2) + 32 * dt;
    ripple.alpha -= dt * 1.15;
    if (ripple.alpha <= 0.01 || ripple.radius >= ripple.maxRadius) {
      state.ripples.splice(i, 1);
    }
  }

  // Sparks drift and fade
  for (let i = state.sparks.length - 1; i >= 0; i -= 1) {
    const spark = state.sparks[i];
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
    spark.vx *= Math.pow(0.2, dt);
    spark.vy *= Math.pow(0.2, dt);
    spark.alpha -= spark.decay * dt;
    if (spark.alpha <= 0.02) {
      state.sparks.splice(i, 1);
    }
  }
}
