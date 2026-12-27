import { useEffect, useState } from 'react';
import { Maximize2, Minimize2, Volume2, VolumeX } from 'lucide-react';
import { CARD_BACK_IMAGE } from './data/words';
import { MemoryGame } from './components/MemoryGame';
import { TabuGame } from './components/TabuGame';
import { SpyGame } from './components/SpyGame';
import { TactileButton } from './components/TactileButton';
import { AmbientPetals, TulipDivider } from './components/TulipMotifs';
import { sound } from './utils/sound';

type Mode = 'HOME' | 'MEMORY' | 'TABU' | 'SPY';

const SOUND_STORAGE_KEY = 'sozcuk_avi_sound';
const HOME_CARD_IMAGE = '/src/assets/images/menu_card_sozcuk_avi_1798320882135.jpg';

const MENU_ITEMS: Array<{
  mode: Exclude<Mode, 'HOME'>;
  index: string;
  title: string;
  image: string;
  activeRing: string;
  accent: string;
  ripple: string;
}> = [
  {
    mode: 'MEMORY',
    index: '01.',
    title: 'Hafıza',
    image: '/src/assets/images/menu_card_hafiza_1798320549563.jpg',
    activeRing: 'ring-2 ring-olive shadow-[0_10px_20px_-10px_rgba(62,64,37,0.65)]',
    accent: 'group-hover:text-olive-dark',
    ripple: 'rgba(83, 86, 52, 0.2)',
  },
  {
    mode: 'TABU',
    index: '02.',
    title: 'Tabu',
    image: '/src/assets/images/menu_card_tabu_1798320550090.jpg',
    activeRing: 'ring-2 ring-claret shadow-[0_10px_20px_-10px_rgba(78,28,34,0.65)]',
    accent: 'group-hover:text-claret',
    ripple: 'rgba(107, 40, 48, 0.22)',
  },
  {
    mode: 'SPY',
    index: '03.',
    title: 'Casus',
    image: '/src/assets/images/menu_card_casus_1798320551632.jpg',
    activeRing: 'ring-2 ring-claret-dark shadow-[0_10px_20px_-10px_rgba(78,28,34,0.75)]',
    accent: 'group-hover:text-claret-dark',
    ripple: 'rgba(78, 28, 34, 0.22)',
  },
];

