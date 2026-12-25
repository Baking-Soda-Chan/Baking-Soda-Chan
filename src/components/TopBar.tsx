import { Check, Code2, Copy, Sparkles } from 'lucide-react';
import { PROFILE_INFO } from '../data/profile';

interface TopBarProps {
  copiedReadme: boolean;
  onCopyReadme: () => void;
  onOpenSvgModal: () => void;
  onSummonBurst: () => void;
}

export function TopBar({
  copiedReadme,
  onCopyReadme,
  onOpenSvgModal,
  onSummonBurst,
}: TopBarProps) {
  return (
    <header
      data-ui-card="true"
      className="sticky top-0 z-30 border-b border-[#E63946]/25 bg-[#0D0D0F]/92"
    >
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-5 sm:px-6">
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 font-display text-sm font-bold tracking-[0.22em] text-white uppercase whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E63946]"
        >
          <span className="h-2 w-2 rotate-45 bg-[#E63946]" aria-hidden="true" />
          <span>{PROFILE_INFO.name}</span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-xs font-semibold tracking-[0.18em] text-[#A1A1AA] uppercase"
        >
          <a href="#stack" className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-white">
            Stack
          </a>
          <a href="#work" className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-white">
            Work
          </a>
          <a href="#analytics" className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-white">
            Analytics
          </a>
          <a href="#contact" className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-white">
            Contact
          </a>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onSummonBurst}
            data-testid="summon-jellyfish-btn"
            className="hidden sm:inline-flex min-h-9 items-center gap-1.5 rounded border border-[#E63946]/45 bg-[#150A0C] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:border-[#E63946] hover:bg-[#230C10] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#E63946]" aria-hidden="true" />
            <span>Summon</span>
          </button>

          <button
            type="button"
            onClick={onOpenSvgModal}
            className="inline-flex min-h-9 items-center gap-1.5 rounded border border-white/15 bg-transparent px-2.5 sm:px-3 py-1.5 text-xs font-medium text-[#D4D4D8] transition-colors hover:border-[#E63946]/60 hover:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946]"
          >
            <Code2 className="h-3.5 w-3.5 text-[#E63946]" aria-hidden="true" />
            <span>SVG</span>
          </button>

          <button
            type="button"
            onClick={onCopyReadme}
            className="inline-flex min-h-9 items-center gap-1.5 rounded bg-[#E63946] px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#C1121F] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {copiedReadme ? (
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copiedReadme ? 'Copied' : 'Copy README'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
