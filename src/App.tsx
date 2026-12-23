import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Code2, Sparkles } from 'lucide-react';
import {
  JellyfishOceanCanvas,
  type JellyfishOceanHandle,
} from './components/JellyfishOceanCanvas';
import { KanaShowcase } from './components/KanaShowcase';
import { SvgExportModal } from './components/SvgExportModal';
import { TopBar } from './components/TopBar';
import { DEFAULT_KANA_SLIDES, PROFILE_INFO, type KanaSlide } from './data/profile';
import {
  buildJellyfishSvg,
  cycleContributionLevel,
  generateDeterministicWeeks,
  type ContributionWeek,
  type PaletteId,
} from './lib/jellyfish';
import { OCEAN_PALETTES, type OceanPaletteId } from './lib/jellyfishOcean';

const OCEAN_PALETTE_LIST = Object.values(OCEAN_PALETTES);

export function App() {
  const oceanRef = useRef<JellyfishOceanHandle | null>(null);
  const [oceanPalette, setOceanPalette] = useState<OceanPaletteId>('kana-red');
  const [jellyfishCount, setJellyfishCount] = useState(34);
  const [touchCount, setTouchCount] = useState(0);
  const [slides, setSlides] = useState<KanaSlide[]>(DEFAULT_KANA_SLIDES);

  // On-demand GitHub Contribution Jellyfish SVG state
  const [svgModalOpen, setSvgModalOpen] = useState(false);
  const [username, setUsername] = useState(PROFILE_INFO.githubHandle);
  const [salt, setSalt] = useState(0);
  const [svgPaletteId, setSvgPaletteId] = useState<PaletteId>('kana-red');
  const [swimDurationSec, setSwimDurationSec] = useState(16);
  const [weeks, setWeeks] = useState<ContributionWeek[]>(() =>
    generateDeterministicWeeks(PROFILE_INFO.githubHandle, 'balanced', 0)
  );
  const [loadingSvg, setLoadingSvg] = useState(false);

  const loadContributions = useCallback(async (targetUser: string, targetSalt: number) => {
    setLoadingSvg(true);
    try {
      const params = new URLSearchParams({
        username: targetUser,
        density: 'balanced',
        salt: String(targetSalt),
      });
      const response = await fetch(`/api/contributions?${params.toString()}`);
      if (!response.ok) throw new Error('Request failed');
      const data = (await response.json()) as {
        username: string;
        weeks: ContributionWeek[];
      };
      setUsername(data.username);
      setWeeks(data.weeks);
    } catch {
      setUsername(targetUser);
      setWeeks(generateDeterministicWeeks(targetUser, 'balanced', targetSalt));
    } finally {
      setLoadingSvg(false);
    }
  }, []);

  useEffect(() => {
    void loadContributions(PROFILE_INFO.githubHandle, 0);
  }, [loadContributions]);

  const svgString = useMemo(
    () =>
      buildJellyfishSvg(weeks, {
        paletteId: svgPaletteId,
        swimDurationSec,
      }),
    [weeks, svgPaletteId, swimDurationSec]
  );

  const handleStatsChange = useCallback((count: number, touches: number) => {
    setJellyfishCount(count);
    setTouchCount(touches);
  }, []);

  const handleAddCustomFiles = useCallback((files: FileList) => {
    const newSlides: KanaSlide[] = Array.from(files).map((file, idx) => ({
      id: `custom-${Date.now()}-${idx}`,
      src: URL.createObjectURL(file),
      title: file.name,
      caption: file.name.replace(/\.[^.]+$/, '').slice(0, 28) || 'Arima Kana GIF',
      isCustom: true,
    }));
    setSlides((prev) => [...prev, ...newSlides]);
  }, []);

  const handleSummonBurst = useCallback(() => {
    oceanRef.current?.summonBurst(6);
  }, []);

  const handleKanaPoke = useCallback((clientX: number, clientY: number) => {
    oceanRef.current?.sparkAt(clientX, clientY);
  }, []);

  const handleCellClick = (weekIndex: number, dayIndex: number) => {
    setWeeks((prev) =>
      prev.map((week, wIdx) => {
        if (wIdx !== weekIndex) return week;
        return {
          contributionDays: week.contributionDays.map((day, dIdx) => {
            if (dIdx !== dayIndex) return day;
            return {
              ...day,
              contributionLevel: cycleContributionLevel(day.contributionLevel),
            };
          }),
        };
      })
    );
  };

  const handleDownloadSvg = () => {
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = PROFILE_INFO.outputFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div id="top" className="relative min-h-screen overflow-x-hidden text-[#F0F6FC]">
      <JellyfishOceanCanvas
        ref={oceanRef}
        paletteId={oceanPalette}
        onStatsChange={handleStatsChange}
      />

      <div className="pointer-events-none relative z-10 flex min-h-screen flex-col justify-between">
        <TopBar
          onOpenSvgModal={() => setSvgModalOpen(true)}
          onSummonBurst={handleSummonBurst}
          onDownloadSvg={handleDownloadSvg}
        />

        <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-6 py-10">
          <div className="grid w-full items-center gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-6">
              <div
                data-ui-card="true"
                className="pointer-events-auto inline-block max-w-lg rounded-2xl border border-white/10 bg-[#070B16]/82 px-7 py-7"
              >
                <p className="font-mono text-xs text-[#FF8FA3]">
                  @{PROFILE_INFO.githubHandle}
                </p>

                <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl [text-wrap:balance]">
                  {PROFILE_INFO.name}
                </h1>

                <p className="mt-3 font-display text-xl font-medium text-[#E6EDF3] sm:text-2xl">
                  {PROFILE_INFO.role}
                </p>

                <p className="mt-3 text-sm italic text-[#9DA7B3]">
                  &ldquo;{PROFILE_INFO.quote}&rdquo;
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleSummonBurst}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#E63946] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D62839] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF758F]"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>Summon Jellyfish</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSvgModalOpen(true)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-[#F0F6FC] transition-colors hover:border-white/30 hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946]"
                  >
                    <Code2 className="h-4 w-4" aria-hidden="true" />
                    <span>Contribution SVG</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex min-w-0 justify-start lg:col-span-6 lg:justify-end">
              <KanaShowcase
                slides={slides}
                onAddCustomFiles={handleAddCustomFiles}
                onPoke={handleKanaPoke}
              />
            </div>
          </div>
        </main>

        <footer className="px-6 pb-6 pt-2">
          <div
            data-ui-card="true"
            className="pointer-events-auto mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#070B16]/86 px-4 py-2.5"
          >
            <p className="font-mono text-xs tabular-nums text-[#C9D1D9]">
              <span>{jellyfishCount} jellyfish</span>
              <span className="mx-2 text-[#6E7681]" aria-hidden="true">·</span>
              <span>{touchCount} touches</span>
            </p>

            <div
              role="group"
              aria-label="Ocean palette"
              className="flex items-center gap-1"
            >
              {OCEAN_PALETTE_LIST.map((item) => {
                const active = item.id === oceanPalette;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setOceanPalette(item.id)}
                    aria-pressed={active}
                    className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white/14 text-white'
                        : 'text-[#8B949E] hover:text-white'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: item.accent }}
                      aria-hidden="true"
                    />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>

            <p className="hidden text-xs text-[#8B949E] sm:block">
              Click jellyfish to poke · Click water to spawn
            </p>
          </div>
        </footer>
      </div>

      <SvgExportModal
        open={svgModalOpen}
        username={username}
        weeks={weeks}
        paletteId={svgPaletteId}
        swimDurationSec={swimDurationSec}
        loading={loadingSvg}
        svgString={svgString}
        onClose={() => setSvgModalOpen(false)}
        onGenerateUser={(nextUser) => {
          setSalt(0);
          void loadContributions(nextUser, 0);
        }}
        onPaletteChange={setSvgPaletteId}
        onSwimDurationChange={setSwimDurationSec}
        onRandomize={() => {
          const next = salt + 1;
          setSalt(next);
          void loadContributions(username, next);
        }}
        onCellClick={handleCellClick}
        onDownloadSvg={handleDownloadSvg}
      />
    </div>
  );
}

export default App;