export default function App() {
  const [mode, setMode] = useState<Mode>('HOME');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      const saved = window.localStorage.getItem(SOUND_STORAGE_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [canFullscreen, setCanFullscreen] = useState<boolean>(false);
  const [deckImageError, setDeckImageError] = useState(false);
  const [deckOpen, setDeckOpen] = useState(false);
  const [failedMenuImages, setFailedMenuImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(soundEnabled));
    } catch {
      // ignore storage errors
    }
  }, [soundEnabled]);

  useEffect(() => {
    setCanFullscreen(
      typeof document !== 'undefined' &&
        typeof document.documentElement.requestFullscreen === 'function'
    );
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <div className="relative flex min-h-[100svh] flex-col">
      <AmbientPetals />

      <header className="sticky top-0 z-20 border-b border-parchment-line/70 bg-parchment/88 backdrop-blur-md">
        <div className="mx-auto flex h-[64px] max-w-[1480px] items-center justify-between gap-3 px-3 sm:h-[72px] sm:gap-6 sm:px-6 lg:h-[78px]">
          <TactileButton
            type="button"
            sheen
            rippleColor="rgba(107, 40, 48, 0.22)"
            onClick={() => setMode('HOME')}
            aria-label="Sözcük Avı — Ana Menü"
            title="Ana Menü"
            aria-current={mode === 'HOME' ? 'page' : undefined}
            className={`relative aspect-[3/2] h-11 overflow-hidden rounded-lg border transition-all sm:h-12 lg:h-[52px] shrink-0 ${
              mode === 'HOME'
                ? 'border-transparent ring-2 ring-claret shadow-[0_10px_22px_-10px_rgba(78,28,34,0.68)]'
                : 'border-parchment-line/90 opacity-92 shadow-sm hover:-translate-y-0.5 hover:opacity-100 hover:shadow-md'
            }`}
          >
            {failedMenuImages['HOME'] ? (
              <span className="flex h-full w-full flex-col items-center justify-center bg-claret-tint px-2.5 leading-tight text-claret-dark">
                <span className="font-serif text-sm font-semibold">Sözcük Avı</span>
                <span className="text-[9px] text-ink-muted">Ana Menü</span>
              </span>
            ) : (
              <img
                src={HOME_CARD_IMAGE}
                alt="Sözcük Avı — Ana Menü"
                referrerPolicy="no-referrer"
                draggable={false}
                onError={() =>
                  setFailedMenuImages((prev) => ({ ...prev, HOME: true }))
                }
                className="h-full w-full object-cover"
              />
            )}
          </TactileButton>

          <nav className="hidden items-center gap-3 sm:flex lg:gap-4" aria-label="Oyun menüsü">
            {MENU_ITEMS.map((item) => {
              const active = mode === item.mode;
              const imgFailed = failedMenuImages[item.mode];
              return (
                <TactileButton
                  key={item.mode}
                  type="button"
                  sheen
                  rippleColor={item.ripple}
                  onClick={() => setMode(item.mode)}
                  aria-label={item.title}
                  aria-current={active ? 'page' : undefined}
                  className={`relative aspect-[3/2] h-11 overflow-hidden rounded-lg border transition-all lg:h-12 shrink-0 ${
                    active
                      ? `border-transparent -translate-y-0.5 ${item.activeRing}`
                      : 'border-parchment-line/90 opacity-85 shadow-sm hover:-translate-y-0.5 hover:opacity-100 hover:shadow-md'
                  }`}
                >
                  {imgFailed ? (
                    <span className="flex h-full w-full items-center justify-center bg-parchment-soft px-3 font-serif text-sm font-semibold text-claret-dark">
                      {item.title}
                    </span>
                  ) : (
                    <img
                      src={item.image}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      onError={() =>
                        setFailedMenuImages((prev) => ({ ...prev, [item.mode]: true }))
                      }
                      className="h-full w-full object-cover"
                    />
                  )}
                </TactileButton>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 shrink-0">
            {canFullscreen && (
              <TactileButton
                type="button"
                rippleColor="rgba(107, 40, 48, 0.2)"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Tam ekrandan çık' : 'Tam ekran'}
                title={isFullscreen ? 'Tam ekrandan çık' : 'Tam ekran'}
                className="flex h-11 w-11 items-center justify-center rounded-xl text-ink-muted hover:bg-parchment-deep hover:text-ink"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-[18px] w-[18px]" />
                ) : (
                  <Maximize2 className="h-[18px] w-[18px]" />
                )}
              </TactileButton>
            )}

            <TactileButton
              type="button"
              rippleColor="rgba(107, 40, 48, 0.2)"
              onClick={() => setSoundEnabled((prev) => !prev)}
              aria-label={soundEnabled ? 'Sesi kapat' : 'Sesi aç'}
              title={soundEnabled ? 'Sesi kapat' : 'Sesi aç'}
              className="flex h-11 w-11 items-center justify-center rounded-xl text-ink-muted hover:bg-parchment-deep hover:text-ink"
            >
              {soundEnabled ? (
                <Volume2 className="h-[18px] w-[18px]" />
              ) : (
                <VolumeX className="h-[18px] w-[18px]" />
              )}
            </TactileButton>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 flex-col">
        {mode === 'HOME' && (
          <section className="mx-auto flex w-full max-w-6xl flex-1 items-center px-5 py-8 sm:py-14 lg:py-16">
            <div className="grid w-full grid-cols-1 items-center gap-12 rounded-3xl border border-parchment-line/70 bg-parchment-soft/55 px-5 py-9 shadow-[0_26px_60px_-34px_rgba(78,28,34,0.34)] backdrop-blur-[2px] sm:px-10 sm:py-12 lg:grid-cols-12 lg:gap-14 lg:px-12 lg:py-14">
              <div className="flex flex-col lg:col-span-6 card-enter">
                <p className="text-xs font-medium italic tracking-wide text-claret/80 sm:text-sm">
                  Dilimizin Zenginlikleri
                </p>
                <h1 className="mt-2 font-serif text-5xl font-semibold italic leading-[1.04] tracking-tight text-claret-dark sm:text-6xl xl:text-7xl">
                  Sözcük Avı
                </h1>
                <TulipDivider className="mt-3 h-7 w-48 text-claret/90" />

                <div className="mt-7 grid grid-cols-3 gap-2.5 sm:gap-4">
                  {MENU_ITEMS.map((item, idx) => {
                    const imgFailed = failedMenuImages[item.mode];
                    return (
                      <TactileButton
                        key={item.mode}
                        type="button"
                        sheen
                        rippleColor={item.ripple}
                        onClick={() => setMode(item.mode)}
                        aria-label={item.title}
                        style={{ animationDelay: `${80 + idx * 80}ms` }}
                        className="slide-in-bottom group relative aspect-[3/2] w-full overflow-hidden rounded-lg border border-parchment-line/90 bg-parchment-soft shadow-[0_12px_24px_-14px_rgba(43,33,31,0.48)] transition-all hover:-translate-y-1.5 hover:border-claret/50 hover:shadow-[0_22px_36px_-16px_rgba(107,40,48,0.52)] sm:rounded-xl"
                      >
                        {imgFailed ? (
                          <div className="flex h-full w-full items-center justify-center bg-claret-tint px-4 font-serif text-3xl font-semibold text-claret-dark">
                            {item.title}
                          </div>
                        ) : (
                          <img
                            src={item.image}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            draggable={false}
                            onError={() =>
                              setFailedMenuImages((prev) => ({
                                ...prev,
                                [item.mode]: true,
                              }))
                            }
                            className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]"
                          />
                        )}
                      </TactileButton>
                    );
                  })}
                </div>
              </div>

              <div className="relative flex items-center justify-center lg:col-span-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(156,77,86,0.16),rgba(83,86,52,0.08)_55%,transparent_75%)] blur-xl sm:h-80 sm:w-80 xl:h-96 xl:w-96"
                />
                <div
                  className="group relative h-[300px] w-[280px] cursor-pointer select-none sm:h-[385px] sm:w-[360px] xl:h-[440px] xl:w-[420px]"
                  onMouseEnter={() => {
                    setDeckOpen(true);
                  }}
                  onMouseLeave={() => setDeckOpen(false)}
                  onClick={() => {
                    sound.cardDraw(soundEnabled);
                    setDeckOpen((v) => !v);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      sound.cardDraw(soundEnabled);
                      setDeckOpen((v) => !v);
                    }
                  }}
                  aria-label="Kart destesini aç veya kapat"
                >
                  <img
                    src="/assets/cards/ghosting_left.jpg"
                    alt="Ghosting kartı"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className={`animate-page-left absolute left-0 top-8 w-[148px] origin-bottom-right rounded-xl border border-parchment-line/85 shadow-[0_18px_36px_-18px_rgba(78,28,34,0.52)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-[192px] xl:w-[224px] ${
                      deckOpen
                        ? '-translate-x-5 -translate-y-1 -rotate-[15deg]'
                        : '-rotate-10'
                    }`}
                  />
                  <img
                    src="/assets/cards/spoiler_right.jpg"
                    alt="Sürprizbozan kartı"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className={`animate-page-right absolute right-0 top-10 w-[148px] origin-bottom-left rounded-xl border border-parchment-line/85 shadow-[0_18px_36px_-18px_rgba(62,64,37,0.48)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-[192px] xl:w-[224px] ${
                      deckOpen
                        ? 'translate-x-5 -translate-y-1 rotate-[15deg]'
                        : 'rotate-10'
                    }`}
                  />
                  <div
                    className={`animate-page-center absolute left-1/2 top-0 w-[178px] -translate-x-1/2 overflow-hidden rounded-2xl border border-parchment-line/90 shadow-[0_26px_48px_-20px_rgba(43,33,31,0.56)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-[230px] xl:w-[266px] ${
                      deckOpen
                        ? '-translate-y-2.5 scale-[1.03] shadow-[0_34px_60px_-18px_rgba(107,40,48,0.52)]'
                        : 'translate-y-0 scale-100'
                    }`}
                  >
                    {deckImageError ? (
                      <div className="flex aspect-[62/92] w-full items-center justify-center bg-claret-dark text-center font-serif text-3xl text-parchment-soft">
                        Sözcük Avı
                      </div>
                    ) : (
                      <img
                        src={CARD_BACK_IMAGE}
                        alt="Sözcük Avı deste kapağı"
                        referrerPolicy="no-referrer"
                        draggable={false}
                        onError={() => setDeckImageError(true)}
                        className="block w-full"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {mode === 'MEMORY' && (
          <MemoryGame soundEnabled={soundEnabled} onExit={() => setMode('HOME')} />
        )}

        {mode === 'TABU' && (
          <TabuGame soundEnabled={soundEnabled} onExit={() => setMode('HOME')} />
        )}

        {mode === 'SPY' && (
          <SpyGame soundEnabled={soundEnabled} onExit={() => setMode('HOME')} />
        )}
      </main>
    </div>
  );
}
