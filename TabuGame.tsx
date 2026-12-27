import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Pause, Play, SkipForward, X } from 'lucide-react';
import {
  WordPair,
  drawNextWordPair,
  shuffleArray,
} from '../data/words';
import { sound } from '../utils/sound';
import { TactileButton } from './TactileButton';
import { TimerRing } from './TimerRing';
import {
  BurstKind,
  FloralPanel,
  PetalBurst,
  TulipDivider,
} from './TulipMotifs';

interface TabuGameProps {
  soundEnabled: boolean;
  onExit: () => void;
}

type Phase = 'SETUP' | 'HANDOFF' | 'PLAYING' | 'ROUND_SUMMARY' | 'FINISHED';
type CardEnterDir = 'right' | 'left' | 'bottom';

interface RoundLogEntry {
  word: string;
  outcome: 'correct' | 'taboo' | 'pass';
}

const DURATION_OPTIONS = [60, 90, 120] as const;
const ROUND_OPTIONS = [2, 3, 4] as const;
const MAX_PASSES = 3;
const TABU_CYCLE_KEY = 'sozcuk_avi_tabu_cycle';

export function TabuGame({ soundEnabled, onExit }: TabuGameProps) {
  const [phase, setPhase] = useState<Phase>('SETUP');
  const [teamNames, setTeamNames] = useState<[string, string]>(['Takım A', 'Takım B']);
  const [duration, setDuration] = useState<number>(60);
  const [roundsPerTeam, setRoundsPerTeam] = useState<number>(3);

  const [scores, setScores] = useState<[number, number]>([0, 0]);
  const [turnIndex, setTurnIndex] = useState<number>(0);
  const [currentCard, setCurrentCard] = useState<WordPair | null>(null);
  const [displayTabooWords, setDisplayTabooWords] = useState<string[]>([]);
  const [cardAnimKey, setCardAnimKey] = useState<number>(0);
  const [enterDir, setEnterDir] = useState<CardEnterDir>('right');

  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [passesLeft, setPassesLeft] = useState<number>(MAX_PASSES);
  const [roundLog, setRoundLog] = useState<RoundLogEntry[]>([]);
  const [flash, setFlash] = useState<'none' | 'correct' | 'taboo' | 'pass'>('none');
  const [scorePopup, setScorePopup] = useState<{ text: string; tone: 'olive' | 'claret'; key: number } | null>(null);
  const [burst, setBurst] = useState<{ key: number; kind: BurstKind }>({ key: 0, kind: 'correct' });
  const [vignetteKey, setVignetteKey] = useState<number>(0);

  const flashTimerRef = useRef<number | null>(null);
  const prevTimeRef = useRef<number>(duration);
  const popupKeyRef = useRef(0);

  const totalTurns = roundsPerTeam * 2;
  const activeTeam: 0 | 1 = (turnIndex % 2) as 0 | 1;
  const currentRoundNumber = Math.floor(turnIndex / 2) + 1;
  const displayTeamNames: [string, string] = [
    teamNames[0].trim() || 'Takım A',
    teamNames[1].trim() || 'Takım B',
  ];

  const triggerBurst = useCallback((kind: BurstKind) => {
    setBurst((prev) => ({ key: prev.key + 1, kind }));
  }, []);

  const triggerFlash = useCallback((kind: 'correct' | 'taboo' | 'pass') => {
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    setFlash(kind);
    flashTimerRef.current = window.setTimeout(() => {
      setFlash('none');
      flashTimerRef.current = null;
    }, 340);
  }, []);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  const drawCard = useCallback((dir: CardEnterDir) => {
    const { pair } = drawNextWordPair(TABU_CYCLE_KEY);
    setCurrentCard(pair);
    setDisplayTabooWords(shuffleArray(pair.tabooWords));
    setEnterDir(dir);
    setCardAnimKey((k) => k + 1);
  }, []);

  const advanceCard = useCallback(
    (dir: CardEnterDir) => {
      drawCard(dir);
    },
    [drawCard]
  );

  const handleCorrect = useCallback(() => {
    if (phase !== 'PLAYING' || isPaused || !currentCard) return;
    sound.correct(soundEnabled);
    setScores((prev) => {
      const next: [number, number] = [...prev];
      next[activeTeam] += 1;
      return next;
    });
    setRoundLog((prev) => [...prev, { word: currentCard.term, outcome: 'correct' }]);
    popupKeyRef.current += 1;
    setScorePopup({ text: '+1', tone: 'olive', key: popupKeyRef.current });
    triggerBurst('correct');
    triggerFlash('correct');
    advanceCard('right');
  }, [phase, isPaused, currentCard, soundEnabled, activeTeam, triggerBurst, triggerFlash, advanceCard]);

  const handleTaboo = useCallback(() => {
    if (phase !== 'PLAYING' || isPaused || !currentCard) return;
    sound.taboo(soundEnabled);
    setScores((prev) => {
      const next: [number, number] = [...prev];
      next[activeTeam] -= 1;
      return next;
    });
    setRoundLog((prev) => [...prev, { word: currentCard.term, outcome: 'taboo' }]);
    popupKeyRef.current += 1;
    setScorePopup({ text: '-1', tone: 'claret', key: popupKeyRef.current });
    setVignetteKey((k) => k + 1);
    triggerFlash('taboo');
    advanceCard('left');
  }, [phase, isPaused, currentCard, soundEnabled, activeTeam, triggerFlash, advanceCard]);

  const handlePass = useCallback(() => {
    if (phase !== 'PLAYING' || isPaused || passesLeft <= 0 || !currentCard) return;
    sound.pass(soundEnabled);
    setPassesLeft((prev) => prev - 1);
    setRoundLog((prev) => [...prev, { word: currentCard.term, outcome: 'pass' }]);
    triggerFlash('pass');
    advanceCard('bottom');
  }, [phase, isPaused, passesLeft, currentCard, soundEnabled, triggerFlash, advanceCard]);

  useEffect(() => {
    if (phase !== 'PLAYING' || isPaused) return;
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          sound.roundEnd(soundEnabled);
          setPhase('ROUND_SUMMARY');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase, isPaused, soundEnabled]);

  useEffect(() => {
    if (phase === 'PLAYING' && !isPaused && timeLeft > 0 && timeLeft <= 10 && timeLeft !== prevTimeRef.current) {
      sound.tick(soundEnabled);
    }
    prevTimeRef.current = timeLeft;
  }, [phase, isPaused, timeLeft, soundEnabled]);

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === ' ') {
        e.preventDefault();
        setIsPaused((p) => !p);
      } else if (key === 'd' || key === 'arrowright') {
        handleCorrect();
      } else if (key === 't' || key === 'arrowleft') {
        handleTaboo();
      } else if (key === 'p' || key === 'arrowdown') {
        handlePass();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleCorrect, handleTaboo, handlePass]);

  const startMatch = () => {
    setScores([0, 0]);
    setTurnIndex(0);
    setTimeLeft(duration);
    setPassesLeft(MAX_PASSES);
    setRoundLog([]);
    setIsPaused(false);
    setScorePopup(null);
    drawCard('bottom');
    setPhase('HANDOFF');
  };

  const startRound = () => {
    setTimeLeft(duration);
    setPassesLeft(MAX_PASSES);
    setRoundLog([]);
    setIsPaused(false);
    setScorePopup(null);
    setEnterDir('bottom');
    setCardAnimKey((k) => k + 1);
    sound.cardDraw(soundEnabled);
    setPhase('PLAYING');
  };

  const goNextTurn = () => {
    if (turnIndex + 1 >= totalTurns) {
      sound.roundEnd(soundEnabled);
      triggerBurst('celebrate');
      setPhase('FINISHED');
      return;
    }
    setTurnIndex((prev) => prev + 1);
    advanceCard('right');
    setPhase('HANDOFF');
  };

  const roundCorrect = roundLog.filter((e) => e.outcome === 'correct').length;
  const roundTaboo = roundLog.filter((e) => e.outcome === 'taboo').length;
  const roundPass = roundLog.filter((e) => e.outcome === 'pass').length;
  const roundNet = roundCorrect - roundTaboo;

  const minScore = Math.min(0, scores[0], scores[1]);
  const s0Adj = scores[0] - minScore + 1;
  const s1Adj = scores[1] - minScore + 1;
  const teamARatio = Math.round((s0Adj / (s0Adj + s1Adj)) * 100);

  if (phase === 'SETUP') {
    return (
      <section className="mx-auto w-full max-w-xl px-4 py-6 sm:px-5 sm:py-10 lg:py-14 card-enter">
        <FloralPanel accent="claret" className="px-6 py-8 sm:px-10 sm:py-10">
          <div className="mb-8 text-center">
            <h1 className="font-serif text-5xl font-semibold tracking-tight text-claret-dark sm:text-6xl">
              Tabu
            </h1>
            <TulipDivider className="mx-auto mt-3 h-7 w-48 text-claret" />
          </div>

        <div className="space-y-7">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="team-a-input"
                className="mb-2 block text-xs font-medium tracking-wide text-claret"
              >
                1. Takım
              </label>
              <input
                id="team-a-input"
                type="text"
                value={teamNames[0]}
                onChange={(e) => setTeamNames([e.target.value, teamNames[1]])}
                placeholder="Takım A"
                maxLength={22}
                className="min-h-[52px] w-full rounded-xl border border-parchment-line bg-parchment-soft px-4 text-base text-ink outline-none transition-all focus:border-claret focus:shadow-[0_0_0_3px_rgba(107,40,48,0.12)]"
              />
            </div>
            <div>
              <label
                htmlFor="team-b-input"
                className="mb-2 block text-xs font-medium tracking-wide text-olive-dark"
              >
                2. Takım
              </label>
              <input
                id="team-b-input"
                type="text"
                value={teamNames[1]}
                onChange={(e) => setTeamNames([teamNames[0], e.target.value])}
                placeholder="Takım B"
                maxLength={22}
                className="min-h-[52px] w-full rounded-xl border border-parchment-line bg-parchment-soft px-4 text-base text-ink outline-none transition-all focus:border-olive focus:shadow-[0_0_0_3px_rgba(83,86,52,0.14)]"
              />
            </div>
          </div>

          <div>
            <p className="mb-2.5 text-xs font-medium tracking-wide text-ink-muted">
              Tur Süresi
            </p>
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-parchment-deep p-1.5">
              {DURATION_OPTIONS.map((sec) => (
                <TactileButton
                  key={sec}
                  type="button"
                  onClick={() => setDuration(sec)}
                  rippleColor={
                    duration === sec
                      ? 'rgba(250, 246, 240, 0.5)'
                      : 'rgba(107, 40, 48, 0.22)'
                  }
                  className={`min-h-[48px] rounded-lg text-base font-medium tabular-nums sm:min-h-[52px] ${
                    duration === sec
                      ? 'bg-claret text-parchment-soft shadow-sm'
                      : 'text-ink-muted hover:bg-parchment-soft/60 hover:text-ink'
                  }`}
                >
                  {sec} sn
                </TactileButton>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2.5 text-xs font-medium tracking-wide text-ink-muted">
              Takım Başına Tur
            </p>
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-parchment-deep p-1.5">
              {ROUND_OPTIONS.map((r) => (
                <TactileButton
                  key={r}
                  type="button"
                  onClick={() => setRoundsPerTeam(r)}
                  rippleColor={
                    roundsPerTeam === r
                      ? 'rgba(250, 246, 240, 0.5)'
                      : 'rgba(107, 40, 48, 0.22)'
                  }
                  className={`min-h-[48px] rounded-lg text-base font-medium tabular-nums sm:min-h-[52px] ${
                    roundsPerTeam === r
                      ? 'bg-claret text-parchment-soft shadow-sm'
                      : 'text-ink-muted hover:bg-parchment-soft/60 hover:text-ink'
                  }`}
                >
                  {r} tur
                </TactileButton>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <TactileButton
              type="button"
              sheen
              onClick={startMatch}
              className="min-h-[56px] w-full rounded-xl bg-claret px-6 text-base font-medium text-parchment-soft shadow-[0_12px_28px_-14px_rgba(78,28,34,0.75)] hover:bg-claret-dark"
            >
              Başlat
            </TactileButton>
          </div>
        </div>
        </FloralPanel>
      </section>
    );
  }

  if (phase === 'HANDOFF') {
    return (
      <section className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-8 text-center sm:px-5 sm:py-14 card-enter">
        <FloralPanel accent={activeTeam === 0 ? 'claret' : 'olive'} className="w-full px-6 py-10 sm:px-10 sm:py-12">
        <div className="mb-10 flex w-full items-center justify-between border-b border-parchment-line/80 pb-4 text-sm sm:text-base">
          <div className="flex items-baseline gap-2.5">
            <span className={activeTeam === 0 ? 'font-semibold text-claret-dark' : 'text-ink-muted'}>
              {displayTeamNames[0]}
            </span>
            <span className="font-serif text-3xl font-semibold text-ink tabular-nums">
              {scores[0]}
            </span>
          </div>
          <span className="text-xs font-medium text-ink-muted tabular-nums">
            {currentRoundNumber} / {roundsPerTeam}
          </span>
          <div className="flex items-baseline gap-2.5">
            <span className="font-serif text-3xl font-semibold text-ink tabular-nums">
              {scores[1]}
            </span>
            <span className={activeTeam === 1 ? 'font-semibold text-olive-dark' : 'text-ink-muted'}>
              {displayTeamNames[1]}
            </span>
          </div>
        </div>

        <p className="text-xs font-medium tracking-wide text-ink-muted">Sıra</p>
        <h1
          className={`mt-2 font-serif text-5xl font-semibold tracking-tight sm:text-7xl ${
            activeTeam === 0 ? 'text-claret-dark' : 'text-olive-dark'
          }`}
        >
          {displayTeamNames[activeTeam]}
        </h1>
        <TulipDivider className={`mx-auto my-5 h-7 w-44 ${activeTeam === 0 ? 'text-claret' : 'text-olive'}`} />
        <p className="text-sm text-ink-muted tabular-nums sm:text-base">
          {duration} sn · {MAX_PASSES} pas
        </p>

        <TactileButton
          type="button"
          sheen
          silent
          onClick={startRound}
          className={`mt-9 min-h-[60px] w-full max-w-xs rounded-xl px-8 text-lg font-medium text-parchment-soft shadow-[0_14px_30px_-14px_rgba(78,28,34,0.75)] ${
            activeTeam === 0
              ? 'bg-claret hover:bg-claret-dark'
              : 'bg-olive hover:bg-olive-dark'
          }`}
        >
          Turu Başlat
        </TactileButton>
        </FloralPanel>
      </section>
    );
  }

  if (phase === 'ROUND_SUMMARY') {
    const isFinalTurn = turnIndex + 1 >= totalTurns;
    return (
      <section className="mx-auto w-full max-w-lg px-4 py-8 text-center sm:px-5 sm:py-10 card-enter">
        <FloralPanel accent={activeTeam === 0 ? 'claret' : 'olive'} className="px-6 py-8 sm:px-10 sm:py-10">
        <p className="text-xs font-medium tracking-wide text-ink-muted">
          {displayTeamNames[activeTeam]} · {currentRoundNumber}. Tur
        </p>
        <h1 className="mt-2 font-serif text-7xl font-semibold text-claret-dark tabular-nums">
          {roundNet > 0 ? `+${roundNet}` : roundNet}
        </h1>

        <div className="my-6 grid grid-cols-3 divide-x divide-parchment-line/80 border-y border-parchment-line/80 py-4">
          <div>
            <p className="text-xs text-ink-muted">Doğru</p>
            <p className="mt-1 font-serif text-4xl font-semibold text-olive-dark tabular-nums">
              {roundCorrect}
            </p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">Tabu</p>
            <p className="mt-1 font-serif text-4xl font-semibold text-claret tabular-nums">
              {roundTaboo}
            </p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">Pas</p>
            <p className="mt-1 font-serif text-4xl font-semibold text-ink tabular-nums">
              {roundPass}
            </p>
          </div>
        </div>

        {roundLog.length > 0 && (
          <div className="mb-7 max-h-52 overflow-y-auto px-1">
            <ul className="divide-y divide-parchment-line/60 text-left">
              {roundLog.map((entry, i) => (
                <li
                  key={`${entry.word}-${i}`}
                  className="flex items-center justify-between py-2.5 text-sm slide-in-bottom"
                  style={{ animationDelay: `${Math.min(i * 45, 320)}ms` }}
                >
                  <span className="font-serif text-xl font-medium text-ink">
                    {entry.word}
                  </span>
                  <span
                    className={`flex items-center gap-1 text-xs font-medium ${
                      entry.outcome === 'correct'
                        ? 'text-olive-dark'
                        : entry.outcome === 'taboo'
                          ? 'text-claret'
                          : 'text-ink-muted'
                    }`}
                  >
                    {entry.outcome === 'correct' && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                    {entry.outcome === 'taboo' && <X className="h-3.5 w-3.5" strokeWidth={2.5} />}
                    {entry.outcome === 'pass' && <SkipForward className="h-3.5 w-3.5" />}
                    {entry.outcome === 'correct'
                      ? '+1'
                      : entry.outcome === 'taboo'
                        ? '-1'
                        : 'Pas'}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mb-8 flex items-center justify-center gap-8 text-sm sm:text-base">
          <div className="flex items-baseline gap-2">
            <span className="text-ink-muted">{displayTeamNames[0]}</span>
            <span className="font-serif text-3xl font-semibold text-ink tabular-nums">
              {scores[0]}
            </span>
          </div>
          <span className="text-parchment-line">/</span>
          <div className="flex items-baseline gap-2">
            <span className="text-ink-muted">{displayTeamNames[1]}</span>
            <span className="font-serif text-3xl font-semibold text-ink tabular-nums">
              {scores[1]}
            </span>
          </div>
        </div>

        <TactileButton
          type="button"
          sheen
          onClick={goNextTurn}
          className="min-h-[56px] w-full rounded-xl bg-claret px-6 text-base font-medium text-parchment-soft shadow-[0_12px_28px_-14px_rgba(78,28,34,0.75)] hover:bg-claret-dark"
        >
          {isFinalTurn ? 'Sonucu Gör' : 'Sonraki Takım'}
        </TactileButton>
        </FloralPanel>
      </section>
    );
  }

  if (phase === 'FINISHED') {
    const isTie = scores[0] === scores[1];
    const winnerIndex = scores[0] > scores[1] ? 0 : 1;

    return (
      <>
        <PetalBurst triggerKey={burst.key} kind={burst.kind} />
        <section className="mx-auto w-full max-w-lg px-4 py-8 text-center sm:px-5 sm:py-12 card-enter">
          <FloralPanel accent="claret" className="px-6 py-9 sm:px-10 sm:py-11">
          <p className="text-xs font-medium tracking-wide text-ink-muted">Tabu</p>
          <h1 className="mt-2 font-serif text-5xl font-semibold text-claret-dark sm:text-6xl">
            {isTie ? 'Berabere' : displayTeamNames[winnerIndex]}
          </h1>
          <TulipDivider className="mx-auto my-5 h-7 w-44 text-claret" />

          <div className="my-8 grid grid-cols-2 divide-x divide-parchment-line/80 border-y border-parchment-line/80 py-6">
            <div>
              <p className="text-sm text-ink-muted sm:text-base">{displayTeamNames[0]}</p>
              <p
                className={`mt-1 font-serif text-6xl font-semibold tabular-nums ${
                  !isTie && winnerIndex === 0 ? 'text-claret-dark' : 'text-ink'
                }`}
              >
                {scores[0]}
              </p>
            </div>
            <div>
              <p className="text-sm text-ink-muted sm:text-base">{displayTeamNames[1]}</p>
              <p
                className={`mt-1 font-serif text-6xl font-semibold tabular-nums ${
                  !isTie && winnerIndex === 1 ? 'text-olive-dark' : 'text-ink'
                }`}
              >
                {scores[1]}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <TactileButton
              type="button"
              sheen
              onClick={startMatch}
              className="min-h-[54px] flex-1 rounded-xl bg-claret px-6 text-base font-medium text-parchment-soft shadow-[0_12px_28px_-14px_rgba(78,28,34,0.75)] hover:bg-claret-dark whitespace-nowrap"
            >
              Tekrar Oyna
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

  const isUrgent = timeLeft <= 10;
  const enterClass =
    enterDir === 'right'
      ? 'slide-in-right'
      : enterDir === 'left'
        ? 'slide-in-left'
        : 'card-draw-cinema';

  return (
    <>
      <PetalBurst triggerKey={burst.key} kind={burst.kind} />
      {vignetteKey > 0 && (
        <div
          key={vignetteKey}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30"
          style={{
            boxShadow: 'inset 0 0 110px 28px rgba(107, 40, 48, 0.42)',
            animation: 'vignettePulse 420ms ease-out forwards',
          }}
        />
      )}

      <section className="mx-auto flex w-full max-w-lg flex-col px-4 py-4 sm:py-6 lg:max-w-xl">
        {/* Top scoreboard + radial timer */}
        <div className="mb-3 flex items-center justify-between gap-4">
          <div className="flex-1">
            <div className="mb-2 flex items-baseline justify-between gap-3 text-sm sm:text-base">
              <div
                className={`flex items-baseline gap-2 transition-opacity ${
                  activeTeam === 0 ? 'font-semibold text-claret-dark' : 'text-ink-muted opacity-75'
                }`}
              >
                <span className="truncate max-w-[115px] sm:max-w-[160px]">{displayTeamNames[0]}</span>
                <span className="font-serif text-2xl font-semibold tabular-nums sm:text-3xl">
                  {scores[0]}
                </span>
              </div>
              <div
                className={`flex items-baseline gap-2 transition-opacity ${
                  activeTeam === 1 ? 'font-semibold text-olive-dark' : 'text-ink-muted opacity-75'
                }`}
              >
                <span className="font-serif text-2xl font-semibold tabular-nums sm:text-3xl">
                  {scores[1]}
                </span>
                <span className="truncate max-w-[115px] sm:max-w-[160px]">{displayTeamNames[1]}</span>
              </div>
            </div>
            {/* Live visual balance bar between teams */}
            <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-olive/30">
              <div
                className="h-full bg-claret transition-all duration-500 ease-out"
                style={{ width: `${teamARatio}%` }}
              />
              <div className="h-full flex-1 bg-olive" />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <TimerRing
              remaining={timeLeft}
              total={duration}
              size={64}
              strokeWidth={4.5}
              urgent={isUrgent && !isPaused}
            />
            <TactileButton
              type="button"
              rippleColor="rgba(107, 40, 48, 0.22)"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Devam et' : 'Duraklat'}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-parchment-line/80 bg-parchment-soft text-ink-muted hover:bg-parchment-deep hover:text-ink"
            >
              {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </TactileButton>
          </div>
        </div>

        {/* Stacked physical deck illusion + active burgundy Tabu card */}
        <div className="relative mt-2 mb-6 sm:mt-4 sm:mb-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 translate-y-2.5 scale-[0.955] -rotate-[1.6deg] rounded-2xl border border-claret/15 bg-claret-tint/80"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 translate-y-1.5 scale-[0.978] rotate-[1.1deg] rounded-2xl border border-claret/20 bg-[#f4e4e1]"
          />

          {scorePopup && (
            <span
              key={scorePopup.key}
              aria-hidden="true"
              className={`animate-float-score pointer-events-none absolute -top-3 left-1/2 z-20 font-serif text-4xl font-bold drop-shadow-sm ${
                scorePopup.tone === 'olive' ? 'text-olive-dark' : 'text-claret'
              }`}
            >
              {scorePopup.text}
            </span>
          )}

          <div
            key={cardAnimKey}
            className={`relative z-10 animate-shimmer overflow-hidden rounded-2xl border shadow-[0_22px_46px_-20px_rgba(78,28,34,0.48)] ${enterClass} ${
              flash === 'taboo' ? 'animate-taboo-shake border-claret' : ''
            } ${
              flash === 'correct'
                ? 'border-olive bg-olive-tint'
                : 'border-claret/30 bg-[#f6e8e4]'
            }`}
          >
            <div className="bg-claret px-6 py-8 text-center sm:py-10">
              <h2 className="font-serif text-5xl font-semibold italic tracking-tight text-parchment-soft sm:text-6xl lg:text-[66px] lg:leading-[1.06]">
                {currentCard?.term}
              </h2>
            </div>

            <div className="px-6 py-5 sm:py-7">
              <ul className="divide-y divide-claret/15 text-center">
                {displayTabooWords.map((word) => (
                  <li
                    key={word}
                    className="py-3 font-serif text-2xl font-medium tracking-wide text-claret-dark sm:py-3.5 sm:text-[28px]"
                  >
                    {word}
                  </li>
                ))}
              </ul>
            </div>

            {isPaused && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-parchment/92 backdrop-blur-[3px] card-enter">
                <p className="font-serif text-4xl font-semibold text-claret-dark">Duraklatıldı</p>
                <TactileButton
                  type="button"
                  sheen
                  onClick={() => setIsPaused(false)}
                  className="mt-6 min-h-[52px] rounded-xl bg-claret px-8 text-base font-medium text-parchment-soft hover:bg-claret-dark"
                >
                  Devam Et
                </TactileButton>
              </div>
            )}
          </div>
        </div>

        {/* Large tactile smartboard & thumb action buttons */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
          <TactileButton
            type="button"
            rippleColor="rgba(107, 40, 48, 0.35)"
            onClick={handleTaboo}
            disabled={isPaused}
            className="flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-2xl border border-claret/35 bg-claret-tint px-2 py-2.5 text-claret-dark shadow-sm hover:bg-claret hover:text-parchment-soft disabled:opacity-45 sm:min-h-[86px]"
          >
            <X className="h-6 w-6" strokeWidth={2.3} />
            <span className="text-sm font-semibold whitespace-nowrap sm:text-base">Tabu</span>
            <span className="text-[11px] tabular-nums opacity-80 sm:text-xs">-1</span>
          </TactileButton>

          <TactileButton
            type="button"
            rippleColor="rgba(107, 40, 48, 0.22)"
            onClick={handlePass}
            disabled={isPaused || passesLeft <= 0}
            className="flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-2xl border border-parchment-line bg-parchment-soft px-2 py-2.5 text-ink shadow-sm hover:bg-parchment-deep disabled:opacity-35 sm:min-h-[86px]"
          >
            <SkipForward className="h-6 w-6" strokeWidth={2} />
            <span className="text-sm font-semibold whitespace-nowrap sm:text-base">Pas</span>
            <span className="text-[11px] tabular-nums text-ink-muted sm:text-xs">
              {passesLeft}/{MAX_PASSES}
            </span>
          </TactileButton>

          <TactileButton
            type="button"
            sheen
            onClick={handleCorrect}
            disabled={isPaused}
            className="flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-2xl bg-olive px-2 py-2.5 text-parchment-soft shadow-[0_10px_22px_-12px_rgba(62,64,37,0.8)] hover:bg-olive-dark disabled:opacity-45 sm:min-h-[86px]"
          >
            <Check className="h-6 w-6" strokeWidth={2.5} />
            <span className="text-sm font-semibold whitespace-nowrap sm:text-base">Doğru</span>
            <span className="text-[11px] tabular-nums opacity-85 sm:text-xs">+1</span>
          </TactileButton>
        </div>
      </section>
    </>
  );
}
