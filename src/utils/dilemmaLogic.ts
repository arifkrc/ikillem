export type VoteChoice = 'A' | 'B';

export type DurationMinutes = number;
export const MAX_DURATION_MINUTES = 24 * 60;

export interface Dilemma {
  id: string;
  creator_device_id: string;
  question: string;
  option_a: string;
  option_b: string;
  votes_a: number;
  votes_b: number;
  expires_at: string;
  created_at: string;
}

export type FocusOffset = -1 | 0 | 1 | 2 | 3;

export interface WindowSlot {
  offset: FocusOffset;
  virtualIndex: number;
  targetIndex: number;
  dilemma: Dilemma | null;
}

export const FOCUS_WINDOW_OFFSETS: readonly FocusOffset[] = [-1, 0, 1, 2, 3];

export const QUESTION_MAX_LENGTH = 250;
export const OPTION_MAX_LENGTH = 50;
export const ADVISOR_NAME_MAX_LENGTH = 24;
export const DEFAULT_ADVISOR_NAME = 'Danışman';
export const INITIAL_UNLOCKED_COUNT = 7;
export const INITIAL_CROWD_COUNT = 3;
export const OFFICE_QUEUE_CAPACITY = 4;

export interface QueuePartition {
  officeQueue: Dilemma[];
  outsideQueue: Dilemma[];
  totalWaiting: number;
}

/**
 * Single source of truth for who stands inside the office (max 4 slots)
 * and who waits outside. Every visible person corresponds 1-to-1 to a real
 * unlocked dilemma — no duplicates, no wrapping, no invented strangers.
 */
export function computeQueuePartition(
  unlockedDilemmas: readonly Dilemma[],
  scrollCursor: number,
  userVotes: Readonly<Record<string, VoteChoice>>,
  officeCapacity: number = OFFICE_QUEUE_CAPACITY
): QueuePartition {
  if (unlockedDilemmas.length === 0) {
    return { officeQueue: [], outsideQueue: [], totalWaiting: 0 };
  }

  const safeCursor = clampIndex(scrollCursor, unlockedDilemmas.length);
  const focusedId = unlockedDilemmas[safeCursor]?.id;

  const officeQueue: Dilemma[] = [];
  const officeIdSet = new Set<string>();

  for (let i = safeCursor; i < unlockedDilemmas.length && officeQueue.length < officeCapacity; i++) {
    const item = unlockedDilemmas[i];
    if (!userVotes[item.id] || item.id === focusedId) {
      officeQueue.push(item);
      officeIdSet.add(item.id);
    }
  }

  const outsideQueue: Dilemma[] = [];
  for (let i = 0; i < unlockedDilemmas.length; i++) {
    const item = unlockedDilemmas[i];
    if (!userVotes[item.id] && !officeIdSet.has(item.id)) {
      outsideQueue.push(item);
    }
  }

  return {
    officeQueue,
    outsideQueue,
    totalWaiting: officeQueue.length + outsideQueue.length,
  };
}

export function normalizeAdvisorName(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, ADVISOR_NAME_MAX_LENGTH);
  return cleaned || DEFAULT_ADVISOR_NAME;
}

export interface AnswerGrowthOutcome {
  choicePercent: number;
  otherPercent: number;
  isMajority: boolean;
  isTie: boolean;
  isCloseVote: boolean;
  crowdDelta: number;
  unlockDelta: number;
  headline: string;
  tone: 'majority' | 'minority' | 'close';
}

export function evaluateAnswerCrowdGrowth(input: {
  votesA: number;
  votesB: number;
  choice: VoteChoice;
  currentCrowdCount: number;
  maxCrowdCount: number;
  lockedQuestionsCount: number;
  rng?: () => number;
}): AnswerGrowthOutcome {
  const rng = input.rng ?? Math.random;
  const { percentA, percentB } = calculatePercentages(input.votesA, input.votesB);
  const choicePercent = input.choice === 'A' ? percentA : percentB;
  const otherPercent = input.choice === 'A' ? percentB : percentA;
  const margin = Math.abs(choicePercent - otherPercent);
  const isTie = choicePercent === otherPercent;
  const isMajority = choicePercent > otherPercent;
  const isCloseVote = margin <= 12;

  // Both majority AND minority answers attract new visitors organically,
  // strictly capped by actual remaining locked questions and plaza capacity.
  const roll = rng();
  let rawDelta = 1;
  if (isTie) {
    rawDelta = roll < 0.45 ? 3 : 2;
  } else if (isMajority) {
    rawDelta = roll < 0.35 ? 1 : roll < 0.80 ? 2 : 3;
  } else if (isCloseVote) {
    rawDelta = roll < 0.30 ? 1 : roll < 0.78 ? 2 : 3;
  } else {
    rawDelta = roll < 0.38 ? 1 : roll < 0.82 ? 2 : 3;
  }

  const remainingCrowdSpace = Math.max(0, input.maxCrowdCount - input.currentCrowdCount);
  const remainingLocked = Math.max(0, input.lockedQuestionsCount);
  const unlockDelta = Math.min(rawDelta, remainingLocked, remainingCrowdSpace);
  const crowdDelta = unlockDelta;

  let tone: 'majority' | 'minority' | 'close';
  let headline: string;

  if (isTie) {
    tone = 'close';
    headline =
      unlockDelta > 0
        ? `Dengeyi bozdun · +${unlockDelta} yeni soru sıraya girdi`
        : 'Dengeyi bozdun · Bekleyen sorular masaya yaklaştı';
  } else if (isMajority) {
    tone = isCloseVote ? 'close' : 'majority';
    if (unlockDelta > 0) {
      headline = isCloseVote
        ? `Kıl payı çoğunluk · +${unlockDelta} yeni kişi sıraya geldi`
        : `Çoğunlukla aynı fikir · +${unlockDelta} yeni kişi geldi`;
    } else {
      headline = 'Tüm sorular sıraya alındı · Kalanları yanıtla';
    }
  } else {
    tone = isCloseVote ? 'close' : 'minority';
    if (unlockDelta > 0) {
      headline = isCloseVote
        ? `Farklı bakış ilgi çekti · +${unlockDelta} yeni kişi geldi`
        : `Cesur azınlık görüşü · +${unlockDelta} kişi merak edip geldi`;
    } else {
      headline = 'Farklı görüş kaydedildi · Sıradaki sorular hazır';
    }
  }

  return {
    choicePercent,
    otherPercent,
    isMajority,
    isTie,
    isCloseVote,
    crowdDelta,
    unlockDelta,
    headline,
    tone,
  };
}

