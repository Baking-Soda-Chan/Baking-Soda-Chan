import { useEffect, useRef, useState, type ChangeEvent, type MouseEvent } from 'react';
import { ImagePlus, Pause, Play, Sparkles } from 'lucide-react';
import type { KanaSlide } from '../data/profile';

interface KanaShowcaseProps {
  slides: KanaSlide[];
  onAddCustomFiles: (files: FileList) => void;
  onPoke: (clientX: number, clientY: number) => void;
}

export function KanaShowcase({ slides, onAddCustomFiles, onPoke }: KanaShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [poking, setPoking] = useState(false);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const safeIndex = activeIndex < slides.length ? activeIndex : 0;
  const activeSlide = slides[safeIndex];

  useEffect(() => {
    if (!autoPlay || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [autoPlay, slides.length]);

  const handleFrameClick = (event: MouseEvent<HTMLButtonElement>) => {
    setPoking(true);
    onPoke(event.clientX, event.clientY);
    window.setTimeout(() => setPoking(false), 340);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      const nextIndex = slides.length;
      onAddCustomFiles(event.target.files);
      setActiveIndex(nextIndex);
      event.target.value = '';
    }
  };

  return (
    <div
      id="kana"
      data-ui-card="true"
      className="pointer-events-auto w-full max-w-[420px] rounded-2xl border border-white/12 bg-[#0B101D]/88 p-3.5"
    >
      <button
        type="button"
        onClick={handleFrameClick}
        aria-label={`Interact with ${activeSlide.title}`}
        className={`group relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#0D1117] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946] ${
          poking ? 'kana-poke-active' : ''
        }`}
      >
        {brokenIds[activeSlide.id] ? (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#2B0C16] via-[#0D1117] to-[#130C1E] p-6 text-center">
            <Sparkles className="h-8 w-8 text-[#FF6B78]" aria-hidden="true" />
            <p className="mt-2 font-display text-base font-semibold text-[#F0F6FC]">
              {activeSlide.caption}
            </p>
          </div>
        ) : (
          <img
            key={activeSlide.id}
            src={activeSlide.src}
            alt={activeSlide.title}
            referrerPolicy="no-referrer"
            onError={() =>
              setBrokenIds((prev) => ({
                ...prev,
                [activeSlide.id]: true,
              }))
            }
            className={`h-full w-full object-cover transition-transform duration-500 ${
              activeSlide.isCustom ? '' : 'kana-motion-frame'
            }`}
          />
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-4 pt-10 pb-3">
          <p className="font-display text-sm font-semibold text-white">
            {activeSlide.caption}
          </p>
        </div>
      </button>

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {slides.map((slide, idx) => {
            const isSelected = idx === safeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Show ${slide.caption}`}
                aria-pressed={isSelected}
                className={`relative h-11 w-14 shrink-0 overflow-hidden rounded-lg border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E63946] ${
                  isSelected
                    ? 'border-[#E63946] opacity-100'
                    : 'border-white/10 opacity-60 hover:opacity-95'
                }`}
              >
                <img
                  src={slide.src}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setAutoPlay((prev) => !prev)}
            aria-label={autoPlay ? 'Pause slideshow' : 'Play slideshow'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-white/5 text-[#C9D1D9] transition-colors hover:border-white/25 hover:text-white cursor-pointer"
          >
            {autoPlay ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-white/12 bg-white/5 px-3 py-2 text-xs font-medium text-[#F0F6FC] transition-colors hover:border-[#E63946]/70 hover:bg-[#E63946]/15 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add GIF</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/gif,image/webp,image/png,image/jpeg"
            multiple
            onChange={handleFileChange}
            tabIndex={-1}
            aria-hidden="true"
            className="hidden"
          />
        </div>
      </div>
    </div>
  );
}
