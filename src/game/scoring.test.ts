import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateQuestionPoints,
  formatResponseTime,
  generateRoomCode,
  getLogicRankBadge,
  isAnswerCorrect,
  normalizeAnswer,
  normalizeRoomCode,
  sanitizePlayerName,
  shouldEliminatePlayer,
  sortLeaderboard,
} from './scoring';
import { getQuestionsForPack, QUESTION_BANK } from './questions';
import type { PlayerSnapshot, Question } from './types';

test('normalizeAnswer strips accents, punctuation, articles, and maps French number words', () => {
  assert.equal(normalizeAnswer('  À pied ! '), 'a pied');
  assert.equal(normalizeAnswer('Vingt'), '20');
  assert.equal(normalizeAnswer('5 minutes'), '5');
  assert.equal(normalizeAnswer('Le 19'), '19');
  assert.equal(normalizeAnswer('Cinq'), '5');
  assert.equal(normalizeAnswer('0,05 €'), '0 05');
});

test('isAnswerCorrect matches MCQ and open text aliases accurately', () => {
  const mcq: Question = {
    id: 't1',
    tier: 80,
    category: 'Calcul malin',
    type: 'mcq',
    prompt: 'Test?',
    options: ['0,10 €', '0,05 €', '0,15 €', '0,20 €'],
    correctAnswer: '0,05 €',
    explanation: 'Test',
  };
  assert.equal(isAnswerCorrect(mcq, '0,05 €'), true);
  assert.equal(isAnswerCorrect(mcq, '0,10 €'), false);
  assert.equal(isAnswerCorrect(mcq, ''), false);

  const textQ: Question = {
    id: 't2',
    tier: 1,
    category: 'Calcul malin',
    type: 'text',
    prompt: 'Combien de 9 ?',
    correctAnswer: '20',
    acceptedAnswers: ['20', 'vingt'],
    explanation: '20 fois',
  };
  assert.equal(isAnswerCorrect(textQ, '20'), true);
  assert.equal(isAnswerCorrect(textQ, 'VINGT'), true);
  assert.equal(isAnswerCorrect(textQ, '19'), false);
});

test('calculateQuestionPoints rewards harder tiers, speed, and streak', () => {
  assert.equal(
    calculateQuestionPoints({
      isCorrect: false,
      tier: 1,
      responseTimeMs: 1000,
      durationSec: 30,
      streakBefore: 5,
    }),
    0
  );

  const fastHard = calculateQuestionPoints({
    isCorrect: true,
    tier: 10,
    responseTimeMs: 2000,
    durationSec: 30,
    streakBefore: 2,
  });
  const slowEasy = calculateQuestionPoints({
    isCorrect: true,
    tier: 90,
    responseTimeMs: 28000,
    durationSec: 30,
    streakBefore: 0,
  });
  assert.ok(fastHard > slowEasy, 'Fast hard answer must beat slow easy answer');
});

test('shouldEliminatePlayer respects game mode', () => {
  assert.equal(
    shouldEliminatePlayer({ mode: 'points', isCorrect: false, alreadyEliminated: false }),
    false
  );
  assert.equal(
    shouldEliminatePlayer({ mode: 'elimination', isCorrect: false, alreadyEliminated: false }),
    true
  );
  assert.equal(
    shouldEliminatePlayer({ mode: 'elimination', isCorrect: true, alreadyEliminated: false }),
    false
  );
  assert.equal(
    shouldEliminatePlayer({ mode: 'elimination', isCorrect: true, alreadyEliminated: true }),
    true
  );
});

test('sortLeaderboard orders by score/time in points mode and survivors first in elimination mode', () => {
  const base = (overrides: Partial<PlayerSnapshot>): PlayerSnapshot => ({
    id: 'id',
    name: 'Alice',
    avatarColor: '#fff',
    score: 0,
    correctCount: 0,
    answeredQuestions: 0,
    totalResponseTimeMs: 5000,
    streak: 0,
    bestStreak: 0,
    eliminated: false,
    connected: true,
    hasAnsweredCurrent: false,
    ...overrides,
  });

  const players = [
    base({ id: 'p1', name: 'Marc', score: 3000, eliminated: true, eliminatedAtTier: 70 }),
    base({ id: 'p2', name: 'Lea', score: 2500, eliminated: false, totalResponseTimeMs: 6000 }),
    base({ id: 'p3', name: 'Zoe', score: 2500, eliminated: false, totalResponseTimeMs: 3000 }),
    base({ id: 'p4', name: 'Tom', score: 1200, eliminated: true, eliminatedAtTier: 30 }),
  ];

  const byPoints = sortLeaderboard(players, 'points');
  assert.deepEqual(
    byPoints.map((p) => p.id),
    ['p1', 'p3', 'p2', 'p4']
  );

  const byElim = sortLeaderboard(players, 'elimination');
  assert.deepEqual(
    byElim.map((p) => p.id),
    ['p3', 'p2', 'p4', 'p1']
  );
});

test('room codes and player names sanitize cleanly', () => {
  const existing = new Set(['ABCD']);
  const code = generateRoomCode(existing);
  assert.equal(code.length, 4);
  assert.notEqual(code, 'ABCD');
  assert.equal(/[OI01]/.test(code), false, 'Room code must avoid confusing characters');
  assert.equal(normalizeRoomCode(' ab-12! '), 'AB12');
  assert.equal(sanitizePlayerName('  Jean   Luc  '), 'Jean Luc');
});

test('question bank integrity: every question has unique id, valid answer, and explanation', () => {
  const all = getQuestionsForPack('all');
  assert.ok(all.length >= 25, 'Question bank should have at least 25 questions');
  const ids = new Set<string>();

  for (const q of all) {
    assert.equal(ids.has(q.id), false, `Duplicate question id: ${q.id}`);
    ids.add(q.id);
    assert.ok(q.tier >= 1 && q.tier <= 99, `Invalid tier for ${q.id}`);
    assert.ok(q.prompt.trim().length > 10, `Prompt too short for ${q.id}`);
    assert.ok(q.explanation.trim().length > 10, `Explanation too short for ${q.id}`);
    if (q.type === 'mcq') {
      assert.ok(q.options && q.options.length === 4, `MCQ must have 4 options for ${q.id}`);
      assert.equal(
        q.options.includes(q.correctAnswer),
        true,
        `correctAnswer must be in options for ${q.id}`
      );
    }
    assert.equal(isAnswerCorrect(q, q.correctAnswer), true, `Self-check failed for ${q.id}`);
  }

  // Verify emission pack descends from easiest (95%) to hardest (1%)
  const emission = QUESTION_BANK.emission;
  assert.equal(emission[0].tier, 95);
  assert.equal(emission[emission.length - 1].tier, 1);
  for (let i = 1; i < emission.length; i++) {
    assert.ok(emission[i - 1].tier >= emission[i].tier, 'Emission pack must descend in tier %');
  }
});

test('formatResponseTime and getLogicRankBadge format French output', () => {
  assert.equal(formatResponseTime(0), '—');
  assert.equal(formatResponseTime(4230), '4,2 s');
  assert.equal(
    getLogicRankBadge({
      correctCount: 13,
      totalQuestions: 13,
      lowestCorrectTier: 1,
      eliminated: false,
      mode: 'elimination',
    }).title,
    'Club du 1 %'
  );
});
