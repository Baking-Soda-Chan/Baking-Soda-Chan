import { useState, type FormEvent } from 'react';
import { Check, Copy, Download, RefreshCw, X } from 'lucide-react';
import {
  JELLYFISH_PALETTES,
  type ContributionWeek,
  type PaletteId,
} from '../lib/jellyfish';
import { JellyfishCanvas } from './JellyfishCanvas';

interface SvgExportModalProps {
  open: boolean;
  username: string;
  weeks: ContributionWeek[];
  paletteId: PaletteId;
  swimDurationSec: number;
  loading: boolean;
  svgString: string;
  onClose: () => void;
  onGenerateUser: (nextUsername: string) => void;
  onPaletteChange: (next: PaletteId) => void;
  onSwimDurationChange: (next: number) => void;
  onRandomize: () => void;
  onCellClick: (weekIndex: number, dayIndex: number) => void;
  onDownloadSvg: () => void;
}

const PALETTE_LIST = Object.values(JELLYFISH_PALETTES);

export function SvgExportModal({
  open,
  username,
  weeks,
  paletteId,
  swimDurationSec,
  loading,
  svgString,
  onClose,
  onGenerateUser,
  onPaletteChange,
  onSwimDurationChange,
  onRandomize,
  onCellClick,
  onDownloadSvg,
}: SvgExportModalProps) {
  const [inputUsername, setInputUsername] = useState(username);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = inputUsername.trim().replace(/^@+/, '');
    if (!cleaned) {
      setValidationError('Enter a GitHub username.');
      return;
    }
    if (!/^[a-zA-Z0-9-]+$/.test(cleaned) || cleaned.length > 39) {
      setValidationError('Use letters, numbers, or hyphens only.');
      return;
    }
    setValidationError(null);
    onGenerateUser(cleaned);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(svgString);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="svg-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl rounded-2xl border border-[#30363D] bg-[#0D1117] p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-[#21262D] pb-4">
          <h2 id="svg-modal-title" className="font-display text-lg font-semibold text-[#F0F6FC]">
            Contribution Jellyfish SVG
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Contribution SVG modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-[#8B949E] transition-colors hover:border-white/25 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-12">
          <form onSubmit={handleSubmit} className="min-w-0 sm:col-span-6" noValidate>
            <label htmlFor="modal-github-user" className="block text-xs font-medium text-[#8B949E]">
              GitHub Username
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="modal-github-user"
                type="text"
                value={inputUsername}
                onChange={(e) => {
                  setInputUsername(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="Baking-Soda-Chan"
                className="min-h-10 w-full rounded-lg border border-[#30363D] bg-[#161B22] px-3 py-2 font-mono text-sm text-[#F0F6FC] focus-visible:border-[#E63946] focus-visible:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="min-h-10 rounded-lg bg-[#E63946] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#D62839] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {loading ? '...' : 'Load'}
              </button>
            </div>
            {validationError && (
              <p role="alert" className="mt-1.5 text-xs text-[#FF758F]">
                {validationError}
              </p>
            )}
          </form>

          <div className="min-w-0 sm:col-span-6">
            <div className="flex items-center justify-between text-xs font-medium text-[#8B949E]">
              <label htmlFor="modal-swim-speed">Swim Speed</label>
              <span className="font-mono tabular-nums text-[#F0F6FC]">{swimDurationSec}s</span>
            </div>
            <input
              id="modal-swim-speed"
              type="range"
              min={8}
              max={28}
              value={swimDurationSec}
              onChange={(e) => onSwimDurationChange(Number(e.target.value))}
              className="mt-3 w-full accent-[#E63946] cursor-pointer"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {PALETTE_LIST.map((item) => {
              const selected = item.id === paletteId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onPaletteChange(item.id)}
                  aria-pressed={selected}
                  className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-[#21262D] text-[#F0F6FC]'
                      : 'text-[#8B949E] hover:text-[#F0F6FC]'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-xs"
                    style={{ backgroundColor: item.accent }}
                    aria-hidden="true"
                  />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onRandomize}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-[#30363D] px-2.5 py-1 text-xs text-[#C9D1D9] hover:border-[#484F58] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Randomize</span>
          </button>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-[#21262D] bg-[#0D1117]">
          <JellyfishCanvas
            weeks={weeks}
            paletteId={paletteId}
            swimDurationSec={swimDurationSec}
            interactive
            onCellClick={onCellClick}
            testId="modal-svg-canvas"
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <a
            href={`/api/jellyfish.svg?username=${encodeURIComponent(username)}&palette=${encodeURIComponent(paletteId)}&duration=${swimDurationSec}`}
            target="_blank"
            rel="noreferrer"
            className="font-mono text-xs text-[#8B949E] hover:text-[#FF758F]"
          >
            /api/jellyfish.svg?username={username}
          </a>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#30363D] bg-[#161B22] px-3.5 py-2 text-sm font-medium text-[#E6EDF3] hover:border-[#484F58] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <Check className="h-4 w-4 text-[#3FB950]" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy SVG'}</span>
            </button>

            <button
              type="button"
              onClick={onDownloadSvg}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#E63946] px-4 py-2 text-sm font-semibold text-white hover:bg-[#D62839] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download SVG</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
