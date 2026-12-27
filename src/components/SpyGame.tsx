import { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import {
  CARD_BACK_IMAGE,
  WordPair,
  drawNextWordPair,
  shuffleArray,
} from '../data/words';
import { sound } from '../utils/sound';
import { TactileButton } from './TactileButton';
import { TimerRing } from './TimerRing';
import {
  FloralPanel,
  PetalBurst,
  TulipDivider,
} from './TulipMotifs';

interface SpyGameProps {
  soundEnabled: boolean;
  onExit: () => void;
}

type Phase = 'SETUP' | 'PASS_HIDDEN' | 'PASS_REVEALED' | 'DISCUSS' | 'REVEAL';

const DISCUSSION_SECONDS = 180;
const SPY_CYCLE_KEY = 'sozcuk_avi_spy_cycle';

export function SpyGame({ soundEnabled, onExit }: SpyGameProps) {
  const [phase, setPhase] = useState<Phase>('SETUP');
  const [playerCount, setPlayerCount] = useState<number>(5);
  const [spyCount, setSpyCount] = useState<number>(1);
  const [showNamesEditor, setShowNamesEditor] = useState<boolean>(false);
  const [playerNames, setPlayerNames] = useState<string[]>(
    Array.from({ length: 12 }, (_, i) => `Oyuncu ${i + 1}`)
  );

  const [secretPair, setSecretPair] = useState<WordPair | null>(null);
  const [spyIndices, setSpyIndices] = useState<number[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<number>(0);

  const [timerSeconds, setTimerSeconds] = useState<number>(DISCUSSION_SECONDS);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [selectedSuspects, setSelectedSuspects] = useState<number[]>([]);
  const [burstKey, setBurstKey] = useState<number>(0);
  const [spyVignetteKey, setSpyVignetteKey] = useState<number>(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const lastSpiesKeyRef = useRef<string>('');

  const maxSpies = Math.max(1, Math.floor((playerCount - 1) / 2));

  useEffect(() => {
    if (spyCount > maxSpies) {
      setSpyCount(maxSpies);
    }
  }, [maxSpies, spyCount]);

  useEffect(() => {
    if (phase !== 'DISCUSS' || !timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          sound.roundEnd(soundEnabled);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, timerRunning, soundEnabled]);

  const activeNames = useMemo(
    () =>
      Array.from({ length: playerCount }, (_, idx) => {
        const raw = playerNames[idx]?.trim();
        return raw && raw.length > 0 ? raw : `Oyuncu ${idx + 1}`;
      }),
    [playerCount, playerNames]
  );

  const dealRound = () => {
    const { pair: chosen } = drawNextWordPair(SPY_CYCLE_KEY);

    const allIndices = Array.from({ length: playerCount }, (_, i) => i);
    let spies = shuffleArray(allIndices).slice(0, spyCount).sort((a, b) => a - b);
    let spiesKey = spies.join('-');
    let attempts = 0;
    while (spiesKey === lastSpiesKeyRef.current && attempts < 6 && playerCount > spyCount) {
      spies = shuffleArray(allIndices).slice(0, spyCount).sort((a, b) => a - b);
      spiesKey = spies.join('-');
      attempts += 1;
    }
    lastSpiesKeyRef.current = spiesKey;

    setSecretPair(chosen);
    setSpyIndices(spies);
    setCurrentPlayer(0);
    setSelectedSuspects([]);
    setTimerSeconds(DISCUSSION_SECONDS);
    setTimerRunning(false);
    sound.cardDraw(soundEnabled);
    setPhase('PASS_HIDDEN');
  };

  const revealCard = () => {
    if (spyIndices.includes(currentPlayer)) {
      sound.spyReveal(soundEnabled);
      setSpyVignetteKey((k) => k + 1);
    } else {
      sound.flip(soundEnabled);
    }
    setPhase('PASS_REVEALED');
  };

  const hideAndNext = () => {
    if (currentPlayer + 1 >= playerCount) {
      sound.reveal(soundEnabled);
      setTimerRunning(true);
      setPhase('DISCUSS');
      return;
    }
    sound.cardDraw(soundEnabled);
    setCurrentPlayer((prev) => prev + 1);
    setPhase('PASS_HIDDEN');
  };

  const toggleSuspect = (idx: number) => {
    setSelectedSuspects((prev) => {
      if (prev.includes(idx)) {
        return prev.filter((item) => item !== idx);
      }
      if (prev.length >= spyCount) {
        return [...prev.slice(1), idx];
      }
      return [...prev, idx];
    });
  };

  const revealResults = () => {
    sound.roundEnd(soundEnabled);
    setTimerRunning(false);
    const caught = selectedSuspects.filter((idx) => spyIndices.includes(idx)).length;
    if (caught === spyCount && selectedSuspects.length > 0) {
      setBurstKey((k) => k + 1);
    }
    setPhase('REVEAL');
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const isCurrentSpy = spyIndices.includes(currentPlayer);

  if (phase === 'SETUP') {
    return (
      <section className="mx-auto w-full max-w-xl px-4 py-6 sm:px-5 sm:py-10 lg:py-14 card-enter">
        <FloralPanel accent="claret" className="px-6 py-8 sm:px-10 sm:py-10">
          <div className="mb-8 text-center">
            <h1 className="font-serif text-5xl font-semibold tracking-tight text-claret-dark sm:text-6xl">
              Casusluk
            </h1>
            <TulipDivider className="mx-auto mt-3 h-7 w-48 text-claret" />
          </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-parchment-line/80 pb-5">
            <span className="text-base font-medium text-ink">Oyuncu Sayısı</span>
            <div className="flex items-center gap-4">
              <TactileButton
                type="button"
                rippleColor="rgba(107, 40, 48, 0.25)"
                onClick={() => setPlayerCount((c) => Math.max(3, c - 1))}
                disabled={playerCount <= 3}
                aria-label="Oyuncu azalt"
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-parchment-line bg-parchment-soft text-ink shadow-sm hover:bg-parchment-deep disabled:opacity-35"
              >
                <Minus className="h-5 w-5" />
              </TactileButton>
              <span className="w-10 text-center font-serif text-4xl font-semibold text-claret-dark tabular-nums">
                {playerCount}
              </span>
              <TactileButton
                type="button"
                rippleColor="rgba(107, 40, 48, 0.25)"
                onClick={() => setPlayerCount((c) => Math.min(12, c + 1))}
                disabled={playerCount >= 12}
                aria-label="Oyuncu artır"
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-parchment-line bg-parchment-soft text-ink shadow-sm hover:bg-parchment-deep disabled:opacity-35"
              >
                <Plus className="h-5 w-5" />
              </TactileButton>
            </div>
          </div>

          <div className="flex items-center justify-between border-b border-parchment-line/80 pb-5">
            <span className="text-base font-medium text-ink">Casus Sayısı</span>
            <div className="flex items-center gap-4">
              <TactileButton
                type="button"
                rippleColor="rgba(107, 40, 48, 0.25)"
                onClick={() => setSpyCount((c) => Math.max(1, c - 1))}
                disabled={spyCount <= 1}
                aria-label="Casus azalt"
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-parchment-line bg-parchment-soft text-ink shadow-sm hover:bg-parchment-deep disabled:opacity-35"
              >
                <Minus className="h-5 w-5" />
              </TactileButton>
              <span className="w-10 text-center font-serif text-4xl font-semibold text-claret-dark tabular-nums">
                {spyCount}
              </span>
              <TactileButton
                type="button"
                rippleColor="rgba(107, 40, 48, 0.25)"
                onClick={() => setSpyCount((c) => Math.min(maxSpies, c + 1))}
                disabled={spyCount >= maxSpies}
                aria-label="Casus artır"
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-parchment-line bg-parchment-soft text-ink shadow-sm hover:bg-parchment-deep disabled:opacity-35"
              >
                <Plus className="h-5 w-5" />
              </TactileButton>
            </div>
          </div>

          <div>
            <TactileButton
              type="button"
              rippleColor="rgba(107, 40, 48, 0.16)"
              onClick={() => setShowNamesEditor((v) => !v)}
              className="rounded-lg px-2 py-1.5 text-sm font-medium text-ink-muted underline-offset-4 hover:text-ink hover:underline"
            >
              {showNamesEditor ? 'İsimleri Gizle' : 'İsimleri Düzenle'}
            </TactileButton>
            {showNamesEditor && (
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 card-enter">
                {Array.from({ length: playerCount }, (_, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={playerNames[idx] ?? ''}
                    onChange={(e) => {
                      const next = [...playerNames];
                      next[idx] = e.target.value;
                      setPlayerNames(next);
                    }}
                    placeholder={`Oyuncu ${idx + 1}`}
                    maxLength={20}
                    aria-label={`Oyuncu ${idx + 1} adı`}
                    className="min-h-[48px] w-full rounded-xl border border-parchment-line bg-parchment-soft px-3.5 text-base text-ink outline-none transition-all focus:border-claret focus:shadow-[0_0_0_3px_rgba(107,40,48,0.12)]"
                  />
                ))}
              </div>
            )}
          </div>

          <div className="pt-2">
            <TactileButton
              type="button"
              sheen
              silent
              onClick={dealRound}
              className="min-h-[56px] w-full rounded-xl bg-claret px-6 text-base font-medium text-parchment-soft shadow-[0_12px_28px_-14px_rgba(78,28,34,0.75)] hover:bg-claret-dark"
            >
              Kartları Dağıt
            </TactileButton>
          </div>
        </div>
        </FloralPanel>
      </section>
    );
  }

  if (phase === 'PASS_HIDDEN' || phase === 'PASS_REVEALED') {
    const isLast = currentPlayer + 1 >= playerCount;
    const isBackFailed = failedImages['card-back'];
    const isWordFailed = secretPair ? failedImages[secretPair.id] : true;

    return (
      <>
        {spyVignetteKey > 0 && (
          <div
            key={spyVignetteKey}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-30"
            style={{
              boxShadow: 'inset 0 0 130px 34px rgba(78, 28, 34, 0.55)',
              animation: 'vignettePulse 650ms ease-out forwards',
            }}
          />
        )}
        <section className="mx-auto flex w-full max-w-md flex-col items-center px-5 py-6 sm:py-8 card-enter">
          <div className="mb-3 flex w-full items-center justify-between">
            <span className="font-serif text-3xl font-semibold text-claret-dark sm:text-4xl">
              {activeNames[currentPlayer]}
            </span>
            <span className="text-sm font-medium text-ink-muted tabular-nums">
              {currentPlayer + 1} / {playerCount}
            </span>
          </div>

          {/* Visual pass-progress bar across players */}
          <div className="mb-6 flex w-full gap-1.5">
            {Array.from({ length: playerCount }, (_, i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                  i < currentPlayer
                    ? 'bg-olive'
                    : i === currentPlayer
                      ? 'bg-claret'
                      : 'bg-parchment-line/80'
                }`}
              />
            ))}
          </div>

          <div className="relative flex w-full justify-center">
            {phase === 'PASS_HIDDEN' && (
              <div
                aria-hidden="true"
                className="animate-pulse-ring pointer-events-none absolute inset-x-0 top-0 mx-auto aspect-[62/92] w-full max-w-[300px] rounded-2xl border border-claret/30 sm:max-w-[330px]"
              />
            )}

            <div
              key={`player-card-${currentPlayer}`}
              className="flip-scene card-draw-cinema aspect-[62/92] w-full max-w-[300px] sm:max-w-[330px]"
            >
            <div
              className={`flip-inner h-full w-full ${
                phase === 'PASS_REVEALED' ? 'is-flipped' : ''
              }`}
            >
              <button
                type="button"
                onClick={revealCard}
                disabled={phase === 'PASS_REVEALED'}
                aria-label="Kartı görmek için dokun"
                className="flip-face overflow-hidden rounded-2xl border border-parchment-line bg-parchment-deep shadow-[0_22px_42px_-20px_rgba(43,33,31,0.55)] transition-transform active:scale-[0.97]"
              >
                {isBackFailed ? (
                  <div className="flex h-full w-full items-center justify-center bg-claret-dark font-serif text-3xl text-parchment-soft">
                    Sözcük Avı
                  </div>
                ) : (
                  <img
                    src={CARD_BACK_IMAGE}
                    alt="Sözcük Avı kart arkası"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    onError={() => setFailedImages((p) => ({ ...p, 'card-back': true }))}
                    className="h-full w-full object-cover"
                  />
                )}
              </button>

              <div
                className={`flip-face flip-face-back overflow-hidden rounded-2xl ${
                  isCurrentSpy
                    ? 'animate-spy-glow'
                    : 'shadow-[0_22px_42px_-20px_rgba(78,28,34,0.5)]'
                }`}
              >
                {isCurrentSpy ? (
                  <div className="flex h-full w-full flex-col items-center justify-between bg-claret-dark px-7 py-10 text-center text-parchment-soft">
                    <div className="h-px w-14 bg-parchment-soft/35" />
                    <div>
                      <h2 className="font-serif text-[44px] font-bold leading-[1.06] tracking-wide text-parchment-soft sm:text-[50px]">
                        SEN CASUSSUN!
                      </h2>
                      <TulipDivider className="mx-auto my-5 h-6 w-36 text-rose-petal" />
                      <p className="text-xs tracking-wide text-parchment-soft/75">
                        Kategori
                      </p>
                      <p className="mt-1.5 font-serif text-3xl font-medium text-parchment-soft">
                        {secretPair?.category}
                      </p>
                    </div>
                    <div className="h-px w-14 bg-parchment-soft/35" />
                  </div>
                ) : isWordFailed || !secretPair ? (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-claret-tint px-6 text-center">
                    <h2 className="font-serif text-5xl font-semibold text-claret-dark">
                      {secretPair?.term}
                    </h2>
                  </div>
                ) : (
                  <img
                    src={secretPair.leftImage}
                    alt={secretPair.term}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    onError={() => {
                      if (secretPair) {
                        setFailedImages((p) => ({ ...p, [secretPair.id]: true }));
                      }
                    }}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-7 w-full max-w-[300px] sm:max-w-[330px]">
          {phase === 'PASS_HIDDEN' ? (
            <TactileButton
              type="button"
              sheen
              silent
              onClick={revealCard}
              className="flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-xl bg-claret px-6 text-base font-medium text-parchment-soft shadow-[0_12px_28px_-14px_rgba(78,28,34,0.75)] hover:bg-claret-dark"
            >
              <Eye className="h-5 w-5" />
              <span>Kartı Gör</span>
            </TactileButton>
          ) : (
            <TactileButton
              type="button"
              sheen
              silent
              onClick={hideAndNext}
              className="flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-xl bg-ink px-6 text-base font-medium text-parchment-soft shadow-[0_12px_28px_-14px_rgba(43,33,31,0.7)] hover:bg-claret-dark"
            >
              <EyeOff className="h-5 w-5" />
              <span>{isLast ? 'Tartışmayı Başlat' : 'Gizle ve Devret'}</span>
            </TactileButton>
          )}
        </div>
      </section>
      </>
    );
  }

  if (phase === 'DISCUSS') {
    return (
      <section className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-5 sm:py-10 card-enter">
        <FloralPanel accent="claret" className="px-5 py-7 sm:px-9 sm:py-9">
        <div className="mb-8 flex items-center justify-between border-b border-parchment-line/80 pb-5">
          <div className="flex items-center gap-4">
            <TimerRing
              remaining={timerSeconds}
              total={DISCUSSION_SECONDS}
              size={84}
              strokeWidth={5}
              label={formatTime(timerSeconds)}
              urgent={timerSeconds <= 20 && timerRunning}
            />
            <div>
              <p className="text-xs font-medium tracking-wide text-ink-muted">Tartışma</p>
              <p className="mt-0.5 font-serif text-2xl font-semibold text-claret-dark sm:text-3xl">
                {spyCount} Casus
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <TactileButton
              type="button"
              rippleColor="rgba(107, 40, 48, 0.25)"
              onClick={() => setTimerRunning((r) => !r)}
              aria-label={timerRunning ? 'Duraklat' : 'Başlat'}
              className="flex h-12 w-12 items-center justify-center rounded-xl border border-parchment-line bg-parchment-soft text-ink shadow-sm hover:bg-parchment-deep"
            >
              {timerRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </TactileButton>
            <TactileButton
              type="button"
              rippleColor="rgba(107, 40, 48, 0.25)"
              onClick={() => {
                setTimerRunning(false);
                setTimerSeconds(DISCUSSION_SECONDS);
              }}
              aria-label="Süreyi sıfırla"
              className="flex h-12 w-12 items-center justify-center rounded-xl border border-parchment-line bg-parchment-soft text-ink shadow-sm hover:bg-parchment-deep"
            >
              <RotateCcw className="h-5 w-5" />
            </TactileButton>
          </div>
        </div>

        <div className="mb-3 flex items-center justify-between text-xs sm:text-sm text-ink-muted">
          <span>Tahmin</span>
          <span className="tabular-nums font-medium text-ink">
            {selectedSuspects.length} / {spyCount}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {activeNames.map((name, idx) => {
            const isSelected = selectedSuspects.includes(idx);
            return (
              <TactileButton
                key={idx}
                type="button"
                rippleColor={
                  isSelected
                    ? 'rgba(250, 246, 240, 0.5)'
                    : 'rgba(107, 40, 48, 0.22)'
                }
                onClick={() => toggleSuspect(idx)}
                className={`min-h-[60px] rounded-xl border px-3 text-base font-medium truncate shadow-sm ${
                  isSelected
                    ? 'border-claret bg-claret text-parchment-soft shadow-[0_10px_22px_-12px_rgba(78,28,34,0.8)]'
                    : 'border-parchment-line bg-parchment-soft text-ink hover:border-claret/55 hover:bg-claret-tint/45'
                }`}
              >
                {name}
              </TactileButton>
            );
          })}
        </div>

        <div className="mt-9">
          <TactileButton
            type="button"
            sheen
            onClick={revealResults}
            className="min-h-[58px] w-full rounded-xl bg-claret px-6 text-base font-medium text-parchment-soft shadow-[0_12px_28px_-14px_rgba(78,28,34,0.75)] hover:bg-claret-dark"
          >
            Casusları Göster
          </TactileButton>
        </div>
        </FloralPanel>
      </section>
    );
  }

  const caughtCount = selectedSuspects.filter((idx) => spyIndices.includes(idx)).length;
  const resultLabel =
    selectedSuspects.length === 0
      ? null
      : caughtCount === spyCount
        ? 'Casus Bulundu'
        : caughtCount > 0
          ? `${caughtCount} / ${spyCount} Bulundu`
          : 'Casus Kaçtı';

  return (
    <>
      <PetalBurst triggerKey={burstKey} kind="celebrate" />
      <section className="mx-auto w-full max-w-lg px-4 py-8 text-center sm:px-5 sm:py-10 card-enter">
        <FloralPanel accent={caughtCount === spyCount && selectedSuspects.length > 0 ? 'olive' : 'claret'} className="px-6 py-8 sm:px-10 sm:py-10">
        {resultLabel && (
          <p
            className={`mb-2 text-xs font-semibold tracking-wide sm:text-sm ${
              caughtCount === spyCount ? 'text-olive-dark' : 'text-claret'
            }`}
          >
            {resultLabel}
          </p>
        )}

        <p className="text-xs text-ink-muted">
          {spyCount === 1 ? 'Casus' : 'Casuslar'}
        </p>
        <h1 className="mt-1 font-serif text-5xl font-semibold text-claret-dark sm:text-6xl">
          {spyIndices.map((i) => activeNames[i]).join(' · ')}
        </h1>
        <TulipDivider className="mx-auto my-5 h-7 w-44 text-claret" />

        <div className="my-5 flex flex-col items-center">
          {secretPair && (
            <div className="deal-in aspect-[62/92] w-44 overflow-hidden rounded-xl border border-parchment-line shadow-[0_18px_36px_-18px_rgba(78,28,34,0.5)] sm:w-52">
              {failedImages[secretPair.id] ? (
                <div className="flex h-full w-full items-center justify-center bg-claret-tint px-3 font-serif text-2xl font-semibold text-claret-dark">
                  {secretPair.term}
                </div>
              ) : (
                <img
                  src={secretPair.leftImage}
                  alt={secretPair.term}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((p) => ({ ...p, [secretPair.id]: true }))
                  }
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          )}
          <p className="mt-3 text-sm text-ink-muted">{secretPair?.category}</p>
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <TactileButton
            type="button"
            sheen
            onClick={dealRound}
            className="min-h-[54px] flex-1 rounded-xl bg-claret px-6 text-base font-medium text-parchment-soft shadow-[0_12px_28px_-14px_rgba(78,28,34,0.75)] hover:bg-claret-dark whitespace-nowrap"
          >
            Yeni Tur
          </TactileButton>
          <TactileButton
            type="button"
            rippleColor="rgba(107, 40, 48, 0.2)"
            onClick={() => setPhase('SETUP')}
            className="min-h-[54px] flex-1 rounded-xl border border-parchment-line bg-parchment-soft px-6 text-base font-medium text-ink hover:bg-parchment-deep whitespace-nowrap"
          >
            Ayarlar
          </TactileButton>
        </div>
        <TactileButton
          type="button"
          rippleColor="rgba(107, 40, 48, 0.16)"
          onClick={onExit}
          className="mt-4 rounded-lg px-4 py-2 text-sm text-ink-muted hover:text-ink"
        >
          Ana Menü
        </TactileButton>
        </FloralPanel>
      </section>
    </>
  );
}
