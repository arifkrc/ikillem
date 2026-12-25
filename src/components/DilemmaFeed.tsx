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
  computeQueuePartition,
  createDilemmaRecord,
  DEFAULT_ADVISOR_NAME,
  evaluateAnswerCrowdGrowth,
  filterActiveDilemmas,
  getFocusWindowSlots,
  INITIAL_UNLOCKED_COUNT,
  normalizeAdvisorName,
  OFFICE_QUEUE_CAPACITY,
  promoteDilemmaToFront,
  type Dilemma,
  type DurationMinutes,
  type VoteChoice,
} from '../utils/dilemmaLogic';
import { RIGHT_CROWD_SLOTS } from '../scene/deskQueueBuilders';
import { AnsweredModal } from './AnsweredModal';
import { AskDilemmaModal } from './AskDilemmaModal';
import {
  CertificateModal,
  pickRotatingCertificateTrio,
  type CertificateTrio,
  type CertificateVariant,
} from './CertificateModal';
import {
  DeskQueueScene,
  MobileQueueStrip,
  type ConsultantEntranceMode,
  type CrowdDeliveryEvent,
  type CrowdGrowthToast,
  type VoteReactionEvent,
} from './DeskQueueScene';
import { DilemmaItem } from './DilemmaItem';
import { IkillemLogo } from './IkillemLogo';
import { WelcomeNameModal } from './WelcomeNameModal';

const DEVICE_ID_KEY = 'ikillem_device_id';
const VOTES_STORAGE_KEY = 'ikillem_user_votes';
const CUSTOM_DILEMMAS_KEY = 'ikillem_custom_dilemmas';
const ANIMATIONS_PAUSED_KEY = 'ikillem_animations_paused';
const ADVISOR_NAME_SESSION_KEY = 'ikillem_session_advisor_name';
const UNLOCKED_COUNT_SESSION_KEY = 'ikillem_session_unlocked_count';

function readSessionAdvisorName(): string | null {
  try {
    const raw = sessionStorage.getItem(ADVISOR_NAME_SESSION_KEY);
    if (!raw || raw.trim().length === 0) return null;
    return normalizeAdvisorName(raw);
  } catch {
    return null;
  }
}

