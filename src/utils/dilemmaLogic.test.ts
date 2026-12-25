import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyVoteToDilemmas,
  calculatePercentages,
  clampIndex,
  computeQueuePartition,
  createDilemmaRecord,
  DEFAULT_ADVISOR_NAME,
  evaluateAnswerCrowdGrowth,
  filterActiveDilemmas,
  formatRemainingTime,
  getFocusWindowSlots,
  getLeftQueueIds,
  normalizeAdvisorName,
  promoteDilemmaToFront,
  syncCrowdSlotDilemmaIds,
  wrapIndex,
  type Dilemma,
} from './dilemmaLogic';

const BASE_NOW = 1_700_000_000_000;

function makeDilemma(id: string, offsetMinutes: number, votesA = 10, votesB = 10): Dilemma {
  return {
    id,
    creator_device_id: 'dev-1',
    question: `Soru ${id}`,
    option_a: 'A secenegi',
    option_b: 'B secenegi',
    votes_a: votesA,
    votes_b: votesB,
    created_at: new Date(BASE_NOW - 60_000).toISOString(),
    expires_at: new Date(BASE_NOW + offsetMinutes * 60_000).toISOString(),
  };
}

test('filterActiveDilemmas excludes expired items', () => {
  const items = [makeDilemma('expired', -5), makeDilemma('live', 15)];
  const active = filterActiveDilemmas(items, BASE_NOW);
  assert.equal(active.length, 1);
  assert.equal(active[0].id, 'live');
});

test('wrapIndex handles positive, negative, and zero lengths', () => {
  assert.equal(wrapIndex(0, 7), 0);
  assert.equal(wrapIndex(-1, 7), 6);
  assert.equal(wrapIndex(-2, 7), 5);
  assert.equal(wrapIndex(7, 7), 0);
  assert.equal(wrapIndex(8, 7), 1);
  assert.equal(wrapIndex(3, 0), 0);
});

test('clampIndex bounds within array length', () => {
  assert.equal(clampIndex(-3, 5), 0);
  assert.equal(clampIndex(10, 5), 4);
  assert.equal(clampIndex(2, 5), 2);
  assert.equal(clampIndex(2, 0), 0);
});

test('getFocusWindowSlots wraps infinitely around top and bottom when length >= 5', () => {
  const items = [0, 1, 2, 3, 4, 5, 6].map((i) => makeDilemma(`d-${i}`, 30));

  const startSlots = getFocusWindowSlots(items, 0);
  assert.equal(startSlots.length, 5);
  assert.deepEqual(
    startSlots.map((s) => s.dilemma?.id),
    ['d-6', 'd-0', 'd-1', 'd-2', 'd-3']
  );
  assert.deepEqual(
    startSlots.map((s) => s.virtualIndex),
    [-1, 0, 1, 2, 3]
  );

  const negativeCursorSlots = getFocusWindowSlots(items, -1);
  assert.deepEqual(
    negativeCursorSlots.map((s) => s.dilemma?.id),
    ['d-5', 'd-6', 'd-0', 'd-1', 'd-2']
  );

  const wrappedEndSlots = getFocusWindowSlots(items, 7);
  assert.deepEqual(
    wrappedEndSlots.map((s) => s.dilemma?.id),
    ['d-6', 'd-0', 'd-1', 'd-2', 'd-3']
  );
});

test('getFocusWindowSlots handles fewer than 5 items gracefully', () => {
  const items = [0, 1, 2].map((i) => makeDilemma(`d-${i}`, 30));
  const slots = getFocusWindowSlots(items, 0);
  assert.deepEqual(
    slots.map((s) => s.dilemma?.id ?? null),
    [null, 'd-0', 'd-1', 'd-2', null]
  );
});

test('calculatePercentages sums to 100 and handles zero votes', () => {
  assert.deepEqual(calculatePercentages(0, 0), { total: 0, percentA: 0, percentB: 0 });
  const split = calculatePercentages(1, 2);
  assert.equal(split.total, 3);
  assert.equal(split.percentA, 33);
  assert.equal(split.percentB, 67);
});

test('applyVoteToDilemmas increments once and blocks duplicate vote', () => {
  const items = [makeDilemma('d-1', 30, 5, 5)];
  const first = applyVoteToDilemmas(items, 'd-1', 'A', {});
  assert.equal(first.didVote, true);
  assert.equal(first.dilemmas[0].votes_a, 6);
  assert.equal(first.votes['d-1'], 'A');

  const duplicate = applyVoteToDilemmas(first.dilemmas, 'd-1', 'B', first.votes);
  assert.equal(duplicate.didVote, false);
  assert.equal(duplicate.dilemmas[0].votes_b, 5);
});

