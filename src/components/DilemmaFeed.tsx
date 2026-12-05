import { MotionConfig } from 'motion/react';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type TouchEvent,
} from 'react';
import { createInitialMockDilemmas } from '../data/mockDilemmas';
import {
  applyVoteToDilemmas,
  createDilemmaRecord,
  filterActiveDilemmas,
  getFocusWindowSlots,
  promoteDilemmaToFront,
  wrapIndex,
  type Dilemma,
  type DurationMinutes,
  type VoteChoice,
} from '../utils/dilemmaLogic';
import { AskDilemmaModal } from './AskDilemmaModal';
import {
  DeskQueueScene,
  MobileQueueStrip,
  type CrowdDeliveryEvent,
  type VoteReactionEvent,
} from './DeskQueueScene';
import { DilemmaItem } from './DilemmaItem';
import { IkillemLogo } from './IkillemLogo';

const DEVICE_ID_KEY = 'ikillem_device_id';
const VOTES_STORAGE_KEY = 'ikillem_user_votes';
const CUSTOM_DILEMMAS_KEY = 'ikillem_custom_dilemmas';
const ANIMATIONS_PAUSED_KEY = 'ikillem_animations_paused';

function readStoredVotes(): Record<string, VoteChoice> {
  try {
    const raw = localStorage.getItem(VOTES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function readStoredCustomDilemmas(): Dilemma[] {
  try {
    const raw = localStorage.getItem(CUSTOM_DILEMMAS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem(DEVICE_ID_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `dev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(DEVICE_ID_KEY, generated);
    return generated;
  } catch {
    return `dev-${Date.now()}`;
  }
}

function hydrateInitialDilemmas(): {
  dilemmas: Dilemma[];
  votes: Record<string, VoteChoice>;
  deviceId: string;
} {
  const now = Date.now();
  const base = createInitialMockDilemmas(now);
  const custom = readStoredCustomDilemmas();
  const votes = readStoredVotes();
  const deviceId = getOrCreateDeviceId();

  const merged = [...custom, ...base].map((d) => {
    const userChoice = votes[d.id];
    if (!userChoice) return d;
    return {
      ...d,
      votes_a: userChoice === 'A' ? d.votes_a + 1 : d.votes_a,
      votes_b: userChoice === 'B' ? d.votes_b + 1 : d.votes_b,
    };
  });

  return { dilemmas: merged, votes, deviceId };
}

export function DilemmaFeed() {
  const [initialData] = useState(hydrateInitialDilemmas);
  const [dilemmas, setDilemmas] = useState<Dilemma[]>(initialData.dilemmas);
  const [userVotes, setUserVotes] = useState<Record<string, VoteChoice>>(initialData.votes);
  const [deviceId] = useState<string>(initialData.deviceId);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [isAskModalOpen, setIsAskModalOpen] = useState<boolean>(false);

  // Monotonic infinite scroll cursor + direction for seamless circular scrolling
  const [scrollCursor, setScrollCursor] = useState<number>(0);
  const [scrollDirection, setScrollDirection] = useState<1 | -1>(1);
  const [focusedOption, setFocusedOption] = useState<VoteChoice>('A');
  const [isWheelSpinning, setIsWheelSpinning] = useState<boolean>(false);
  const [animationsPaused, setAnimationsPaused] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ANIMATIONS_PAUSED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [lastVoteEvent, setLastVoteEvent] = useState<VoteReactionEvent | null>(null);
  const [crowdDeliveryEvent, setCrowdDeliveryEvent] = useState<CrowdDeliveryEvent | null>(null);

  const centerStreamRef = useRef<HTMLDivElement | null>(null);
  const isHoveringFeedRef = useRef<boolean>(false);
  const lastClickZoneRef = useRef<'feed' | 'outside'>('outside');
  const wheelLockRef = useRef<number>(0);
  const wheelLastEventMsRef = useRef<number>(0);
  const wheelLastDeltaAbsRef = useRef<number>(0);
  const wheelGestureActiveRef = useRef<boolean>(false);
  const wheelDeltaAccRef = useRef<number>(0);
  const touchStartYRef = useRef<number | null>(null);
  const voteSeqRef = useRef<number>(0);
  const deliverySeqRef = useRef<number>(0);
  const spinTimersRef = useRef<number[]>([]);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const scrollCursorRef = useRef<number>(0);
  scrollCursorRef.current = scrollCursor;

  const clearSpinTimers = useCallback(() => {
    spinTimersRef.current.forEach((id) => window.clearTimeout(id));
    spinTimersRef.current = [];
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  const toggleAnimationsPaused = useCallback(() => {
    setAnimationsPaused((prev) => {
      const next = !prev;
      if (next) {
        clearSpinTimers();
        setIsWheelSpinning(false);
      }
      try {
        localStorage.setItem(ANIMATIONS_PAUSED_KEY, String(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, [clearSpinTimers]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 30_000);
    return () => {
      window.clearInterval(timer);
      clearSpinTimers();
    };
  }, [clearSpinTimers]);

  const activeDilemmas = useMemo(
    () => filterActiveDilemmas(dilemmas, nowMs),
    [dilemmas, nowMs]
  );

  const activeDilemmaIndex = wrapIndex(scrollCursor, activeDilemmas.length);

  const windowSlots = useMemo(
    () => getFocusWindowSlots(activeDilemmas, scrollCursor),
    [activeDilemmas, scrollCursor]
  );

  const stepCursor = useCallback(
    (delta: number) => {
      if (activeDilemmas.length === 0 || delta === 0) return;
      clearSpinTimers();
      setIsWheelSpinning(false);
      setFocusedOption('A');
      setScrollDirection(delta > 0 ? 1 : -1);
      setScrollCursor((prev) => prev + delta);
    },
    [activeDilemmas.length, clearSpinTimers]
  );

  // Crowd click choreography: character walks across to left front while center wheel spins & letter tab hands off
  const handleSelectFromCrowd = useCallback(
    (targetDilemmaId: string, crowdIndex: number) => {
      if (activeDilemmas.length === 0) return;
      const targetItem = activeDilemmas.find((d) => d.id === targetDilemmaId);
      if (!targetItem) return;

      clearSpinTimers();

      const originActiveIdx = wrapIndex(
        scrollCursorRef.current,
        activeDilemmas.length
      );

      deliverySeqRef.current += 1;
      setCrowdDeliveryEvent({
        dilemmaId: targetDilemmaId,
        crowdIndex,
        seq: deliverySeqRef.current,
      });

      // When animations are paused, promote cleanly and immediately without slot-spinning
      if (animationsPaused) {
        setDilemmas((prevDilemmas) => {
          const activeIds = new Set(
            filterActiveDilemmas(prevDilemmas, Date.now()).map((d) => d.id)
          );
          const activeSubset = prevDilemmas.filter((d) => activeIds.has(d.id));
          const promoted = promoteDilemmaToFront(
            activeSubset,
            targetDilemmaId,
            originActiveIdx
          );
          const expired = prevDilemmas.filter((d) => !activeIds.has(d.id));
          setScrollDirection(-1);
          setScrollCursor(promoted.newActiveIndex);
          return [...promoted.dilemmas, ...expired];
        });
        setIsWheelSpinning(false);
        return;
      }

      setIsWheelSpinning(true);

      const spinDirection: 1 | -1 = Math.random() > 0.35 ? 1 : -1;
      const baseDelays = [72, 86, 104, 128, 156, 190, 230];
      const extraDelay = Math.floor(Math.random() * 45);
      const stepDelays = [...baseDelays, 260 + extraDelay];

      let elapsed = 0;
      stepDelays.forEach((stepMs, idx) => {
        elapsed += stepMs;
        const isFinal = idx === stepDelays.length - 1;
        const timerId = window.setTimeout(() => {
          if (!isFinal) {
            setScrollDirection(spinDirection);
            setScrollCursor((prev) => prev + spinDirection);
            return;
          }

          // Final landing tick: insert the crowd member's dilemma cleanly at the original front queue index
          setDilemmas((prevDilemmas) => {
            const activeIds = new Set(
              filterActiveDilemmas(prevDilemmas, Date.now()).map((d) => d.id)
            );
            const activeSubset = prevDilemmas.filter((d) => activeIds.has(d.id));
            const promoted = promoteDilemmaToFront(
              activeSubset,
              targetDilemmaId,
              originActiveIdx
            );
            const expired = prevDilemmas.filter((d) => !activeIds.has(d.id));
            setScrollDirection(-1);
            setScrollCursor(promoted.newActiveIndex);
            return [...promoted.dilemmas, ...expired];
          });

          setIsWheelSpinning(false);
        }, elapsed);
        spinTimersRef.current.push(timerId);
      });
    },
    [activeDilemmas, animationsPaused, clearSpinTimers]
  );

  const handleVote = useCallback(
    (dilemmaId: string, choice: VoteChoice) => {
      if (isWheelSpinning) return;
      const result = applyVoteToDilemmas(dilemmas, dilemmaId, choice, userVotes);
      if (!result.didVote) return;

      setDilemmas(result.dilemmas);
      setUserVotes(result.votes);

      voteSeqRef.current += 1;
      setLastVoteEvent({
        dilemmaId,
        choice,
        seq: voteSeqRef.current,
      });

      try {
        localStorage.setItem(VOTES_STORAGE_KEY, JSON.stringify(result.votes));
      } catch {
        // Ignore storage quota errors
      }

      // Automatically advance to the next question right after showing the percentage fill
      const votedSlot = windowSlots.find((s) => s.dilemma?.id === dilemmaId);
      if (votedSlot && votedSlot.offset >= 0 && activeDilemmas.length > 1) {
        const stepsToNext = votedSlot.offset + 1;
        if (autoAdvanceTimerRef.current !== null) {
          window.clearTimeout(autoAdvanceTimerRef.current);
        }
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          autoAdvanceTimerRef.current = null;
          setFocusedOption('A');
          setScrollDirection(1);
          setScrollCursor((prev) => prev + stepsToNext);
        }, 750);
      }
    },
    [activeDilemmas.length, dilemmas, isWheelSpinning, userVotes, windowSlots]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isAskModalOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        stepCursor(1);
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        stepCursor(-1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setFocusedOption('A');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setFocusedOption('B');
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (target && (target.tagName === 'BUTTON' || target.tagName === 'A')) {
          return;
        }
        const centerDilemma = activeDilemmas[activeDilemmaIndex];
        if (!centerDilemma || userVotes[centerDilemma.id]) return;
        e.preventDefault();
        handleVote(centerDilemma.id, focusedOption);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeDilemmaIndex,
    activeDilemmas,
    focusedOption,
    handleVote,
    isAskModalOpen,
    stepCursor,
    userVotes,
  ]);

  useEffect(() => {
    const handleWindowPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (target && centerStreamRef.current?.contains(target)) {
        lastClickZoneRef.current = 'feed';
      } else {
        lastClickZoneRef.current = 'outside';
      }
    };
    window.addEventListener('pointerdown', handleWindowPointerDown, true);
    return () => window.removeEventListener('pointerdown', handleWindowPointerDown, true);
  }, []);

  useEffect(() => {
    const handleNativeWheel = (e: globalThis.WheelEvent) => {
      if (isAskModalOpen) return;
      if (e.ctrlKey) return;

      const target = e.target as Node | null;
      const hoveredFeed =
        isHoveringFeedRef.current ||
        Boolean(target && centerStreamRef.current?.contains(target));
      const lastClickedFeed = lastClickZoneRef.current === 'feed';

      if (!hoveredFeed && !lastClickedFeed) {
        if (window.innerWidth >= 1024) {
          e.preventDefault();
        }
        return;
      }

      // Prevent touchpad pull-to-refresh / overscroll bounce when scrolling questions
      e.preventDefault();

      if (isWheelSpinning) return;

      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaY) < 8) {
        return;
      }

      const now = Date.now();
      const gapMs = now - wheelLastEventMsRef.current;
      const rawDeltaY = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
      const absDelta = Math.abs(rawDeltaY);
      const prevAbs = wheelLastDeltaAbsRef.current;
      wheelLastEventMsRef.current = now;
      wheelLastDeltaAbsRef.current = absDelta;

      // Any pause >115ms between wheel events indicates a new gesture/tick rather than inertia tail
      if (gapMs > 115) {
        wheelDeltaAccRef.current = 0;
        wheelGestureActiveRef.current = false;
      }

      // Absorb remaining touchpad momentum tail from the current flick unless user sharply re-accelerates
      if (wheelGestureActiveRef.current) {
        const elapsedSinceStep = now - wheelLockRef.current;
        const sharpNewSurge =
          elapsedSinceStep > 280 &&
          absDelta >= 28 &&
          absDelta > prevAbs * 1.65 + 16;
        if (!sharpNewSurge) {
          return;
        }
        wheelGestureActiveRef.current = false;
        wheelDeltaAccRef.current = 0;
      }

      if (now - wheelLockRef.current < 280) return;

      if (
        wheelDeltaAccRef.current !== 0 &&
        Math.sign(rawDeltaY) !== 0 &&
        Math.sign(rawDeltaY) !== Math.sign(wheelDeltaAccRef.current)
      ) {
        wheelDeltaAccRef.current = 0;
      }

      wheelDeltaAccRef.current += rawDeltaY;
      if (Math.abs(wheelDeltaAccRef.current) >= 46) {
        const direction = wheelDeltaAccRef.current > 0 ? 1 : -1;
        stepCursor(direction);
        wheelDeltaAccRef.current = 0;
        wheelLockRef.current = now;
        wheelGestureActiveRef.current = true;
      }
    };

    window.addEventListener('wheel', handleNativeWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleNativeWheel);
  }, [isAskModalOpen, isWheelSpinning, stepCursor]);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartYRef.current === null || isWheelSpinning) return;
    const diff = touchStartYRef.current - e.changedTouches[0].clientY;
    if (Math.abs(diff) > 35) {
      stepCursor(diff > 0 ? 1 : -1);
    }
    touchStartYRef.current = null;
  };

  const handleCreateDilemma = (payload: {
    question: string;
    optionA: string;
    optionB: string;
    durationMinutes: DurationMinutes;
  }) => {
    const created = createDilemmaRecord({
      ...payload,
      deviceId,
      nowMs: Date.now(),
    });
    if (!created) return;

    clearSpinTimers();
    setIsWheelSpinning(false);
    setNowMs(Date.now());
    setDilemmas((prev) => [created, ...prev]);
    setFocusedOption('A');
    setScrollDirection(-1);
    setScrollCursor(0);

    try {
      const prevCustom = readStoredCustomDilemmas();
      localStorage.setItem(
        CUSTOM_DILEMMAS_KEY,
        JSON.stringify([created, ...prevCustom])
      );
    } catch {
      // Ignore storage quota errors
    }
  };

  const hasTopEdge = windowSlots[0]?.dilemma !== null;
  const hasBottomEdge = windowSlots[windowSlots.length - 1]?.dilemma !== null;

  const maskGradient =
    hasTopEdge && hasBottomEdge
      ? 'linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)'
      : hasTopEdge
        ? 'linear-gradient(to bottom, transparent 0%, black 12%, black 100%)'
        : hasBottomEdge
          ? 'linear-gradient(to bottom, black 0%, black 88%, transparent 100%)'
          : 'none';

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-active-index={activeDilemmaIndex}
        data-scroll-cursor={scrollCursor}
        data-spinning={isWheelSpinning ? 'true' : 'false'}
        data-animations-paused={animationsPaused ? 'true' : 'false'}
        className="relative flex min-h-screen w-full justify-center overscroll-none bg-[#F7F4EE] lg:h-dvh lg:overflow-hidden"
      >
        {/* Full-Viewport Flanking Three.js Stage (Left Desk+4 Queue & Right 28-Person Crowd) */}
        <DeskQueueScene
          dilemmas={activeDilemmas}
          scrollCursor={scrollCursor}
          activeIndex={activeDilemmaIndex}
          isWheelSpinning={isWheelSpinning}
          animationsPaused={animationsPaused}
          lastVoteEvent={lastVoteEvent}
          crowdDeliveryEvent={crowdDeliveryEvent}
          onJumpSteps={stepCursor}
          onSelectFromCrowd={handleSelectFromCrowd}
          onToggleAnimations={toggleAnimationsPaused}
        />

        {/* Centered Editorial Stream Column */}
        <div
          ref={centerStreamRef}
          data-testid="center-stream-column"
          onPointerEnter={() => {
            isHoveringFeedRef.current = true;
          }}
          onPointerMove={() => {
            isHoveringFeedRef.current = true;
          }}
          onPointerLeave={() => {
            isHoveringFeedRef.current = false;
          }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative z-10 flex min-h-screen w-full max-w-[540px] flex-col overscroll-none bg-white sm:border-x sm:border-[#E5E3DD] lg:h-dvh"
        >
          {/* Unified Stream Header with Full-Bleed Bottom Hairline */}
          <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[#E5E3DD] px-5 py-2.5 sm:px-7">
            <div className="flex items-baseline gap-3">
              <IkillemLogo animationsPaused={animationsPaused} />
            </div>

            <button
              type="button"
              onClick={() => setIsAskModalOpen(true)}
              className="min-h-[38px] whitespace-nowrap shrink-0 rounded-full bg-[#191919] px-5 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191919]"
            >
              Sor
            </button>
          </header>

        {/* 5-Item Ergonomic Wheel Focus Window ([-1, 0, 1, 2, 3]) */}
        <main
          className="relative flex flex-1 min-h-0 flex-col justify-center overflow-hidden"
          data-testid="focus-window"
          style={
            maskGradient === 'none'
              ? undefined
              : {
                  maskImage: maskGradient,
                  WebkitMaskImage: maskGradient,
                }
          }
        >
          {activeDilemmas.length === 0 ? (
            <div className="px-6 py-24 text-center">
              <p className="font-serif text-lg text-[#444444]">
                Şu an aktif ikilem bulunmuyor.
              </p>
              <button
                type="button"
                onClick={() => setIsAskModalOpen(true)}
                className="mt-4 min-h-[44px] rounded-full border border-[#191919] px-5 py-2 text-sm font-medium text-[#191919] transition-colors hover:bg-[#191919] hover:text-white"
              >
                İlk ikilemi sen sor
              </button>
            </div>
          ) : (
            <div className="flex flex-col">
              {windowSlots.map((slot) => {
                if (!slot.dilemma) return null;

                return (
                    <DilemmaItem
                      key={slot.virtualIndex}
                      dilemma={slot.dilemma}
                      offset={slot.offset}
                      direction={scrollDirection}
                      userVote={userVotes[slot.dilemma.id]}
                      focusedOption={slot.offset === 0 ? focusedOption : undefined}
                      animationsPaused={animationsPaused}
                      nowMs={nowMs}
                      onVote={handleVote}
                      onFocusClick={() => stepCursor(slot.offset)}
                      onOptionFocus={slot.offset === 0 ? setFocusedOption : undefined}
                    />
                );
              })}
            </div>
          )}
        </main>

        {/* Compact Infinite Navigation Strip */}
        <footer className="flex shrink-0 items-center justify-between gap-4 border-t border-[#E5E3DD] px-5 py-2 text-xs text-[#6B6B6B] sm:px-7">
          <span className="hidden truncate sm:inline">
            ↑ ↓ Soru · ← → Cevap · Space/Enter Seç
          </span>
          <span className="truncate sm:hidden">Kaydır · Dokun ve seç</span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={activeDilemmas.length <= 1 || isWheelSpinning}
              onClick={() => stepCursor(-1)}
              className="min-h-[34px] whitespace-nowrap shrink-0 rounded-md border border-[#E2E0DA] px-3 py-1 font-medium text-[#333333] transition-colors hover:border-[#191919] focus-visible:outline-2 focus-visible:outline-[#191919] disabled:cursor-not-allowed disabled:opacity-35"
            >
              ↑ Önceki
            </button>
            <button
              type="button"
              disabled={activeDilemmas.length <= 1 || isWheelSpinning}
              onClick={() => stepCursor(1)}
              className="min-h-[34px] whitespace-nowrap shrink-0 rounded-md border border-[#E2E0DA] px-3 py-1 font-medium text-[#333333] transition-colors hover:border-[#191919] focus-visible:outline-2 focus-visible:outline-[#191919] disabled:cursor-not-allowed disabled:opacity-35"
            >
              Sonraki ↓
            </button>
          </div>
        </footer>

        {/* Mobile / Tablet (<1024px) Interactive Queue Strip */}
        <MobileQueueStrip
          dilemmasCount={activeDilemmas.length}
          scrollCursor={scrollCursor}
          activeIndex={activeDilemmaIndex}
          onJumpSteps={stepCursor}
        />
      </div>

        <AskDilemmaModal
          isOpen={isAskModalOpen}
          onClose={() => setIsAskModalOpen(false)}
          onSubmit={handleCreateDilemma}
        />
      </div>
    </MotionConfig>
  );
}
