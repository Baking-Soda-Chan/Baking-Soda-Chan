export type ContributionLevel =
  | 'NONE'
  | 'FIRST_QUARTILE'
  | 'SECOND_QUARTILE'
  | 'THIRD_QUARTILE'
  | 'FOURTH_QUARTILE';

export interface ContributionDay {
  contributionLevel: ContributionLevel;
  date?: string;
  count?: number;
}

export interface ContributionWeek {
  contributionDays: ContributionDay[];
}

export type ActivityDensity = 'light' | 'balanced' | 'heavy';

export type PaletteId = 'kana-red' | 'github-emerald' | 'ocean-biolum' | 'fpga-amber';

export interface JellyfishPalette {
  id: PaletteId;
  name: string;
  description: string;
  background: string;
  colors: Record<ContributionLevel, string>;
  bellStops: [string, string, string];
  tentacles: [string, string, string];
  accent: string;
}

export const CONTRIBUTION_LEVELS: readonly ContributionLevel[] = [
  'NONE',
  'FIRST_QUARTILE',
  'SECOND_QUARTILE',
  'THIRD_QUARTILE',
  'FOURTH_QUARTILE',
] as const;

export const JELLYFISH_PALETTES: Record<PaletteId, JellyfishPalette> = {
  'kana-red': {
    id: 'kana-red',
    name: 'Kana Red',
    description: 'Original crimson palette from generate_jellyfish.py',
    background: '#0d1117',
    colors: {
      NONE: '#161b22',
      FIRST_QUARTILE: '#4a151b',
      SECOND_QUARTILE: '#801b26',
      THIRD_QUARTILE: '#b32432',
      FOURTH_QUARTILE: '#e63946',
    },
    bellStops: ['#ffccd5', '#ff4d6d', '#e63946'],
    tentacles: ['#ff758f', '#ff4d6d', '#ff758f'],
    accent: '#e63946',
  },
  'github-emerald': {
    id: 'github-emerald',
    name: 'GitHub Emerald',
    description: 'Classic GitHub dark contribution green',
    background: '#0d1117',
    colors: {
      NONE: '#161b22',
      FIRST_QUARTILE: '#0e4429',
      SECOND_QUARTILE: '#006d32',
      THIRD_QUARTILE: '#26a641',
      FOURTH_QUARTILE: '#39d353',
    },
    bellStops: ['#d3f9d8', '#40c057', '#2b8a3e'],
    tentacles: ['#69db7c', '#39d353', '#69db7c'],
    accent: '#39d353',
  },
  'ocean-biolum': {
    id: 'ocean-biolum',
    name: 'Ocean Cyan',
    description: 'Pelagic cyan glow over midnight slate',
    background: '#0d1117',
    colors: {
      NONE: '#161b22',
      FIRST_QUARTILE: '#0c2d48',
      SECOND_QUARTILE: '#145374',
      THIRD_QUARTILE: '#1e81b0',
      FOURTH_QUARTILE: '#38bdf8',
    },
    bellStops: ['#e0f2fe', '#38bdf8', '#0284c7'],
    tentacles: ['#7dd3fc', '#38bdf8', '#7dd3fc'],
    accent: '#38bdf8',
  },
  'fpga-amber': {
    id: 'fpga-amber',
    name: 'FPGA Amber',
    description: 'Logic analyzer phosphor amber trace',
    background: '#0d1117',
    colors: {
      NONE: '#161b22',
      FIRST_QUARTILE: '#45230b',
      SECOND_QUARTILE: '#7c3a0f',
      THIRD_QUARTILE: '#b45309',
      FOURTH_QUARTILE: '#f59e0b',
    },
    bellStops: ['#fef3c7', '#fbbf24', '#d97706'],
    tentacles: ['#fcd34d', '#f59e0b', '#fcd34d'],
    accent: '#f59e0b',
  },
};

export interface BuildSvgOptions {
  paletteId?: PaletteId;
  swimDurationSec?: number;
  glowIntensity?: number;
}

export interface ContributionStats {
  totalEstimatedCommits: number;
  activeDays: number;
  totalDays: number;
  longestStreak: number;
  currentStreak: number;
  levelCounts: Record<ContributionLevel, number>;
}

