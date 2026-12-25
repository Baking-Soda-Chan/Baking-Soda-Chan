import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Github, Mail } from 'lucide-react';
import {
  JellyfishOceanCanvas,
  type JellyfishOceanHandle,
} from './components/JellyfishOceanCanvas';
import { SvgExportModal } from './components/SvgExportModal';
import { TopBar } from './components/TopBar';
import { FEATURED_PROJECTS, FOCUS_DOMAINS, PROFILE_INFO } from './data/profile';
import {
  buildJellyfishSvg,
  cycleContributionLevel,
  generateDeterministicWeeks,
  type ContributionWeek,
  type PaletteId,
} from './lib/jellyfish';

export function App() {
  const oceanRef = useRef<JellyfishOceanHandle | null>(null);
  const [jellyfishCount, setJellyfishCount] = useState(22);
  const [touchCount, setTouchCount] = useState(0);
  const [copiedReadme, setCopiedReadme] = useState(false);
  const [svgModalOpen, setSvgModalOpen] = useState(false);
  const [username, setUsername] = useState(PROFILE_INFO.githubHandle);
  const [salt, setSalt] = useState(0);
  const [svgPaletteId, setSvgPaletteId] = useState<PaletteId>('kana-red');
  const [swimDurationSec, setSwimDurationSec] = useState(16);
  const [weeks, setWeeks] = useState<ContributionWeek[]>(() =>
    generateDeterministicWeeks(PROFILE_INFO.githubHandle, 'balanced', 0)
  );
  const [loadingSvg, setLoadingSvg] = useState(false);

  const handleOceanStats = useCallback((jCount: number, tCount: number) => {
    setJellyfishCount(jCount);
    setTouchCount(tCount);
  }, []);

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

  const handleCopyReadme = async () => {
    try {
      const res = await fetch('/api/repo-files');
      if (res.ok) {
        const data = (await res.json()) as { readme?: string };
        if (data.readme) {
          await navigator.clipboard.writeText(data.readme);
          setCopiedReadme(true);
          window.setTimeout(() => setCopiedReadme(false), 2000);
          return;
        }
      }
    } catch {
      // Fallback if clipboard is unavailable
    }
    setCopiedReadme(true);
    window.setTimeout(() => setCopiedReadme(false), 2000);
  };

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
    <div id="top" className="relative min-h-screen bg-[#0D0D0F] text-white selection:bg-[#E63946] selection:text-white">
      {/* Interactive Crimson & Starlight Jellyfish Backdrop */}
      <JellyfishOceanCanvas
        ref={oceanRef}
        paletteId="kana-red"
        onStatsChange={handleOceanStats}
      />

      <TopBar
        copiedReadme={copiedReadme}
        onCopyReadme={handleCopyReadme}
        onOpenSvgModal={() => setSvgModalOpen(true)}
        onSummonBurst={() => oceanRef.current?.summonBurst(6)}
      />

      <main className="pointer-events-none relative z-10 mx-auto max-w-5xl px-5 py-10 sm:px-6 sm:py-14">
        {/* CHAPTER 1: FULL-WIDTH 3:1 ANIMATED CINEMATIC HERO */}
        <section aria-label="Hero key visual" className="pointer-events-auto" data-ui-card="true">
          <div className="overflow-hidden rounded-lg border border-[#E63946]/50 bg-[#0D0D0F]">
            <img
              src="/assets/hero-kana.gif"
              alt="Ha Van Dat — Software Engineer · Arima Kana The Rising Star"
              className="block h-auto w-full"
            />
          </div>
        </section>

        {/* CHAPTER 2: MINIMAL PROFILE INTRODUCTION */}
        <section aria-label="Profile overview" className="pointer-events-auto mt-8" data-ui-card="true">
          <div className="grid grid-cols-1 divide-y divide-white/10 rounded-lg border border-[#E63946]/35 border-t-2 border-t-[#C1121F] bg-[#0D0D0F]/88 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {FOCUS_DOMAINS.map((item) => (
              <div key={item.code} className="px-6 py-5">
                <p className="font-mono text-[10px] font-bold tracking-[0.22em] text-[#E63946]">
                  {item.code}
                </p>
                <p className="mt-2 font-display text-base font-bold text-white">{item.title}</p>
                <p className="mt-1 text-xs text-[#A1A1AA]">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="my-10">
          <img src="/assets/divider-star.svg" alt="" className="block h-auto w-full" />
        </div>

        {/* CHAPTER 3: VISUAL TECH STACK GRID */}
        <section id="stack" aria-label="Tech stack">
          <img src="/assets/sec-stack.svg" alt="01 Tech Stack" className="block h-auto w-full" />

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div
              data-ui-card="true"
              className="pointer-events-auto flex flex-col items-center justify-center rounded-lg border border-white/12 bg-[#0D0D0F]/88 px-5 py-6 text-center"
            >
              <p className="font-mono text-[10px] font-bold tracking-[0.24em] text-[#A1A1AA] uppercase">
                Languages
              </p>
              <img
                src="https://skillicons.dev/icons?i=c,cpp,py,ts,bash&theme=dark"
                alt="C, C++, Python, TypeScript, Bash"
                className="mt-4 h-10 w-auto"
              />
            </div>

            <div
              data-ui-card="true"
              className="pointer-events-auto flex flex-col items-center justify-center rounded-lg border border-[#E63946]/40 bg-[#0D0D0F]/88 px-5 py-6 text-center"
            >
              <p className="font-mono text-[10px] font-bold tracking-[0.24em] text-[#E63946] uppercase">
                Embedded &amp; Hardware
              </p>
              <img
                src="https://skillicons.dev/icons?i=arduino,linux,raspberrypi,cmake&theme=dark"
                alt="Arduino, Linux, Raspberry Pi, CMake"
                className="mt-4 h-10 w-auto"
              />
              <div className="mt-4 flex items-center gap-2">
                <img
                  src="https://img.shields.io/badge/ESP32-0D0D0F?style=for-the-badge&logo=espressif&logoColor=E63946"
                  alt="ESP32"
                  className="h-6"
                />
                <img
                  src="https://img.shields.io/badge/STM32-0D0D0F?style=for-the-badge&logo=stmicroelectronics&logoColor=E63946"
                  alt="STM32"
                  className="h-6"
                />
              </div>
            </div>

            <div
              data-ui-card="true"
              className="pointer-events-auto flex flex-col items-center justify-center rounded-lg border border-white/12 bg-[#0D0D0F]/88 px-5 py-6 text-center"
            >
              <p className="font-mono text-[10px] font-bold tracking-[0.24em] text-[#A1A1AA] uppercase">
                Tools &amp; Platforms
              </p>
              <img
                src="https://skillicons.dev/icons?i=git,github,githubactions,vscode&theme=dark"
                alt="Git, GitHub, GitHub Actions, VS Code"
                className="mt-4 h-10 w-auto"
              />
            </div>
          </div>
        </section>

        <div className="my-10">
          <img src="/assets/divider-star.svg" alt="" className="block h-auto w-full" />
        </div>

        {/* CHAPTER 4: FEATURED PROJECTS — IMAGE FIRST (ANIMATED SCHEMATICS) */}
        <section id="work" aria-label="Selected work">
          <img src="/assets/sec-work.svg" alt="02 Selected Work" className="block h-auto w-full" />

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {FEATURED_PROJECTS.map((project) => (
              <a
                key={project.id}
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                data-ui-card="true"
                className="pointer-events-auto group block overflow-hidden rounded-lg border border-transparent bg-[#0D0D0F]/92 transition-all hover:border-[#E63946]"
              >
                <img
                  src={project.cardAsset}
                  alt={project.title}
                  className="block h-auto w-full transition-transform duration-300 group-hover:scale-[1.01]"
                />
              </a>
            ))}
          </div>
        </section>

        <div className="my-10">
          <img src="/assets/divider-star.svg" alt="" className="block h-auto w-full" />
        </div>

        {/* CHAPTER 5: COMPACT GITHUB STATISTICS DASHBOARD + LIVE CONTRIBUTION SEA */}
        <section id="analytics" aria-label="GitHub analytics">
          <img src="/assets/sec-analytics.svg" alt="03 Analytics" className="block h-auto w-full" />

          <div className="mt-6 flex flex-col items-center gap-4">
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-4" data-ui-card="true">
              <img
                src="https://github-readme-stats.vercel.app/api?username=Baking-Soda-Chan&show_icons=true&disable_animations=true&bg_color=0D0D0F&title_color=E63946&icon_color=E63946&text_color=FFFFFF&border_color=C1121F&hide_border=false"
                alt="Ha Van Dat GitHub Stats"
                className="h-[156px] max-w-full rounded"
              />
              <img
                src="https://github-readme-stats.vercel.app/api/top-langs/?username=Baking-Soda-Chan&layout=compact&disable_animations=true&bg_color=0D0D0F&title_color=E63946&text_color=FFFFFF&border_color=C1121F&hide_border=false"
                alt="Top Languages"
                className="h-[156px] max-w-full rounded"
              />
            </div>

            <div className="pointer-events-auto" data-ui-card="true">
              <img
                src="https://streak-stats.demolab.com/?user=Baking-Soda-Chan&background=0D0D0F&border=C1121F&stroke=27272A&ring=E63946&fire=E63946&currStreakLabel=E63946&sideLabels=FFFFFF&currStreakNum=FFFFFF&sideNums=FFFFFF&dates=A1A1AA"
                alt="GitHub Contribution Streak"
                className="h-auto max-h-[152px] max-w-full rounded"
              />
            </div>

            <div className="pointer-events-auto w-full overflow-hidden rounded-lg bg-[#0D0D0F]/92" data-ui-card="true">
              <img
                src="/assets/jellyfish-contrib.svg"
                alt="Kana Red Contribution Sea — Animated Jellyfish"
                className="block h-auto w-full"
              />
            </div>
          </div>
        </section>

        <div className="my-10">
          <img src="/assets/divider-star.svg" alt="" className="block h-auto w-full" />
        </div>

        {/* CHAPTER 6: KANA SIGNATURE ARTWORK (ANIMATED SPOTLIGHT) */}
        <section aria-label="Arima Kana signature" className="pointer-events-auto" data-ui-card="true">
          <div className="overflow-hidden rounded-lg border border-[#E63946]/45 bg-[#0D0D0F]">
            <img
              src="/assets/kana-signature.gif"
              alt="Arima Kana — Quiet craft in the dark. Unmistakable under the spotlight."
              className="block h-auto w-full"
            />
          </div>
        </section>

        {/* CHAPTER 7: MINIMAL CONTACT FOOTER */}
        <footer id="contact" className="mt-10 pb-8 text-center">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={PROFILE_INFO.githubUrl}
              target="_blank"
              rel="noreferrer"
              data-ui-card="true"
              className="pointer-events-auto inline-flex min-h-10 items-center gap-2 rounded border border-[#E63946]/50 bg-[#0D0D0F]/90 px-4 py-2 font-mono text-xs font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:border-[#E63946] hover:bg-[#1A0B0E]"
            >
              <Github className="h-4 w-4 text-[#E63946]" aria-hidden="true" />
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
            </a>

            <a
              href={`mailto:${PROFILE_INFO.email}`}
              data-ui-card="true"
              className="pointer-events-auto inline-flex min-h-10 items-center gap-2 rounded border border-white/15 bg-[#0D0D0F]/90 px-4 py-2 font-mono text-xs font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:border-[#E63946] hover:bg-[#1A0B0E]"
            >
              <Mail className="h-4 w-4 text-[#E63946]" aria-hidden="true" />
              <span>Email</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
            </a>
          </div>

          <p className="mt-6 font-mono text-[11px] tracking-[0.28em] text-[#A1A1AA] uppercase">
            Ha Van Dat &nbsp;·&nbsp; Software Engineer &nbsp;·&nbsp; <span className="text-[#E63946]">★</span>
          </p>

          <p
            data-testid="ocean-status"
            className="mt-2 font-mono text-[10px] tracking-[0.2em] text-[#A1A1AA]/70 uppercase"
          >
            {jellyfishCount} Jellyfish &nbsp;·&nbsp; {touchCount} Touched &nbsp;·&nbsp; Tap Backdrop
          </p>
        </footer>
      </main>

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