test('createDilemmaRecord validates empty or over-limit inputs', () => {
  assert.equal(
    createDilemmaRecord({
      question: '   ',
      optionA: 'A',
      optionB: 'B',
      durationMinutes: 15,
      deviceId: 'dev-1',
      nowMs: BASE_NOW,
    }),
    null
  );

  const created = createDilemmaRecord({
    question: ' Kahve mi çay mı? ',
    optionA: ' Kahve ',
    optionB: ' Çay ',
    durationMinutes: 60,
    deviceId: 'dev-1',
    nowMs: BASE_NOW,
  });
  assert.ok(created);
  assert.equal(created.question, 'Kahve mi çay mı?');
  assert.equal(created.option_a, 'Kahve');
  assert.equal(created.option_b, 'Çay');

  const maxQuestion = 'a'.repeat(250);
  const maxCreated = createDilemmaRecord({
    question: maxQuestion,
    optionA: 'A',
    optionB: 'B',
    durationMinutes: 60,
    deviceId: 'dev-1',
    nowMs: BASE_NOW,
  });
  assert.ok(maxCreated);
  assert.equal(maxCreated.question.length, 250);

  assert.equal(
    createDilemmaRecord({
      question: 'a'.repeat(251),
      optionA: 'A',
      optionB: 'B',
      durationMinutes: 60,
      deviceId: 'dev-1',
      nowMs: BASE_NOW,
    }),
    null
  );
});

test('formatRemainingTime formats minutes, hours, and expired', () => {
  assert.equal(formatRemainingTime(new Date(BASE_NOW - 1000).toISOString(), BASE_NOW), 'Süresi doldu');
  assert.equal(formatRemainingTime(new Date(BASE_NOW + 14 * 60_000).toISOString(), BASE_NOW), '14 dk');
  assert.equal(formatRemainingTime(new Date(BASE_NOW + 90 * 60_000).toISOString(), BASE_NOW), '1 sa 30 dk');
  assert.equal(formatRemainingTime(new Date(BASE_NOW + 120 * 60_000).toISOString(), BASE_NOW), '2 sa');
});

test('promoteDilemmaToFront inserts target at front and pushes existing queue 1 step back', () => {
  const items = ['d-0', 'd-1', 'd-2', 'd-3', 'd-4', 'd-5'].map((id) => makeDilemma(id, 30));

  const afterCase = promoteDilemmaToFront(items, 'd-4', 0);
  assert.equal(afterCase.newActiveIndex, 0);
  assert.deepEqual(
    afterCase.dilemmas.map((d) => d.id),
    ['d-4', 'd-0', 'd-1', 'd-2', 'd-3', 'd-5']
  );

  const beforeCase = promoteDilemmaToFront(items, 'd-0', 2);
  assert.equal(beforeCase.newActiveIndex, 1);
  assert.deepEqual(
    beforeCase.dilemmas.map((d) => d.id),
    ['d-1', 'd-0', 'd-2', 'd-3', 'd-4', 'd-5']
  );
});

test('syncCrowdSlotDilemmaIds keeps right crowd distinct from left 4-person queue', () => {
  const items = Array.from({ length: 12 }, (_, i) => makeDilemma(`d-${i}`, 30));
  const synced = syncCrowdSlotDilemmaIds(items, 0, [], 8, 4);
  const queueIds = getLeftQueueIds(items, 0, 4);

  assert.deepEqual(Array.from(queueIds), ['d-0', 'd-1', 'd-2', 'd-3']);
  assert.equal(synced.length, 8);
  for (const id of synced) {
    assert.equal(queueIds.has(id), false);
  }

  // Advancing scrollCursor pushes d-4 into left queue and immediately evicts d-4 from right crowd
  const advanced = syncCrowdSlotDilemmaIds(items, 1, synced, 8, 4);
  const nextQueueIds = getLeftQueueIds(items, 1, 4);
  assert.equal(nextQueueIds.has('d-4'), true);
  for (const id of advanced) {
    assert.equal(nextQueueIds.has(id), false);
  }
});

test('getFocusWindowSlots bounded mode does not wrap past frontier', () => {
  const items = [0, 1, 2, 3, 4, 5].map((i) => makeDilemma(`d-${i}`, 30));
  const atStart = getFocusWindowSlots(items, 0, { bounded: true });
  assert.deepEqual(
    atStart.map((s) => s.dilemma?.id ?? null),
    [null, 'd-0', 'd-1', 'd-2', 'd-3']
  );

  const atEnd = getFocusWindowSlots(items, 5, { bounded: true });
  assert.deepEqual(
    atEnd.map((s) => s.dilemma?.id ?? null),
    ['d-4', 'd-5', null, null, null]
  );
});