function readSessionPositiveInt(key: string, fallback: number, max: number): number {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isFinite(parsed) || parsed < 1) return fallback;
    return Math.min(max, parsed);
  } catch {
    return fallback;
  }
}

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
  const [isAnsweredModalOpen, setIsAnsweredModalOpen] = useState<boolean>(false);
  const [justVotedId, setJustVotedId] = useState<string | null>(null);
  const [selectedCertificate, setSelectedCertificate] =
    useState<CertificateVariant | null>(null);
  const [certificateTrio] = useState<CertificateTrio>(() =>
    pickRotatingCertificateTrio()
  );
  const [advisorName, setAdvisorName] = useState<string | null>(readSessionAdvisorName);
  const [consultantEntranceMode, setConsultantEntranceMode] =
    useState<ConsultantEntranceMode>(() =>
      readSessionAdvisorName() ? 'seated' : 'waiting'
    );
  const [unlockedCount, setUnlockedCount] = useState<number>(() => {
    const stored = readSessionPositiveInt(
      UNLOCKED_COUNT_SESSION_KEY,
      INITIAL_UNLOCKED_COUNT,
      120
    );
    const activeCount = filterActiveDilemmas(initialData.dilemmas, Date.now()).length;
    const answeredInActive = filterActiveDilemmas(initialData.dilemmas, Date.now()).filter((d) =>
      Boolean(initialData.votes[d.id])
    ).length;
    return Math.min(activeCount, Math.max(stored, answeredInActive + INITIAL_UNLOCKED_COUNT));
  });
  const [crowdToast, setCrowdToast] = useState<CrowdGrowthToast | null>(null);

  // Bounded progressive scroll cursor + direction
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
  const toastSeqRef = useRef<number>(0);
  const toastTimerRef = useRef<number | null>(null);
  const spinTimersRef = useRef<number[]>([]);
  const pendingPromoteRef = useRef<{ dilemmaId: string; apply: () => void } | null>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const scrollCursorRef = useRef<number>(0);
  scrollCursorRef.current = scrollCursor;

  const isWelcomeOpen = advisorName === null;

  const handleSetAdvisorName = useCallback((rawName: string) => {
    const clean = normalizeAdvisorName(rawName);
    setAdvisorName(clean);
    setConsultantEntranceMode((prev) => (prev === 'waiting' ? 'entering' : prev));
    try {
      sessionStorage.setItem(ADVISOR_NAME_SESSION_KEY, clean);
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const showCrowdToast = useCallback(
    (headline: string, tone: 'majority' | 'minority' | 'close') => {
      toastSeqRef.current += 1;
      setCrowdToast({ id: toastSeqRef.current, headline, tone });
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        toastTimerRef.current = null;
        setCrowdToast(null);
      }, 5000);
    },
    []
  );

  const persistUnlockedCount = useCallback((next: number) => {
    try {
      sessionStorage.setItem(UNLOCKED_COUNT_SESSION_KEY, String(next));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const clearSpinTimers = useCallback(() => {
    spinTimersRef.current.forEach((id) => window.clearTimeout(id));
    spinTimersRef.current = [];
    pendingPromoteRef.current = null;
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setJustVotedId(null);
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
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      clearSpinTimers();
    };
  }, [clearSpinTimers]);

  const activeDilemmas = useMemo(
    () => filterActiveDilemmas(dilemmas, nowMs),
    [dilemmas, nowMs]
  );

  const unlockedPool = useMemo(
    () => activeDilemmas.slice(0, Math.min(unlockedCount, activeDilemmas.length)),
    [activeDilemmas, unlockedCount]
  );

  // Keep only unanswered unlocked dilemmas in the live feed (plus the single just-voted item during its brief % reveal)
  const unlockedDilemmas = useMemo(
    () => unlockedPool.filter((d) => !userVotes[d.id] || d.id === justVotedId),
    [unlockedPool, userVotes, justVotedId]
  );

  const answeredDilemmas = useMemo(() => {
    const byId = new Map(activeDilemmas.map((d) => [d.id, d]));
    const orderedIds = Object.keys(userVotes).reverse();
    const list: Dilemma[] = [];
    for (const id of orderedIds) {
      const item = byId.get(id);
      if (item) list.push(item);
    }
    return list;
  }, [activeDilemmas, userVotes]);

  const answeredIds = useMemo(
    () => answeredDilemmas.map((d) => d.id),
    [answeredDilemmas]
  );

  const lockedCount = Math.max(0, activeDilemmas.length - unlockedPool.length);
  const maxCursor = Math.max(0, unlockedDilemmas.length - 1);
  const activeDilemmaIndex = Math.max(0, Math.min(scrollCursor, maxCursor));
  const answeredCount = answeredDilemmas.length;

  const { officeQueue, outsideQueue } = useMemo(
    () =>
      computeQueuePartition(
        unlockedDilemmas,
        activeDilemmaIndex,
        userVotes,
        OFFICE_QUEUE_CAPACITY
      ),
    [unlockedDilemmas, activeDilemmaIndex, userVotes]
  );

  useEffect(() => {
    if (scrollCursor > maxCursor) {
      setScrollCursor(maxCursor);
    }
  }, [maxCursor, scrollCursor]);

  const windowSlots = useMemo(
    () => getFocusWindowSlots(unlockedDilemmas, activeDilemmaIndex, { bounded: true }),
    [unlockedDilemmas, activeDilemmaIndex]
  );

  const stepCursor = useCallback(
    (delta: number) => {
      if (unlockedDilemmas.length === 0 || delta === 0) return;
      const current = Math.max(0, Math.min(scrollCursorRef.current, maxCursor));
      const next = Math.max(0, Math.min(maxCursor, current + delta));
      if (next === current) return;
      clearSpinTimers();
      setIsWheelSpinning(false);
      setFocusedOption('A');
      setScrollDirection(next > current ? 1 : -1);
      setScrollCursor(next);
    },
    [clearSpinTimers, maxCursor, unlockedDilemmas.length]
  );

  // Crowd click choreography: character walks across to left front while center wheel spins & letter tab hands off
  const handleSelectFromCrowd = useCallback(
    (targetDilemmaId: string, crowdIndex: number) => {
      if (activeDilemmas.length === 0) return;
      const targetIdxInFull = activeDilemmas.findIndex((d) => d.id === targetDilemmaId);
      if (targetIdxInFull === -1) return;

      clearSpinTimers();

      const originActiveIdx = Math.max(
        0,
        Math.min(scrollCursorRef.current, Math.max(0, unlockedDilemmas.length - 1))
      );

      const anchorId = unlockedDilemmas[originActiveIdx]?.id;

      deliverySeqRef.current += 1;
      setCrowdDeliveryEvent({
        dilemmaId: targetDilemmaId,
        crowdIndex,
        seq: deliverySeqRef.current,
      });

      const applyPromote = () => {
        setDilemmas((prevDilemmas) => {
          const activeIds = new Set(
            filterActiveDilemmas(prevDilemmas, Date.now()).map((d) => d.id)
          );
          const activeSubset = prevDilemmas.filter((d) => activeIds.has(d.id));
          const anchorIdxInActive = anchorId
            ? activeSubset.findIndex((d) => d.id === anchorId)
            : 0;
          const promoted = promoteDilemmaToFront(
            activeSubset,
            targetDilemmaId,
            anchorIdxInActive >= 0 ? anchorIdxInActive : 0
          );
          const expired = prevDilemmas.filter((d) => !activeIds.has(d.id));
          const nextCursor = promoted.dilemmas
            .filter((d) => !userVotes[d.id])
            .findIndex((d) => d.id === targetDilemmaId);
          setScrollDirection(-1);
          setScrollCursor(nextCursor >= 0 ? nextCursor : 0);
          return [...promoted.dilemmas, ...expired];
        });
      };

      // When animations are paused, promote cleanly and immediately without slot-spinning
      if (animationsPaused) {
        applyPromote();
        setIsWheelSpinning(false);
        return;
      }

      setIsWheelSpinning(true);

      const finishPromote = () => {
        if (!pendingPromoteRef.current || pendingPromoteRef.current.dilemmaId !== targetDilemmaId) {
          return;
        }
        const pending = pendingPromoteRef.current;
        pendingPromoteRef.current = null;
        spinTimersRef.current.forEach((id) => window.clearTimeout(id));
        spinTimersRef.current = [];
        pending.apply();
        setIsWheelSpinning(false);
      };

      pendingPromoteRef.current = {
        dilemmaId: targetDilemmaId,
        apply: applyPromote,
      };

      // Fallback only if rendering is paused/throttled (normally triggered when visitor steps into office)
      const timerId = window.setTimeout(finishPromote, 2600);
      spinTimersRef.current.push(timerId);
    },
    [activeDilemmas, animationsPaused, clearSpinTimers, unlockedDilemmas, userVotes]
  );

  const handleCrowdTravelerReady = useCallback((dilemmaId: string) => {
    const pending = pendingPromoteRef.current;
    if (!pending || pending.dilemmaId !== dilemmaId) return;
    pendingPromoteRef.current = null;
    spinTimersRef.current.forEach((id) => window.clearTimeout(id));
    spinTimersRef.current = [];
    pending.apply();
    setIsWheelSpinning(false);
  }, []);

  const handleVote = useCallback(
    (dilemmaId: string, choice: VoteChoice) => {
      if (isWheelSpinning) return;
      const result = applyVoteToDilemmas(dilemmas, dilemmaId, choice, userVotes);
      if (!result.didVote) return;

      setDilemmas(result.dilemmas);
      setUserVotes(result.votes);

      const updatedItem = result.dilemmas.find((d) => d.id === dilemmaId);
      let unlockedDelta = 0;

      if (updatedItem) {
        const outcome = evaluateAnswerCrowdGrowth({
          choice,
          votesA: updatedItem.votes_a,
          votesB: updatedItem.votes_b,
          currentCrowdCount: outsideQueue.length,
          maxCrowdCount: RIGHT_CROWD_SLOTS.length,
          lockedQuestionsCount: lockedCount,
        });
        unlockedDelta = outcome.unlockDelta;

        if (outcome.unlockDelta > 0) {
          const nextUnlocked = Math.min(
            activeDilemmas.length,
            unlockedCount + outcome.unlockDelta
          );
          setUnlockedCount(nextUnlocked);
          persistUnlockedCount(nextUnlocked);
        }
        showCrowdToast(outcome.headline, outcome.tone);
      }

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

      // Keep just-voted card briefly visible for its percentage fill & celebration,
      // then archive it cleanly into "Cevapladıklarım" while the next person walks in
      if (autoAdvanceTimerRef.current !== null) {
        window.clearTimeout(autoAdvanceTimerRef.current);
      }
      const votedIndexInFeed = unlockedDilemmas.findIndex((d) => d.id === dilemmaId);
      setJustVotedId(dilemmaId);
      setFocusedOption('A');
      setScrollDirection(1);
      autoAdvanceTimerRef.current = window.setTimeout(() => {
        autoAdvanceTimerRef.current = null;
        setJustVotedId(null);
        if (votedIndexInFeed >= 0 && votedIndexInFeed < scrollCursorRef.current) {
          setScrollCursor((prev) => Math.max(0, prev - 1));
        }
      }, animationsPaused ? 220 : 820);
    },
    [
      activeDilemmas.length,
      animationsPaused,
      dilemmas,
      isWheelSpinning,
      lockedCount,
      outsideQueue.length,
      persistUnlockedCount,
      showCrowdToast,
      unlockedCount,
      unlockedDilemmas,
      userVotes,
    ]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isAskModalOpen || isAnsweredModalOpen || isWelcomeOpen || selectedCertificate !== null) return;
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
        const centerDilemma = unlockedDilemmas[activeDilemmaIndex];
        if (!centerDilemma || userVotes[centerDilemma.id]) return;
        e.preventDefault();
        handleVote(centerDilemma.id, focusedOption);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeDilemmaIndex,
    focusedOption,
    handleVote,
    isAnsweredModalOpen,
    isAskModalOpen,
    isWelcomeOpen,
    selectedCertificate,
    stepCursor,
    unlockedDilemmas,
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
      if (isAskModalOpen || isAnsweredModalOpen || isWelcomeOpen || selectedCertificate !== null) return;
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
  }, [isAnsweredModalOpen, isAskModalOpen, isWelcomeOpen, isWheelSpinning, selectedCertificate, stepCursor]);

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
    setUnlockedCount((prev) => {
      const next = prev + 1;
      persistUnlockedCount(next);
      return next;
    });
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
        data-scroll-cursor={activeDilemmaIndex}
        data-unlocked-count={unlockedDilemmas.length}
        data-office-count={officeQueue.length}
        data-crowd-count={outsideQueue.length}
        data-spinning={isWheelSpinning ? 'true' : 'false'}
        data-animations-paused={animationsPaused ? 'true' : 'false'}
        className="relative flex min-h-screen w-full justify-center overscroll-none bg-[#F7F4EE] lg:h-dvh lg:overflow-hidden"
      >
        {/* Full-Viewport Flanking Three.js Stage (Left Desk+Queue & Right Growing Crowd) */}
        <DeskQueueScene
          dilemmas={unlockedDilemmas}
          officeQueue={officeQueue}
          outsideQueue={outsideQueue}
          scrollCursor={activeDilemmaIndex}
          activeIndex={activeDilemmaIndex}
          isWheelSpinning={isWheelSpinning}
          animationsPaused={animationsPaused}
          advisorName={advisorName ?? DEFAULT_ADVISOR_NAME}
          answeredCount={answeredCount}
          answeredIds={answeredIds}
          crowdToast={crowdToast}
          consultantEntranceMode={consultantEntranceMode}
          certificates={certificateTrio}
          lastVoteEvent={lastVoteEvent}
          crowdDeliveryEvent={crowdDeliveryEvent}
          onJumpSteps={stepCursor}
          onSelectFromCrowd={handleSelectFromCrowd}
          onCrowdTravelerReady={handleCrowdTravelerReady}
          onSelectCertificate={setSelectedCertificate}
          onToggleAnimations={toggleAnimationsPaused}
          onChangeAdvisorName={handleSetAdvisorName}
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

            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                data-testid="answered-nav-button"
                onClick={() => setIsAnsweredModalOpen(true)}
                className="cursor-pointer whitespace-nowrap text-xs font-medium text-[#3D3A35] underline decoration-[#191919]/45 underline-offset-4 transition-colors hover:text-[#191919] hover:decoration-[#191919] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191919] sm:text-[13px]"
              >
                {answeredCount > 0
                  ? `Cevapladıklarım (${answeredCount})`
                  : 'Cevapladıklarım'}
              </button>
              <button
                type="button"
                onClick={() => setIsAskModalOpen(true)}
                className="min-h-[38px] whitespace-nowrap shrink-0 cursor-pointer rounded-full bg-[#191919] px-5 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191919]"
              >
                Sor
              </button>
            </div>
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
          ) : unlockedDilemmas.length === 0 ? (
            <div className="px-6 py-20 text-center">
              <p className="font-serif text-xl font-medium text-[#191919]">
                Tüm soruları yanıtladın!
              </p>
              <p className="mt-2 text-sm text-[#6B665D]">
                Verdiğin kararlara ve oranlara yukarıdan istediğin an bakabilirsin.
              </p>
              <div className="mt-5 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsAnsweredModalOpen(true)}
                  className="min-h-[40px] cursor-pointer rounded-full border border-[#191919] px-5 py-1.5 text-sm font-medium text-[#191919] transition-colors hover:bg-[#FAF6ED]"
                >
                  Cevapladıklarım ({answeredCount})
                </button>
                <button
                  type="button"
                  onClick={() => setIsAskModalOpen(true)}
                  className="min-h-[40px] cursor-pointer rounded-full bg-[#191919] px-5 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
                >
                  Yeni soru sor
                </button>
              </div>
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

        {/* Compact Progressive Navigation Strip */}
        <footer className="flex shrink-0 items-center justify-between gap-4 border-t border-[#E5E3DD] px-5 py-2 text-xs text-[#6B6B6B] sm:px-7">
          <span className="hidden truncate sm:inline">
            {lockedCount > 0
              ? 'Yanıtladıkça yeni soru gelir · ↑ ↓ Geçiş'
              : '↑ ↓ Soru · ← → Cevap · Space/Enter Seç'}
          </span>
          <span className="truncate sm:hidden">
            {lockedCount > 0 ? 'Yanıtladıkça yeni soru gelir' : 'Kaydır · Dokun ve seç'}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={activeDilemmaIndex <= 0 || isWheelSpinning}
              onClick={() => stepCursor(-1)}
              className="min-h-[34px] whitespace-nowrap shrink-0 rounded-md border border-[#E2E0DA] px-3 py-1 font-medium text-[#333333] transition-colors hover:border-[#191919] focus-visible:outline-2 focus-visible:outline-[#191919] disabled:cursor-not-allowed disabled:opacity-35"
            >
              ↑ Önceki
            </button>
            <button
              type="button"
              disabled={activeDilemmaIndex >= maxCursor || isWheelSpinning}
              onClick={() => stepCursor(1)}
              className="min-h-[34px] whitespace-nowrap shrink-0 rounded-md border border-[#E2E0DA] px-3 py-1 font-medium text-[#333333] transition-colors hover:border-[#191919] focus-visible:outline-2 focus-visible:outline-[#191919] disabled:cursor-not-allowed disabled:opacity-35"
            >
              Sonraki ↓
            </button>
          </div>
        </footer>

        {/* Mobile / Tablet (<1024px) Interactive Queue Strip */}
        <MobileQueueStrip
          dilemmasCount={unlockedDilemmas.length}
          scrollCursor={activeDilemmaIndex}
          activeIndex={activeDilemmaIndex}
          onJumpSteps={stepCursor}
        />
      </div>

        <AskDilemmaModal
          isOpen={isAskModalOpen}
          onClose={() => setIsAskModalOpen(false)}
          onSubmit={handleCreateDilemma}
        />

        <AnsweredModal
          isOpen={isAnsweredModalOpen}
          items={answeredDilemmas}
          userVotes={userVotes}
          nowMs={nowMs}
          onClose={() => setIsAnsweredModalOpen(false)}
        />

        <WelcomeNameModal
          isOpen={isWelcomeOpen}
          onConfirm={handleSetAdvisorName}
        />

        <CertificateModal
          selectedVariant={selectedCertificate}
          certificates={certificateTrio}
          advisorName={advisorName ?? DEFAULT_ADVISOR_NAME}
          answeredCount={answeredCount}
          onSelectVariant={setSelectedCertificate}
          onClose={() => setSelectedCertificate(null)}
        />
      </div>
    </MotionConfig>
  );
}
