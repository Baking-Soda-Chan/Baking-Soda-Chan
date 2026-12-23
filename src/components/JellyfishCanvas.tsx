import { useId } from 'react';
import {
  JELLYFISH_PALETTES,
  clampSwimDuration,
  type ContributionWeek,
  type PaletteId,
} from '../lib/jellyfish';

interface JellyfishCanvasProps {
  weeks: ContributionWeek[];
  paletteId: PaletteId;
  swimDurationSec: number;
  interactive?: boolean;
  onCellClick?: (weekIndex: number, dayIndex: number) => void;
  testId?: string;
}

export function JellyfishCanvas({
  weeks,
  paletteId,
  swimDurationSec,
  interactive = false,
  onCellClick,
  testId,
}: JellyfishCanvasProps) {
  const uid = useId().replace(/:/g, '');
  const glowId = `glow-${uid}`;
  const bellGradId = `bellGrad-${uid}`;

  const palette = JELLYFISH_PALETTES[paletteId] ?? JELLYFISH_PALETTES['kana-red'];
  const swimDuration = clampSwimDuration(swimDurationSec);

  const cell = 12;
  const gap = 3;
  const pad = 20;
  const step = cell + gap;
  const width = pad * 2 + weeks.length * step;
  const height = pad * 2 + 7 * step;
  const midY = Math.floor(height / 2);
  const [stop0, stop1, stop2] = palette.bellStops;
  const [t0, t1, t2] = palette.tentacles;

  return (
    <div
      className="w-full min-w-0"
      data-testid={testId}
      data-palette={paletteId}
      data-duration={swimDuration}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Animated ${palette.name} contribution jellyfish swimming over a ${weeks.length}-week commit grid`}
        className="block h-auto w-full"
      >
        <defs>
          <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id={bellGradId} cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor={stop0} stopOpacity="0.95" />
            <stop offset="55%" stopColor={stop1} stopOpacity="0.9" />
            <stop offset="100%" stopColor={stop2} stopOpacity="0.85" />
          </radialGradient>
        </defs>

        <rect width="100%" height="100%" rx="8" fill={palette.background} />

        <g>
          {weeks.map((week, weekIndex) =>
            week.contributionDays.map((day, dayIndex) => {
              const color = palette.colors[day.contributionLevel] ?? palette.colors.NONE;
              const rx = pad + weekIndex * step;
              const ry = pad + dayIndex * step;
              const label = `${day.date ?? `Week ${weekIndex + 1} Day ${dayIndex + 1}`}: ${day.contributionLevel.toLowerCase().replace('_', ' ')}`;

              return (
                <rect
                  key={`${weekIndex}-${dayIndex}`}
                  x={rx}
                  y={ry}
                  width={cell}
                  height={cell}
                  rx="2.5"
                  fill={color}
                  onClick={interactive && onCellClick ? () => onCellClick(weekIndex, dayIndex) : undefined}
                  className={
                    interactive
                      ? 'cursor-pointer transition-opacity hover:opacity-80'
                      : undefined
                  }
                >
                  <title>{interactive ? `${label} (click to cycle)` : label}</title>
                </rect>
              );
            })
          )}
        </g>

        <g filter={`url(#${glowId})`} style={{ pointerEvents: 'none' }}>
          <animateMotion
            dur={`${swimDuration}s`}
            repeatCount="indefinite"
            rotate="auto"
            path={`M -40,${midY} Q ${width * 0.25},25 ${width * 0.5},${midY} T ${width + 50},${midY}`}
          />
          <g transform="rotate(90)">
            <path
              d="M -8,4 Q -12,16 -6,28"
              stroke={t0}
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            >
              <animate
                attributeName="d"
                dur="1.8s"
                repeatCount="indefinite"
                values="M -8,4 Q -12,16 -6,28; M -8,4 Q -4,16 -10,28; M -8,4 Q -12,16 -6,28"
              />
            </path>
            <path
              d="M 0,5 Q 4,18 -2,32"
              stroke={t1}
              strokeWidth="2.2"
              fill="none"
              strokeLinecap="round"
            >
              <animate
                attributeName="d"
                dur="1.6s"
                repeatCount="indefinite"
                values="M 0,5 Q 4,18 -2,32; M 0,5 Q -4,18 2,32; M 0,5 Q 4,18 -2,32"
              />
            </path>
            <path
              d="M 8,4 Q 12,16 6,28"
              stroke={t2}
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            >
              <animate
                attributeName="d"
                dur="2s"
                repeatCount="indefinite"
                values="M 8,4 Q 12,16 6,28; M 8,4 Q 4,16 10,28; M 8,4 Q 12,16 6,28"
              />
            </path>
            <path
              d="M -15,4 C -15,-14 15,-14 15,4 C 10,7 5,3 0,6 C -5,3 -10,7 -15,4 Z"
              fill={`url(#${bellGradId})`}
            >
              <animateTransform
                attributeName="transform"
                type="scale"
                dur="1.8s"
                repeatCount="indefinite"
                values="1 1; 1.08 0.92; 1 1"
              />
            </path>
          </g>
        </g>
      </svg>
    </div>
  );
}
