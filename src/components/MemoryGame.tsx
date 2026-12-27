import { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { CARD_BACK_IMAGE, WORD_PAIRS, shuffleArray } from '../data/words';
import { sound } from '../utils/sound';
import { TactileButton } from './TactileButton';
import { BurstKind, PetalBurst, TulipDivider, FloralPanel } from './TulipMotifs';

interface MemoryCard {
  uid: string;
  pairId: string;
  side: 'left' | 'right';
  label: string;
  image: string;
  matched: boolean;
}

interface MemoryGameProps {
  soundEnabled: boolean;
  onExit: () => void;
}

const PAIR_OPTIONS = [6, 8, 10, 12, 20] as const;

type Phase = 'SETUP' | 'PLAYING' | 'FINISHED';

export function MemoryGame({ soundEnabled, onExit }: MemoryGameProps) {
  const [phase, setPhase] = useState<Phase>('SETUP');
  const [pairCount, setPairCount] = useState<number>(8);
  const [playerCount, setPlayerCount] = useState<number>(2);
  const [playerNames, setPlayerNames] = useState<string[]>([
    'Oyuncu 1',
    'Oyuncu 2',
    'Oyuncu 3',
    'Oyuncu 4',
  ]);

  const [dealSeed, setDealSeed] = useState<number>(0);
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [scores, setScores] = useState<number[]>([0, 0]);
  const [currentPlayer, setCurrentPlayer] = useState<number>(0);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [justMatchedIds, setJustMatchedIds] = useState<string[]>([]);
  const [missIndices, setMissIndices] = useState<number[]>([]);
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [turnStatus, setTurnStatus] = useState<'IDLE' | 'MATCH' | 'MISS'>('IDLE');
  const [scorePopup, setScorePopup] = useState<{ player: number; key: number } | null>(null);
  const [burst, setBurst] = useState<{ key: number; kind: BurstKind }>({ key: 0, kind: 'match' });
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const timerRef = useRef<number | null>(null);
  const popupKeyRef = useRef(0);
  const lastLayoutRef = useRef<string>('');

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const activeNames = useMemo(
    () =>
      Array.from({ length: playerCount }, (_, idx) => {
        const raw = playerNames[idx]?.trim();
        return raw && raw.length > 0 ? raw : `Oyuncu ${idx + 1}`;
      }),
    [playerCount, playerNames]
  );

  const triggerBurst = (kind: BurstKind) => {
    setBurst((prev) => ({ key: prev.key + 1, kind }));
  };

  const startGame = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const chosenPairs = shuffleArray(WORD_PAIRS).slice(0, pairCount);
    const baseDeck: MemoryCard[] = chosenPairs.flatMap((pair) => [
      {
        uid: `${pair.id}-left`,
        pairId: pair.id,
        side: 'left' as const,
        label: pair.term,
        image: pair.leftImage,
        matched: false,
      },
      {
        uid: `${pair.id}-right`,
        pairId: pair.id,
        side: 'right' as const,
        label: pair.turkish,
        image: pair.rightImage,
        matched: false,
      },
    ]);

    let shuffledDeck = shuffleArray(baseDeck);
    let signature = shuffledDeck.map((c) => c.uid).join(',');
    let attempts = 0;
    while (signature === lastLayoutRef.current && attempts < 5 && shuffledDeck.length > 2) {
      shuffledDeck = shuffleArray(baseDeck);
      signature = shuffledDeck.map((c) => c.uid).join(',');
      attempts += 1;
    }
    lastLayoutRef.current = signature;

    setCards(shuffledDeck);
    setScores(Array.from({ length: playerCount }, () => 0));
    setCurrentPlayer(0);
    setFlippedIndices([]);
    setJustMatchedIds([]);
    setMissIndices([]);
    setIsChecking(false);
    setTurnStatus('IDLE');
    setScorePopup(null);
    setDealSeed((s) => s + 1);
    sound.dealCascade(soundEnabled);
    setPhase('PLAYING');
  };

  const handleCardClick = (index: number) => {
    if (phase !== 'PLAYING' || isChecking) return;
    const card = cards[index];
    if (!card || card.matched) return;
    if (flippedIndices.includes(index)) return;

    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(8);
      } catch {
        // ignore
      }
    }

    sound.flip(soundEnabled);
    const nextFlipped = [...flippedIndices, index];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length < 2) return;

    setIsChecking(true);
    const [firstIdx, secondIdx] = nextFlipped;
    const first = cards[firstIdx];
    const second = cards[secondIdx];

    if (first.pairId === second.pairId) {
      setTurnStatus('MATCH');
      setJustMatchedIds([first.uid, second.uid]);
      sound.match(soundEnabled);
      triggerBurst('match');
      popupKeyRef.current += 1;
      setScorePopup({ player: currentPlayer, key: popupKeyRef.current });

      timerRef.current = window.setTimeout(() => {
        const updatedCards = cards.map((item, idx) =>
          idx === firstIdx || idx === secondIdx ? { ...item, matched: true } : item
        );
        const updatedScores = scores.map((score, idx) =>
          idx === currentPlayer ? score + 1 : score
        );
        setCards(updatedCards);
        setScores(updatedScores);
        setFlippedIndices([]);
        setJustMatchedIds([]);
        setIsChecking(false);
        setTurnStatus('IDLE');

        if (updatedCards.every((item) => item.matched)) {
          sound.roundEnd(soundEnabled);
          triggerBurst('celebrate');
          setPhase('FINISHED');
        }
        timerRef.current = null;
      }, 760);
    } else {
      setTurnStatus('MISS');
      sound.mismatch(soundEnabled);
      timerRef.current = window.setTimeout(() => {
        setMissIndices([firstIdx, secondIdx]);
        window.setTimeout(() => {
          setFlippedIndices([]);
          setMissIndices([]);
          setCurrentPlayer((prev) => (prev + 1) % playerCount);
          setIsChecking(false);
          setTurnStatus('IDLE');
        }, 320);
        timerRef.current = null;
      }, 760);
    }
  };

  const matchedPairs = cards.filter((c) => c.matched).length / 2;
  const progressPct = pairCount > 0 ? Math.round((matchedPairs / pairCount) * 100) : 0;

  const gridClass = useMemo(() => {
    if (pairCount <= 6) return 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-4 max-w-2xl xl:max-w-3xl';
    if (pairCount <= 8) return 'grid-cols-4 sm:grid-cols-4 lg:grid-cols-4 max-w-3xl xl:max-w-4xl';
    if (pairCount <= 10) return 'grid-cols-4 sm:grid-cols-5 lg:grid-cols-5 max-w-4xl xl:max-w-5xl';
    if (pairCount <= 12) return 'grid-cols-4 sm:grid-cols-6 lg:grid-cols-6 max-w-5xl xl:max-w-6xl';
    return 'grid-cols-4 sm:grid-cols-5 lg:grid-cols-8 xl:grid-cols-10 max-w-6xl 2xl:max-w-[1440px]';
  }, [pairCount]);

  if (phase === 'SETUP') {
    return (
      <section className="mx-auto w-full max-w-xl px-4 py-6 sm:px-5 sm:py-10 lg:py-14 card-enter">
        <FloralPanel accent="olive" className="px-6 py-8 sm:px-10 sm:py-10">
          <div className="mb-8 text-center">
            <h1 className="font-serif text-5xl font-semibold tracking-tight text-claret-dark sm:text-6xl">
              Hafıza
            </h1>
            <TulipDivider className="mx-auto mt-3 h-7 w-48 text-olive" />
          </div>

        <div className="space-y-7">
          <div>
            <p className="mb-2.5 text-xs font-medium tracking-wide text-ink-muted">
              Çift Sayısı
            </p>
            <div className="grid grid-cols-5 gap-2 rounded-xl bg-parchment-deep p-1.5">
              {PAIR_OPTIONS.map((count) => (
                <TactileButton
                  key={count}
                  type="button"
                  onClick={() => setPairCount(count)}
                  rippleColor={
                    pairCount === count
                      ? 'rgba(250, 246, 240, 0.5)'
                      : 'rgba(107, 40, 48, 0.22)'
                  }
                  className={`min-h-[48px] rounded-lg text-base font-medium tabular-nums sm:min-h-[52px] ${
                    pairCount === count
                      ? 'bg-claret text-parchment-soft shadow-sm'
                      : 'text-ink-muted hover:bg-parchment-soft/60 hover:text-ink'
                  }`}
                >
                  {count}
                </TactileButton>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2.5 text-xs font-medium tracking-wide text-ink-muted">
              Oyuncu Sayısı
            </p>
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-parchment-deep p-1.5">
              {[2, 3, 4].map((count) => (
                <TactileButton
                  key={count}
                  type="button"
                  onClick={() => setPlayerCount(count)}
                  rippleColor={
                    playerCount === count
                      ? 'rgba(250, 246, 240, 0.5)'
                      : 'rgba(107, 40, 48, 0.22)'
                  }
                  className={`min-h-[48px] rounded-lg text-base font-medium tabular-nums sm:min-h-[52px] ${
                    playerCount === count
                      ? 'bg-claret text-parchment-soft shadow-sm'
                      : 'text-ink-muted hover:bg-parchment-soft/60 hover:text-ink'
                  }`}
                >
                  {count}
                </TactileButton>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2.5 text-xs font-medium tracking-wide text-ink-muted">
              Oyuncular
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                  className="min-h-[50px] w-full rounded-xl border border-parchment-line bg-parchment-soft px-4 text-base text-ink outline-none transition-all placeholder:text-ink-muted/60 focus:border-claret focus:shadow-[0_0_0_3px_rgba(107,40,48,0.12)]"
                />
              ))}
            </div>
          </div>

          <div className="pt-2">
            <TactileButton
              type="button"
              sheen
              silent
              onClick={startGame}
              className="min-h-[56px] w-full rounded-xl bg-claret px-6 text-base font-medium text-parchment-soft shadow-[0_12px_28px_-14px_rgba(78,28,34,0.75)] hover:bg-claret-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-claret"
            >
              Başlat
            </TactileButton>
          </div>
        </div>
        </FloralPanel>
      </section>
    );
  }

  if (phase === 'FINISHED') {
    const ranking = activeNames
      .map((name, idx) => ({ name, score: scores[idx] ?? 0, idx }))
      .sort((a, b) => b.score - a.score);
    const topScore = ranking[0]?.score ?? 0;
    const winners = ranking.filter((r) => r.score === topScore);
    const isTie = winners.length > 1;

    return (
      <>
        <PetalBurst triggerKey={burst.key} kind={burst.kind} />
        <section className="mx-auto w-full max-w-lg px-4 py-8 text-center sm:px-5 sm:py-12 card-enter">
          <FloralPanel accent="olive" className="px-6 py-9 sm:px-10 sm:py-11">
            <p className="text-xs font-medium tracking-wide text-ink-muted">Hafıza</p>
            <h1 className="mt-2 font-serif text-5xl font-semibold text-claret-dark sm:text-6xl">
              {isTie ? 'Berabere' : winners[0]?.name}
            </h1>
            <TulipDivider className="mx-auto my-5 h-7 w-48 text-olive" />

          <div className="divide-y divide-parchment-line/80 border-y border-parchment-line/80">
            {ranking.map((entry, pos) => (
              <div
                key={entry.idx}
                className="flex items-center justify-between py-4 text-left slide-in-bottom"
                style={{ animationDelay: `${pos * 70}ms` }}
              >
                <div className="flex items-center gap-3.5">
                  <span className="w-6 text-sm font-medium text-ink-muted tabular-nums">
                    {pos + 1}.
                  </span>
                  <span
                    className={`text-lg font-medium ${
                      entry.score === topScore ? 'text-claret-dark' : 'text-ink'
                    }`}
                  >
                    {entry.name}
                  </span>
                </div>
                <span className="font-serif text-3xl font-semibold text-ink tabular-nums">
                  {entry.score}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <TactileButton
              type="button"
              sheen
              onClick={startGame}
              className="min-h-[54px] flex-1 rounded-xl bg-claret px-6 text-base font-medium text-parchment-soft shadow-[0_10px_24px_-12px_rgba(78,28,34,0.7)] hover:bg-claret-dark whitespace-nowrap"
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

  return (
    <>
      <PetalBurst triggerKey={burst.key} kind={burst.kind} />
      <section className="mx-auto w-full max-w-[1480px] px-3 py-4 sm:px-6 sm:py-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 sm:mb-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {activeNames.map((name, idx) => {
              const isActive = idx === currentPlayer;
              const showPopup = scorePopup && scorePopup.player === idx;
              return (
                <div
                  key={idx}
                  className={`relative flex items-baseline gap-2.5 pb-1.5 transition-all duration-200 ${
                    isActive
                      ? 'border-b-2 border-claret text-claret-dark scale-[1.03]'
                      : 'border-b-2 border-transparent text-ink-muted opacity-80'
                  }`}
                >
                  <span
                    className={`text-sm sm:text-base ${
                      isActive ? 'font-semibold' : 'font-normal'
                    }`}
                  >
                    {name}
                  </span>
                  <span className="font-serif text-2xl font-semibold tabular-nums sm:text-3xl">
                    {scores[idx] ?? 0}
                  </span>
                  {showPopup && (
                    <span
                      key={scorePopup.key}
                      aria-hidden="true"
                      className="animate-float-score pointer-events-none absolute -top-2 left-1/2 font-serif text-2xl font-bold text-olive-dark"
                    >
                      +1
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-4 text-xs sm:text-sm text-ink-muted">
            {turnStatus === 'MATCH' && (
              <span className="font-semibold text-olive-dark slide-in-bottom">
                Eşleşti
              </span>
            )}
            {turnStatus === 'MISS' && (
              <span className="font-medium text-claret slide-in-bottom">
                Sıra geçiyor
              </span>
            )}
            <span className="tabular-nums font-semibold text-ink">
              {matchedPairs} / {pairCount}
            </span>
            <div className="flex items-center gap-1">
              <TactileButton
                type="button"
                rippleColor="rgba(107, 40, 48, 0.22)"
                onClick={startGame}
                aria-label="Yeniden başlat"
                title="Yeniden başlat"
                className="flex h-11 w-11 items-center justify-center rounded-lg text-ink-muted hover:bg-parchment-deep hover:text-ink"
              >
                <RotateCcw className="h-4 w-4 sm:h-5 sm:w-5" />
              </TactileButton>
              <TactileButton
                type="button"
                rippleColor="rgba(107, 40, 48, 0.22)"
                onClick={() => setPhase('SETUP')}
                aria-label="Ayarlar"
                title="Ayarlar"
                className="flex h-11 w-11 items-center justify-center rounded-lg text-ink-muted hover:bg-parchment-deep hover:text-ink"
              >
                <SlidersHorizontal className="h-4 w-4 sm:h-5 sm:w-5" />
              </TactileButton>
            </div>
          </div>
        </div>

        {/* Smooth matched pairs progress visualization */}
        <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-parchment-deep/90 sm:mb-7">
          <div
            className="h-full rounded-full bg-gradient-to-r from-claret via-rose-petal to-olive transition-all duration-500 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className={`mx-auto grid gap-2 sm:gap-3.5 lg:gap-4 ${gridClass}`}>
          {cards.map((card, idx) => {
            const isFlipped = card.matched || flippedIndices.includes(idx);
            const isJustMatched = justMatchedIds.includes(card.uid);
            const isMiss = missIndices.includes(idx);
            const isBackFailed = failedImages['card-back'];
            const isFrontFailed = failedImages[card.uid];

            return (
              <button
                key={`${dealSeed}-${card.uid}`}
                type="button"
                onClick={() => handleCardClick(idx)}
                disabled={card.matched || isChecking}
                aria-label={isFlipped ? card.label : 'Kapalı kart'}
                style={{ animationDelay: `${Math.min(idx * 26, 480)}ms` }}
                className={`deal-in flip-scene group aspect-[62/92] w-full rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-claret ${
                  card.matched
                    ? 'opacity-80'
                    : 'transition-transform duration-150 hover:-translate-y-1 active:scale-[0.95]'
                } ${isJustMatched ? 'animate-match-pop' : ''} ${
                  isMiss ? 'animate-taboo-shake' : ''
                }`}
              >
                <div className={`flip-inner h-full w-full ${isFlipped ? 'is-flipped' : ''}`}>
                  <div className="flip-face overflow-hidden rounded-xl border border-parchment-line/90 bg-parchment-deep shadow-[0_8px_20px_-12px_rgba(43,33,31,0.45)] transition-shadow group-hover:shadow-[0_16px_28px_-14px_rgba(107,40,48,0.5)]">
                    {isBackFailed ? (
                      <div className="flex h-full w-full items-center justify-center bg-claret-dark p-2 text-center font-serif text-sm text-parchment-soft">
                        Sözcük Avı
                      </div>
                    ) : (
                      <img
                        src={CARD_BACK_IMAGE}
                        alt="Sözcük Avı kart arkası"
                        referrerPolicy="no-referrer"
                        draggable={false}
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, 'card-back': true }))
                        }
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div
                    className={`flip-face flip-face-back relative overflow-hidden rounded-xl shadow-[0_10px_24px_-12px_rgba(43,33,31,0.45)] ${
                      isJustMatched ? 'animate-shimmer ring-2 ring-olive' : ''
                    } ${
                      card.matched
                        ? 'ring-2 ring-olive/80'
                        : card.side === 'left'
                          ? 'ring-1 ring-claret/40'
                          : 'ring-1 ring-olive/40'
                    } bg-parchment-soft`}
                  >
                    {isFrontFailed ? (
                      <div
                        className={`flex h-full w-full items-center justify-center p-2 text-center font-serif text-base font-semibold leading-snug ${
                          card.side === 'left'
                            ? 'bg-claret-tint text-claret-dark'
                            : 'bg-olive-tint text-olive-dark'
                        }`}
                      >
                        {card.label}
                      </div>
                    ) : (
                      <img
                        src={card.image}
                        alt={card.label}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [card.uid]: true }))
                        }
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