const LEVEL_COMMIT_ESTIMATE: Record<ContributionLevel, number> = {
  NONE: 0,
  FIRST_QUARTILE: 2,
  SECOND_QUARTILE: 5,
  THIRD_QUARTILE: 9,
  FOURTH_QUARTILE: 14,
};

export function sanitizeUsername(raw: string | undefined | null): string {
  const trimmed = (raw ?? '').trim().replace(/^@+/, '');
  const cleaned = trimmed.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 39);
  return cleaned || 'Baking-Soda-Chan';
}

export function isValidPaletteId(value: string | undefined | null): value is PaletteId {
  return Boolean(value && value in JELLYFISH_PALETTES);
}

export function isValidDensity(value: string | undefined | null): value is ActivityDensity {
  return value === 'light' || value === 'balanced' || value === 'heavy';
}

export function clampSwimDuration(seconds: number): number {
  if (!Number.isFinite(seconds)) return 16;
  return Math.min(28, Math.max(8, Math.round(seconds)));
}

export function cycleContributionLevel(current: ContributionLevel): ContributionLevel {
  const index = CONTRIBUTION_LEVELS.indexOf(current);
  return CONTRIBUTION_LEVELS[(index + 1) % CONTRIBUTION_LEVELS.length];
}

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createPrng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateDeterministicWeeks(
  username: string,
  density: ActivityDensity = 'balanced',
  salt = 0,
  weekCount = 52
): ContributionWeek[] {
  const cleanUser = sanitizeUsername(username);
  const rand = createPrng(hashSeed(`${cleanUser.toLowerCase()}:${density}:${salt}`));

  const densityBias =
    density === 'light' ? -0.18 : density === 'heavy' ? 0.2 : 0;

  const today = new Date('2026-12-22T00:00:00Z');
  const totalDays = weekCount * 7;
  const startMs = today.getTime() - (totalDays - 1) * 86_400_000;

  const weeks: ContributionWeek[] = [];
  let sprintEnergy = 0.5;

  for (let w = 0; w < weekCount; w += 1) {
    // Smooth week-to-week firmware/FPGA sprint wave
    sprintEnergy = Math.max(0.15, Math.min(0.95, sprintEnergy + (rand() - 0.48) * 0.35));
    const days: ContributionDay[] = [];

    for (let d = 0; d < 7; d += 1) {
      const dayIndex = w * 7 + d;
      const dateStr = new Date(startMs + dayIndex * 86_400_000).toISOString().slice(0, 10);
      const isWeekend = d === 0 || d === 6;
      const weekdayBoost = isWeekend ? -0.16 : 0.1;
      const score = rand() * 0.72 + sprintEnergy * 0.45 + weekdayBoost + densityBias;

      let contributionLevel: ContributionLevel = 'NONE';
      if (score > 1.02) {
        contributionLevel = 'FOURTH_QUARTILE';
      } else if (score > 0.84) {
        contributionLevel = 'THIRD_QUARTILE';
      } else if (score > 0.65) {
        contributionLevel = 'SECOND_QUARTILE';
      } else if (score > 0.48) {
        contributionLevel = 'FIRST_QUARTILE';
      }

      days.push({
        contributionLevel,
        date: dateStr,
        count: LEVEL_COMMIT_ESTIMATE[contributionLevel],
      });
    }

    weeks.push({ contributionDays: days });
  }

  return weeks;
}

export function calculateContributionStats(weeks: ContributionWeek[]): ContributionStats {
  const levelCounts: Record<ContributionLevel, number> = {
    NONE: 0,
    FIRST_QUARTILE: 0,
    SECOND_QUARTILE: 0,
    THIRD_QUARTILE: 0,
    FOURTH_QUARTILE: 0,
  };

  let totalEstimatedCommits = 0;
  let activeDays = 0;
  let totalDays = 0;
  let longestStreak = 0;
  let runningStreak = 0;

  for (const week of weeks) {
    for (const day of week.contributionDays) {
      const level = day.contributionLevel in levelCounts ? day.contributionLevel : 'NONE';
      levelCounts[level] += 1;
      totalDays += 1;

      const commits =
        typeof day.count === 'number' ? day.count : LEVEL_COMMIT_ESTIMATE[level];
      totalEstimatedCommits += commits;

      if (level !== 'NONE') {
        activeDays += 1;
        runningStreak += 1;
        if (runningStreak > longestStreak) {
          longestStreak = runningStreak;
        }
      } else {
        runningStreak = 0;
      }
    }
  }

  return {
    totalEstimatedCommits,
    activeDays,
    totalDays,
    longestStreak,
    currentStreak: runningStreak,
    levelCounts,
  };
}