export function filterActiveDilemmas(dilemmas: Dilemma[], nowMs: number = Date.now()): Dilemma[] {
  return dilemmas.filter((d) => new Date(d.expires_at).getTime() > nowMs);
}

export function wrapIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

export function clampIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return Math.max(0, Math.min(index, length - 1));
}

export function getFocusWindowSlots(
  dilemmas: Dilemma[],
  scrollCursor: number,
  options?: { bounded?: boolean }
): WindowSlot[] {
  const length = dilemmas.length;
  if (length === 0) {
    return FOCUS_WINDOW_OFFSETS.map((offset) => ({
      offset,
      virtualIndex: offset,
      targetIndex: 0,
      dilemma: null,
    }));
  }

  const bounded = options?.bounded ?? false;

  // Infinite circular wrap-around when unlocked and there are at least 5 active dilemmas
  if (!bounded && length >= 5) {
    return FOCUS_WINDOW_OFFSETS.map((offset) => {
      const virtualIndex = scrollCursor + offset;
      const targetIndex = wrapIndex(virtualIndex, length);
      return {
        offset,
        virtualIndex,
        targetIndex,
        dilemma: dilemmas[targetIndex],
      };
    });
  }

  // Bounded window: strictly hides locked/unreached dilemmas beyond [0, length - 1]
  const safeIndex = bounded ? clampIndex(scrollCursor, length) : wrapIndex(scrollCursor, length);
  return FOCUS_WINDOW_OFFSETS.map((offset) => {
    const rawTarget = safeIndex + offset;
    const dilemma = rawTarget >= 0 && rawTarget < length ? dilemmas[rawTarget] : null;
    return {
      offset,
      virtualIndex: rawTarget,
      targetIndex: clampIndex(rawTarget, length),
      dilemma,
    };
  });
}

export function calculatePercentages(votesA: number, votesB: number): {
  total: number;
  percentA: number;
  percentB: number;
} {
  const safeA = Math.max(0, votesA);
  const safeB = Math.max(0, votesB);
  const total = safeA + safeB;
  if (total === 0) {
    return { total: 0, percentA: 0, percentB: 0 };
  }
  const percentA = Math.round((safeA / total) * 100);
  const percentB = 100 - percentA;
  return { total, percentA, percentB };
}

export function applyVoteToDilemmas(
  dilemmas: Dilemma[],
  dilemmaId: string,
  choice: VoteChoice,
  existingVotes: Record<string, VoteChoice>
): {
  dilemmas: Dilemma[];
  votes: Record<string, VoteChoice>;
  didVote: boolean;
} {
  if (existingVotes[dilemmaId]) {
    return { dilemmas, votes: existingVotes, didVote: false };
  }

  let found = false;
  const nextDilemmas = dilemmas.map((d) => {
    if (d.id !== dilemmaId) return d;
    found = true;
    return {
      ...d,
      votes_a: choice === 'A' ? d.votes_a + 1 : d.votes_a,
      votes_b: choice === 'B' ? d.votes_b + 1 : d.votes_b,
    };
  });

  if (!found) {
    return { dilemmas, votes: existingVotes, didVote: false };
  }

  return {
    dilemmas: nextDilemmas,
    votes: { ...existingVotes, [dilemmaId]: choice },
    didVote: true,
  };
}

