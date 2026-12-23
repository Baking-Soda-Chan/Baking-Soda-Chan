import { Download } from 'lucide-react';
import { PROFILE_INFO } from '../data/profile';

interface TopBarProps {
  onOpenSvgModal: () => void;
  onSummonBurst: () => void;
  onDownloadSvg: () => void;
}

export function TopBar({ onOpenSvgModal, onSummonBurst, onDownloadSvg }: TopBarProps) {
  return (
    <header className="pointer-events-auto sticky top-0 z-30 border-b border-white/8 bg-[#050812]/88">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-[#F0F6FC] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E63946]"
        >
          {PROFILE_INFO.name}
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#C9D1D9]"
        >
          <button
            type="button"
            onClick={onSummonBurst}
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-white cursor-pointer"
          >
            Jellyfish Sea
          </button>
          <a
            href="#kana"
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-white"
          >
            Arima Kana
          </a>
          <button
            type="button"
            onClick={onOpenSvgModal}
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-white cursor-pointer"
          >
            Contribution SVG
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onDownloadSvg}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#E63946] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#D62839] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF758F]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download SVG</span>
          </button>
        </div>
      </div>
    </header>
  );
}