export function buildJellyfishSvg(
  weeks: ContributionWeek[],
  options: BuildSvgOptions = {}
): string {
  const palette = JELLYFISH_PALETTES[options.paletteId ?? 'kana-red'] ?? JELLYFISH_PALETTES['kana-red'];
  const swimDuration = clampSwimDuration(options.swimDurationSec ?? 16);
  const glowStd = Number.isFinite(options.glowIntensity)
    ? Math.min(6, Math.max(1, Number(options.glowIntensity)))
    : 3.5;

  const cell = 12;
  const gap = 3;
  const pad = 20;
  const step = cell + gap;
  const width = pad * 2 + weeks.length * step;
  const height = pad * 2 + 7 * step;
  const midY = Math.floor(height / 2);

  const rects: string[] = [];
  weeks.forEach((week, x) => {
    week.contributionDays.forEach((day, y) => {
      const color = palette.colors[day.contributionLevel] ?? palette.colors.NONE;
      const rx = pad + x * step;
      const ry = pad + y * step;
      rects.push(
        `<rect x="${rx}" y="${ry}" width="${cell}" height="${cell}" rx="2.5" fill="${color}" />`
      );
    });
  });

  const gridSvg = rects.join('\n    ');
  const [stop0, stop1, stop2] = palette.bellStops;
  const [t0, t1, t2] = palette.tentacles;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="${glowStd}" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <radialGradient id="bellGrad" cx="50%" cy="35%" r="65%">
      <stop offset="0%" stop-color="${stop0}" stop-opacity="0.95" />
      <stop offset="55%" stop-color="${stop1}" stop-opacity="0.9" />
      <stop offset="100%" stop-color="${stop2}" stop-opacity="0.85" />
    </radialGradient>
  </defs>

  <!-- GitHub Dark Canvas -->
  <rect width="100%" height="100%" rx="8" fill="${palette.background}" />

  <!-- Contribution Calendar Grid -->
  <g>
    ${gridSvg}
  </g>

  <!-- Animated Bioluminescent Jellyfish -->
  <g filter="url(#glow)">
    <animateMotion dur="${swimDuration}s" repeatCount="indefinite" rotate="auto"
      path="M -40,${midY} Q ${width * 0.25},25 ${width * 0.5},${midY} T ${width + 50},${midY}" />
    <g transform="rotate(90)">
      <path d="M -8,4 Q -12,16 -6,28" stroke="${t0}" stroke-width="2" fill="none" stroke-linecap="round">
        <animate attributeName="d" dur="1.8s" repeatCount="indefinite"
          values="M -8,4 Q -12,16 -6,28; M -8,4 Q -4,16 -10,28; M -8,4 Q -12,16 -6,28" />
      </path>
      <path d="M 0,5 Q 4,18 -2,32" stroke="${t1}" stroke-width="2.2" fill="none" stroke-linecap="round">
        <animate attributeName="d" dur="1.6s" repeatCount="indefinite"
          values="M 0,5 Q 4,18 -2,32; M 0,5 Q -4,18 2,32; M 0,5 Q 4,18 -2,32" />
      </path>
      <path d="M 8,4 Q 12,16 6,28" stroke="${t2}" stroke-width="2" fill="none" stroke-linecap="round">
        <animate attributeName="d" dur="2s" repeatCount="indefinite"
          values="M 8,4 Q 12,16 6,28; M 8,4 Q 4,16 10,28; M 8,4 Q 12,16 6,28" />
      </path>
      <path d="M -15,4 C -15,-14 15,-14 15,4 C 10,7 5,3 0,6 C -5,3 -10,7 -15,4 Z" fill="url(#bellGrad)">
        <animateTransform attributeName="transform" type="scale" dur="1.8s" repeatCount="indefinite"
          values="1 1; 1.08 0.92; 1 1" />
      </path>
    </g>
  </g>
</svg>`;
}