export function createDilemmaRecord(input: {
  question: string;
  optionA: string;
  optionB: string;
  durationMinutes: DurationMinutes;
  deviceId: string;
  nowMs?: number;
}): Dilemma | null {
  const question = input.question.trim();
  const optionA = input.optionA.trim();
  const optionB = input.optionB.trim();

  if (!question || !optionA || !optionB) {
    return null;
  }

  if (
    question.length > QUESTION_MAX_LENGTH ||
    optionA.length > OPTION_MAX_LENGTH ||
    optionB.length > OPTION_MAX_LENGTH
  ) {
    return null;
  }

  const now = input.nowMs ?? Date.now();
  const safeDuration = Math.max(
    1,
    Math.min(MAX_DURATION_MINUTES, Math.round(input.durationMinutes))
  );
  return {
    id: `d-${now}-${Math.random().toString(36).slice(2, 6)}`,
    creator_device_id: input.deviceId,
    question,
    option_a: optionA,
    option_b: optionB,
    votes_a: 0,
    votes_b: 0,
    expires_at: new Date(now + safeDuration * 60 * 1000).toISOString(),
    created_at: new Date(now).toISOString(),
  };
}

export function formatRemainingTime(expiresAt: string, nowMs: number = Date.now()): string {
  const diffMs = new Date(expiresAt).getTime() - nowMs;
  if (diffMs <= 0) return 'Süresi doldu';
  const totalMinutes = Math.ceil(diffMs / 60000);
  if (totalMinutes < 60) return `${totalMinutes} dk`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hours} sa ${mins} dk` : `${hours} sa`;
}

export function promoteDilemmaToFront(
  dilemmas: Dilemma[],
  targetId: string,
  activeIndex: number
): { dilemmas: Dilemma[]; newActiveIndex: number } {
  const n = dilemmas.length;
  if (n <= 1) {
    return { dilemmas, newActiveIndex: 0 };
  }

  const safeActive = wrapIndex(activeIndex, n);
  const targetIdx = dilemmas.findIndex((d) => d.id === targetId);
  if (targetIdx === -1 || targetIdx === safeActive) {
    return { dilemmas, newActiveIndex: safeActive };
  }

  const targetItem = dilemmas[targetIdx];
  const withoutTarget = dilemmas.filter((_, i) => i !== targetIdx);
  const insertAt = targetIdx < safeActive ? safeActive - 1 : safeActive;
  const nextDilemmas = [
    ...withoutTarget.slice(0, insertAt),
    targetItem,
    ...withoutTarget.slice(insertAt),
  ];

  return {
    dilemmas: nextDilemmas,
    newActiveIndex: insertAt,
  };
}

export function getLeftQueueIds(
  dilemmas: Dilemma[],
  scrollCursor: number,
  queueSize: number = 4
): Set<string> {
  const ids = new Set<string>();
  const count = Math.min(queueSize, dilemmas.length);
  for (let slot = 0; slot < count; slot++) {
    const idx = wrapIndex(scrollCursor + slot, dilemmas.length);
    ids.add(dilemmas[idx].id);
  }
  return ids;
}

export function syncCrowdSlotDilemmaIds(
  dilemmas: Dilemma[],
  scrollCursor: number,
  currentCrowdIds: readonly string[],
  slotCount: number,
  queueSize: number = 4,
  rng: () => number = Math.random
): string[] {
  if (dilemmas.length === 0) {
    return new Array<string>(slotCount).fill('');
  }

  const queueIds = getLeftQueueIds(dilemmas, scrollCursor, queueSize);
  const pool = dilemmas.filter((d) => !queueIds.has(d.id));
  const candidates = [...(pool.length > 0 ? pool : dilemmas)];
  const candidateIdSet = new Set(candidates.map((d) => d.id));

  // Shuffle candidate pool so upcoming items scatter across front/middle/back crowd slots
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }

  const nextCrowdIds = new Array<string>(slotCount).fill('');
  const usedInCrowd = new Set<string>();
  const emptySlotIndices: number[] = [];

  for (let c = 0; c < slotCount; c++) {
    const existing = currentCrowdIds[c];
    if (existing && candidateIdSet.has(existing) && !usedInCrowd.has(existing)) {
      nextCrowdIds[c] = existing;
      usedInCrowd.add(existing);
    } else {
      emptySlotIndices.push(c);
    }
  }

  // Shuffle unassigned slot indices so new/evicted slots scatter randomly across front, middle, and back rows
  for (let i = emptySlotIndices.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [emptySlotIndices[i], emptySlotIndices[j]] = [emptySlotIndices[j], emptySlotIndices[i]];
  }

  let pickCursor = 0;
  for (const c of emptySlotIndices) {
    let chosen: Dilemma | undefined;
    for (let step = 0; step < candidates.length; step++) {
      const candidate = candidates[(pickCursor + step) % candidates.length];
      if (!usedInCrowd.has(candidate.id)) {
        chosen = candidate;
        pickCursor = (pickCursor + step + 1) % candidates.length;
        break;
      }
    }
    if (!chosen) {
      chosen = candidates[pickCursor % candidates.length];
      pickCursor = (pickCursor + 1) % candidates.length;
    }

    nextCrowdIds[c] = chosen.id;
    usedInCrowd.add(chosen.id);
  }

  return nextCrowdIds;
}