test('normalizeAdvisorName trims spaces, clamps length, and falls back to Danışman', () => {
  assert.equal(normalizeAdvisorName('   '), DEFAULT_ADVISOR_NAME);
  assert.equal(normalizeAdvisorName('  Arif   Karaca  '), 'Arif Karaca');
  assert.equal(normalizeAdvisorName('A'.repeat(40)).length, 24);
});

test('evaluateAnswerCrowdGrowth grows crowd for BOTH majority and minority choices', () => {
  const majority = evaluateAnswerCrowdGrowth({
    votesA: 80,
    votesB: 20,
    choice: 'A',
    currentCrowdCount: 3,
    maxCrowdCount: 40,
    lockedQuestionsCount: 10,
    rng: () => 0.5,
  });
  assert.equal(majority.isMajority, true);
  assert.ok(majority.crowdDelta >= 1 && majority.crowdDelta <= 3);
  assert.equal(majority.crowdDelta, majority.unlockDelta);

  const minority = evaluateAnswerCrowdGrowth({
    votesA: 80,
    votesB: 20,
    choice: 'B',
    currentCrowdCount: 3,
    maxCrowdCount: 40,
    lockedQuestionsCount: 10,
    rng: () => 0.5,
  });
  assert.equal(minority.isMajority, false);
  assert.equal(minority.tone, 'minority');
  assert.ok(minority.crowdDelta >= 1 && minority.crowdDelta <= 3);
  assert.equal(minority.crowdDelta, minority.unlockDelta);

  // Strictly capped by actual remaining locked questions (never invents phantom crowd members)
  const limitedLocked = evaluateAnswerCrowdGrowth({
    votesA: 50,
    votesB: 50,
    choice: 'A',
    currentCrowdCount: 3,
    maxCrowdCount: 40,
    lockedQuestionsCount: 1,
    rng: () => 0.1,
  });
  assert.equal(limitedLocked.unlockDelta, 1);
  assert.equal(limitedLocked.crowdDelta, 1);

  const capped = evaluateAnswerCrowdGrowth({
    votesA: 50,
    votesB: 50,
    choice: 'A',
    currentCrowdCount: 40,
    maxCrowdCount: 40,
    lockedQuestionsCount: 0,
    rng: () => 0.2,
  });
  assert.equal(capped.isTie, true);
  assert.equal(capped.crowdDelta, 0);
  assert.equal(capped.unlockDelta, 0);
});

test('computeQueuePartition maps every visible person 1-to-1 to unlocked unanswered dilemmas', () => {
  const items = Array.from({ length: 7 }, (_, i) => makeDilemma(`d-${i}`, 30));

  // Initial state: 7 unlocked, 0 answered -> exactly 4 inside office, 3 waiting outside, no overlap
  const opening = computeQueuePartition(items, 0, {}, 4);
  assert.deepEqual(opening.officeQueue.map((d) => d.id), ['d-0', 'd-1', 'd-2', 'd-3']);
  assert.deepEqual(opening.outsideQueue.map((d) => d.id), ['d-4', 'd-5', 'd-6']);
  assert.equal(opening.totalWaiting, 7);

  // Answering d-0 removes d-0 permanently once cursor moves to d-1
  const afterAnswer = computeQueuePartition(items, 1, { 'd-0': 'A' }, 4);
  assert.deepEqual(afterAnswer.officeQueue.map((d) => d.id), ['d-1', 'd-2', 'd-3', 'd-4']);
  assert.deepEqual(afterAnswer.outsideQueue.map((d) => d.id), ['d-5', 'd-6']);
  assert.equal(afterAnswer.totalWaiting, 6);

  // Scrolling back to review answered d-0 keeps d-0 at the desk while remaining slots hold real unanswered ones
  const reviewing = computeQueuePartition(items, 0, { 'd-0': 'A' }, 4);
  assert.deepEqual(reviewing.officeQueue.map((d) => d.id), ['d-0', 'd-1', 'd-2', 'd-3']);
  assert.deepEqual(reviewing.outsideQueue.map((d) => d.id), ['d-4', 'd-5', 'd-6']);

  // Near the end with fewer than 4 remaining: office shrinks honestly with zero wrapping/duplicates
  const nearEnd = computeQueuePartition(items, 5, { 'd-0': 'A', 'd-1': 'B' }, 4);
  assert.deepEqual(nearEnd.officeQueue.map((d) => d.id), ['d-5', 'd-6']);
  assert.deepEqual(nearEnd.outsideQueue.map((d) => d.id), ['d-2', 'd-3', 'd-4']);
  assert.equal(nearEnd.totalWaiting, 5);
});
