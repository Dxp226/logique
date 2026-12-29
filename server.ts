import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { randomUUID } from 'crypto';
import type {
  ClientMessage,
  PlayerSnapshot,
  PublicQuestion,
  Question,
  RevealedQuestion,
  RoomPhase,
  RoomSettings,
  RoomStateSnapshot,
  ServerMessage,
} from './src/game/types';
import {
  calculateQuestionPoints,
  generateRoomCode,
  isAnswerCorrect,
  normalizeRoomCode,
  pickAvatarColor,
  sanitizePlayerName,
  shouldEliminatePlayer,
  sortLeaderboard,
} from './src/game/scoring';
import { getQuestionsForPack } from './src/game/questions';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

interface RoomPlayer extends PlayerSnapshot {
  socket: WebSocket | null;
  currentAnswer?: string;
  currentAnswerTimeMs?: number;
  lowestCorrectTier: number | null;
}

interface Room {
  code: string;
  hostToken: string;
  hostSocket: WebSocket | null;
  phase: RoomPhase;
  settings: RoomSettings;
  customQuestions: Question[];
  questions: Question[];
  questionIndex: number;
  questionStartedAt: number | null;
  questionEndsAt: number | null;
  paused: boolean;
  pausedRemainingMs: number | null;
  timerHandle: NodeJS.Timeout | null;
  autoRevealHandle: NodeJS.Timeout | null;
  players: Map<string, RoomPlayer>;
  revealedQuestion: RevealedQuestion | null;
  createdAt: number;
  lastActivityAt: number;
}

interface SocketMeta {
  role: 'host' | 'player' | null;
  roomCode: string | null;
  playerId: string | null;
}

const rooms = new Map<string, Room>();
const socketMeta = new WeakMap<WebSocket, SocketMeta>();

const DEFAULT_SETTINGS: RoomSettings = {
  mode: 'points',
  packId: 'soiree',
  defaultDurationSec: 30,
  questionCount: 10,
  autoReveal: true,
};

function send(ws: WebSocket | null | undefined, msg: ServerMessage): void {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  try {
    ws.send(JSON.stringify(msg));
  } catch {
    // Ignore closed socket errors
  }
}

function getCurrentQuestion(room: Room): Question | null {
  if (room.questionIndex < 0 || room.questionIndex >= room.questions.length) return null;
  return room.questions[room.questionIndex];
}

function getQuestionDurationSec(room: Room, q: Question): number {
  return q.timeLimitOverride ?? room.settings.defaultDurationSec;
}

function toPublicQuestion(room: Room, q: Question): PublicQuestion {
  return {
    id: q.id,
    tier: q.tier,
    category: q.category,
    type: q.type,
    prompt: q.prompt,
    options: q.options ? [...q.options] : undefined,
    visualId: q.visualId,
    index: room.questionIndex,
    total: room.questions.length,
    durationSec: getQuestionDurationSec(room, q),
  };
}

function getEligiblePlayers(room: Room): RoomPlayer[] {
  const all = Array.from(room.players.values());
  if (room.settings.mode === 'elimination') {
    return all.filter((p) => !p.eliminated);
  }
  return all;
}

function buildStateSnapshot(room: Room, forHost: boolean): RoomStateSnapshot {
  const q = getCurrentQuestion(room);
  const eligible = getEligiblePlayers(room);
  const answeredCount = eligible.filter((p) => p.hasAnsweredCurrent).length;

  const playerSnapshots: PlayerSnapshot[] = Array.from(room.players.values()).map((p) => ({
    id: p.id,
    name: p.name,
    avatarColor: p.avatarColor,
    score: p.score,
    correctCount: p.correctCount,
    answeredQuestions: p.answeredQuestions,
    totalResponseTimeMs: p.totalResponseTimeMs,
    streak: p.streak,
    bestStreak: p.bestStreak,
    eliminated: p.eliminated,
    eliminatedAtTier: p.eliminatedAtTier,
    connected: p.connected,
    hasAnsweredCurrent: p.hasAnsweredCurrent,
    lastAnswerCorrect: p.lastAnswerCorrect,
    lastPointsAwarded: p.lastPointsAwarded,
    lastResponseTimeMs: p.lastResponseTimeMs,
    lastAnswer: forHost || room.phase === 'reveal' ? p.lastAnswer : undefined,
  }));

  const sortedPlayers = sortLeaderboard(playerSnapshots, room.settings.mode);

  const snapshot: RoomStateSnapshot = {
    code: room.code,
    phase: room.phase,
    settings: { ...room.settings },
    questionIndex: room.questionIndex,
    totalQuestions: room.questions.length,
    questionEndsAt: room.questionEndsAt,
    questionStartedAt: room.questionStartedAt,
    paused: room.paused,
    pausedRemainingMs: room.pausedRemainingMs,
    serverNow: Date.now(),
    players: sortedPlayers,
    currentQuestion:
      (room.phase === 'question' || room.phase === 'reveal') && q
        ? toPublicQuestion(room, q)
        : null,
    revealedQuestion: room.phase === 'reveal' ? room.revealedQuestion : null,
    customQuestionsCount: room.customQuestions.length,
    answeredCount,
    eligibleCount: eligible.length,
  };

  if (forHost) {
    snapshot.customQuestions = [...room.customQuestions];
    if (q && (room.phase === 'question' || room.phase === 'reveal')) {
      snapshot.hostAnswerPreview = {
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
      };
    }
  }

  return snapshot;
}

function broadcastRoomState(room: Room): void {
  room.lastActivityAt = Date.now();
  if (room.hostSocket) {
    send(room.hostSocket, {
      type: 'room:state',
      state: buildStateSnapshot(room, true),
    });
  }
  const playerSnapshot = buildStateSnapshot(room, false);
  for (const player of room.players.values()) {
    if (player.socket) {
      send(player.socket, {
        type: 'room:state',
        state: playerSnapshot,
      });
    }
  }
}

function clearTimers(room: Room): void {
  if (room.timerHandle) {
    clearTimeout(room.timerHandle);
    room.timerHandle = null;
  }
  if (room.autoRevealHandle) {
    clearTimeout(room.autoRevealHandle);
    room.autoRevealHandle = null;
  }
}

function scheduleQuestionTimer(room: Room, remainingMs: number): void {
  clearTimers(room);
  room.timerHandle = setTimeout(() => {
    if (room.phase === 'question' && !room.paused) {
      revealCurrentQuestion(room);
    }
  }, Math.max(50, remainingMs));
}

function revealCurrentQuestion(room: Room): void {
  if (room.phase !== 'question') return;
  clearTimers(room);

  const q = getCurrentQuestion(room);
  if (!q) return;

  const durationSec = getQuestionDurationSec(room, q);
  const eligible = getEligiblePlayers(room);
  const optionCounts: Record<string, number> = {};
  if (q.type === 'mcq' && q.options) {
    for (const opt of q.options) {
      optionCounts[opt] = 0;
    }
  }

  let correctCount = 0;
  let answeredCount = 0;

  for (const player of room.players.values()) {
    const wasEliminated = player.eliminated;

    if (room.settings.mode === 'elimination' && wasEliminated) {
      // Eliminated players keep their previous status and can't gain/lose rank
      player.lastAnswerCorrect = undefined;
      player.lastPointsAwarded = 0;
      player.lastAnswer = undefined;
      player.lastResponseTimeMs = undefined;
      continue;
    }

    const answer = player.currentAnswer ?? '';
    const hasAnswered = Boolean(player.hasAnsweredCurrent && answer.trim().length > 0);
    const responseTimeMs = hasAnswered
      ? player.currentAnswerTimeMs ?? durationSec * 1000
      : durationSec * 1000;

    if (hasAnswered) {
      answeredCount++;
      if (q.type === 'mcq' && optionCounts[answer] !== undefined) {
        optionCounts[answer]++;
      }
    }

    const correct = hasAnswered ? isAnswerCorrect(q, answer) : false;
    const pointsAwarded = calculateQuestionPoints({
      isCorrect: correct,
      tier: q.tier,
      responseTimeMs,
      durationSec,
      streakBefore: player.streak,
    });

    player.answeredQuestions += 1;
    player.totalResponseTimeMs += responseTimeMs;
    player.lastAnswer = hasAnswered ? answer : 'Temps écoulé';
    player.lastAnswerCorrect = correct;
    player.lastPointsAwarded = pointsAwarded;
    player.lastResponseTimeMs = hasAnswered ? responseTimeMs : undefined;

    if (correct) {
      correctCount++;
      player.score += pointsAwarded;
      player.correctCount += 1;
      player.streak += 1;
      if (player.streak > player.bestStreak) {
        player.bestStreak = player.streak;
      }
      if (player.lowestCorrectTier === null || q.tier < player.lowestCorrectTier) {
        player.lowestCorrectTier = q.tier;
      }
    } else {
      player.streak = 0;
      if (
        shouldEliminatePlayer({
          mode: room.settings.mode,
          isCorrect: false,
          alreadyEliminated: wasEliminated,
        })
      ) {
        player.eliminated = true;
        player.eliminatedAtTier = q.tier;
      }
    }
  }

  room.phase = 'reveal';
  room.paused = false;
  room.pausedRemainingMs = null;
  room.questionEndsAt = null;
  room.revealedQuestion = {
    ...toPublicQuestion(room, q),
    correctAnswer: q.correctAnswer,
    explanation: q.explanation,
    optionCounts: q.type === 'mcq' ? optionCounts : undefined,
    correctCount,
    answeredCount,
    eligibleCount: eligible.length,
  };

  broadcastRoomState(room);
}

function startQuestionAtIndex(room: Room, idx: number): void {
  clearTimers(room);
  if (idx < 0 || idx >= room.questions.length) {
    room.phase = 'finished';
    room.questionEndsAt = null;
    room.paused = false;
    room.pausedRemainingMs = null;
    broadcastRoomState(room);
    return;
  }

  room.questionIndex = idx;
  const q = room.questions[idx];
  const durationSec = getQuestionDurationSec(room, q);
  const now = Date.now();

  room.phase = 'question';
  room.revealedQuestion = null;
  room.paused = false;
  room.pausedRemainingMs = null;
  room.questionStartedAt = now;
  room.questionEndsAt = now + durationSec * 1000;

  for (const player of room.players.values()) {
    player.hasAnsweredCurrent = false;
    player.currentAnswer = undefined;
    player.currentAnswerTimeMs = undefined;
    player.lastAnswer = undefined;
    player.lastAnswerCorrect = undefined;
    player.lastPointsAwarded = undefined;
    player.lastResponseTimeMs = undefined;
  }

  scheduleQuestionTimer(room, durationSec * 1000);
  broadcastRoomState(room);
}

function createRoom(hostSocket: WebSocket, customSettings?: Partial<RoomSettings>): Room {
  const code = generateRoomCode(new Set(rooms.keys()));
  const hostToken = randomUUID();
  const settings: RoomSettings = {
    ...DEFAULT_SETTINGS,
    ...customSettings,
    defaultDurationSec: Math.min(90, Math.max(10, customSettings?.defaultDurationSec ?? 30)),
    questionCount: Math.min(30, Math.max(3, customSettings?.questionCount ?? 10)),
  };

  const room: Room = {
    code,
    hostToken,
    hostSocket,
    phase: 'lobby',
    settings,
    customQuestions: [],
    questions: getQuestionsForPack(settings.packId, [], settings.questionCount),
    questionIndex: -1,
    questionStartedAt: null,
    questionEndsAt: null,
    paused: false,
    pausedRemainingMs: null,
    timerHandle: null,
    autoRevealHandle: null,
    players: new Map(),
    revealedQuestion: null,
    createdAt: Date.now(),
    lastActivityAt: Date.now(),
  };

  rooms.set(code, room);
  socketMeta.set(hostSocket, { role: 'host', roomCode: code, playerId: null });
  return room;
}

function handleMessage(ws: WebSocket, raw: string): void {
  let msg: ClientMessage;
  try {
    msg = JSON.parse(raw) as ClientMessage;
  } catch {
    send(ws, { type: 'room:error', message: 'Message invalide.' });
    return;
  }

  if (msg.type === 'ping') {
    send(ws, { type: 'pong', serverNow: Date.now() });
    return;
  }

  if (msg.type === 'room:create') {
    const room = createRoom(ws, msg.settings);
    send(ws, {
      type: 'room:created',
      code: room.code,
      hostToken: room.hostToken,
      state: buildStateSnapshot(room, true),
    });
    return;
  }

  if (msg.type === 'room:rejoin_host') {
    const code = normalizeRoomCode(msg.code);
    const room = rooms.get(code);
    if (!room || room.hostToken !== msg.hostToken) {
      send(ws, { type: 'room:error', message: 'Salon introuvable ou expiré.', code: 'NOT_FOUND' });
      return;
    }
    room.hostSocket = ws;
    socketMeta.set(ws, { role: 'host', roomCode: code, playerId: null });
    send(ws, {
      type: 'room:created',
      code: room.code,
      hostToken: room.hostToken,
      state: buildStateSnapshot(room, true),
    });
    return;
  }

  if (msg.type === 'room:join') {
    const code = normalizeRoomCode(msg.code);
    const room = rooms.get(code);
    if (!room) {
      send(ws, {
        type: 'room:error',
        message: 'Aucun salon actif avec ce code. Vérifiez les 4 lettres.',
        code: 'ROOM_NOT_FOUND',
      });
      return;
    }

    const name = sanitizePlayerName(msg.name);
    if (name.length < 2) {
      send(ws, {
        type: 'room:error',
        message: 'Entrez un pseudo d’au moins 2 caractères.',
        code: 'INVALID_NAME',
      });
      return;
    }

    // Rejoin existing player seat if playerId matches
    if (msg.playerId && room.players.has(msg.playerId)) {
      const existing = room.players.get(msg.playerId)!;
      existing.socket = ws;
      existing.connected = true;
      existing.name = name || existing.name;
      socketMeta.set(ws, { role: 'player', roomCode: code, playerId: existing.id });
      send(ws, {
        type: 'room:joined',
        code: room.code,
        playerId: existing.id,
        state: buildStateSnapshot(room, false),
      });
      broadcastRoomState(room);
      return;
    }

    // Ensure unique name within the room
    const lowerName = name.toLowerCase();
    const duplicate = Array.from(room.players.values()).find(
      (p) => p.name.toLowerCase() === lowerName
    );
    let finalName = name;
    if (duplicate) {
      if (!duplicate.connected) {
        // Take back disconnected seat seamlessly
        duplicate.socket = ws;
        duplicate.connected = true;
        socketMeta.set(ws, { role: 'player', roomCode: code, playerId: duplicate.id });
        send(ws, {
          type: 'room:joined',
          code: room.code,
          playerId: duplicate.id,
          state: buildStateSnapshot(room, false),
        });
        broadcastRoomState(room);
        return;
      }
      let suffix = 2;
      while (
        Array.from(room.players.values()).some(
          (p) => p.name.toLowerCase() === `${lowerName} ${suffix}`
        )
      ) {
        suffix++;
      }
      finalName = `${name} ${suffix}`;
    }

    const playerId = randomUUID();
    const joinDuringGame = room.phase !== 'lobby';
    const player: RoomPlayer = {
      id: playerId,
      name: finalName,
      avatarColor: pickAvatarColor(room.players.size),
      score: 0,
      correctCount: 0,
      answeredQuestions: 0,
      totalResponseTimeMs: 0,
      streak: 0,
      bestStreak: 0,
      eliminated: joinDuringGame && room.settings.mode === 'elimination',
      eliminatedAtTier: joinDuringGame && room.settings.mode === 'elimination' ? 99 : undefined,
      connected: true,
      hasAnsweredCurrent: false,
      lowestCorrectTier: null,
      socket: ws,
    };

    room.players.set(playerId, player);
    socketMeta.set(ws, { role: 'player', roomCode: code, playerId });

    send(ws, {
      type: 'room:joined',
      code: room.code,
      playerId,
      state: buildStateSnapshot(room, false),
    });
    broadcastRoomState(room);
    return;
  }

  const meta = socketMeta.get(ws);
  if (!meta || !meta.roomCode) {
    send(ws, { type: 'room:error', message: 'Connexion non associée à un salon.' });
    return;
  }

  const room = rooms.get(meta.roomCode);
  if (!room) {
    send(ws, { type: 'room:error', message: 'Le salon a été fermé.' });
    return;
  }

  // Host-only commands
  if (msg.type.startsWith('host:')) {
    if (meta.role !== 'host' || room.hostSocket !== ws) {
      send(ws, { type: 'room:error', message: 'Action réservée à l’animateur.' });
      return;
    }

    if (msg.type === 'host:update_settings') {
      if (room.phase !== 'lobby') return;
      room.settings = {
        ...room.settings,
        ...msg.settings,
        defaultDurationSec: Math.min(
          90,
          Math.max(10, msg.settings.defaultDurationSec ?? room.settings.defaultDurationSec)
        ),
        questionCount: Math.min(
          30,
          Math.max(3, msg.settings.questionCount ?? room.settings.questionCount)
        ),
      };
      room.questions = getQuestionsForPack(
        room.settings.packId,
        room.customQuestions,
        room.settings.questionCount
      );
      broadcastRoomState(room);
      return;
    }

    if (msg.type === 'host:add_question') {
      const q = msg.question;
      const prompt = String(q.prompt || '').trim();
      const correctAnswer = String(q.correctAnswer || '').trim();
      if (!prompt || !correctAnswer) return;

      const cleanOptions =
        q.type === 'mcq' && Array.isArray(q.options)
          ? q.options.map((o) => String(o).trim()).filter(Boolean)
          : undefined;

      const newQ: Question = {
        id: `custom-${randomUUID().slice(0, 8)}`,
        tier: Math.max(1, Math.min(95, Number(q.tier) || 50)),
        category: q.category || 'Pensée latérale',
        type: cleanOptions && cleanOptions.length >= 2 ? 'mcq' : 'text',
        prompt,
        options: cleanOptions && cleanOptions.length >= 2 ? cleanOptions : undefined,
        correctAnswer,
        acceptedAnswers: q.acceptedAnswers?.map((a) => a.trim()).filter(Boolean),
        explanation:
          String(q.explanation || '').trim() || `La bonne réponse était : ${correctAnswer}.`,
        isCustom: true,
      };
      room.customQuestions.push(newQ);
      if (room.phase === 'lobby') {
        room.questions = getQuestionsForPack(
          room.settings.packId,
          room.customQuestions,
          Math.max(room.settings.questionCount, room.customQuestions.length)
        );
      }
      broadcastRoomState(room);
      return;
    }

    if (msg.type === 'host:remove_question') {
      room.customQuestions = room.customQuestions.filter((q) => q.id !== msg.questionId);
      if (room.phase === 'lobby') {
        room.questions = getQuestionsForPack(
          room.settings.packId,
          room.customQuestions,
          room.settings.questionCount
        );
      }
      broadcastRoomState(room);
      return;
    }

    if (msg.type === 'host:kick') {
      const target = room.players.get(msg.playerId);
      if (!target) return;
      send(target.socket, {
        type: 'player:kicked',
        message: 'Vous avez été retiré du salon par l’animateur.',
      });
      if (target.socket) {
        socketMeta.set(target.socket, { role: null, roomCode: null, playerId: null });
      }
      room.players.delete(msg.playerId);
      broadcastRoomState(room);
      return;
    }

    if (msg.type === 'host:start') {
      room.questions = getQuestionsForPack(
        room.settings.packId,
        room.customQuestions,
        room.settings.questionCount
      );
      for (const p of room.players.values()) {
        p.score = 0;
        p.correctCount = 0;
        p.answeredQuestions = 0;
        p.totalResponseTimeMs = 0;
        p.streak = 0;
        p.bestStreak = 0;
        p.eliminated = false;
        p.eliminatedAtTier = undefined;
        p.lowestCorrectTier = null;
        p.hasAnsweredCurrent = false;
      }
      startQuestionAtIndex(room, 0);
      return;
    }

    if (msg.type === 'host:pause') {
      if (room.phase !== 'question' || room.paused || !room.questionEndsAt) return;
      clearTimers(room);
      room.paused = true;
      room.pausedRemainingMs = Math.max(500, room.questionEndsAt - Date.now());
      room.questionEndsAt = null;
      broadcastRoomState(room);
      return;
    }

    if (msg.type === 'host:resume') {
      if (room.phase !== 'question' || !room.paused || room.pausedRemainingMs === null) return;
      const remaining = room.pausedRemainingMs;
      room.paused = false;
      room.pausedRemainingMs = null;
      room.questionEndsAt = Date.now() + remaining;
      scheduleQuestionTimer(room, remaining);
      broadcastRoomState(room);
      return;
    }

    if (msg.type === 'host:reveal') {
      revealCurrentQuestion(room);
      return;
    }

    if (msg.type === 'host:next') {
      if (room.phase === 'question') {
        revealCurrentQuestion(room);
        return;
      }
      if (room.phase === 'reveal') {
        startQuestionAtIndex(room, room.questionIndex + 1);
      }
      return;
    }

    if (msg.type === 'host:restart') {
      clearTimers(room);
      room.phase = 'lobby';
      room.questionIndex = -1;
      room.questionStartedAt = null;
      room.questionEndsAt = null;
      room.paused = false;
      room.pausedRemainingMs = null;
      room.revealedQuestion = null;
      room.questions = getQuestionsForPack(
        room.settings.packId,
        room.customQuestions,
        room.settings.questionCount
      );
      for (const p of room.players.values()) {
        p.score = 0;
        p.correctCount = 0;
        p.answeredQuestions = 0;
        p.totalResponseTimeMs = 0;
        p.streak = 0;
        p.bestStreak = 0;
        p.eliminated = false;
        p.eliminatedAtTier = undefined;
        p.lowestCorrectTier = null;
        p.hasAnsweredCurrent = false;
        p.currentAnswer = undefined;
        p.currentAnswerTimeMs = undefined;
        p.lastAnswer = undefined;
        p.lastAnswerCorrect = undefined;
        p.lastPointsAwarded = undefined;
        p.lastResponseTimeMs = undefined;
      }
      broadcastRoomState(room);
      return;
    }
  }

  // Player answer submission
  if (msg.type === 'player:answer') {
    if (meta.role !== 'player' || !meta.playerId) return;
    if (room.phase !== 'question' || room.paused) return;

    const player = room.players.get(meta.playerId);
    if (!player) return;
    if (room.settings.mode === 'elimination' && player.eliminated) return;
    if (player.hasAnsweredCurrent) return; // Idempotent guard

    const answer = String(msg.answer || '').trim().slice(0, 120);
    if (!answer) return;

    const now = Date.now();
    if (room.questionEndsAt && now > room.questionEndsAt + 700) {
      return; // Reject late submission beyond small network grace
    }

    const q = getCurrentQuestion(room);
    if (!q) return;

    const responseTimeMs = room.questionStartedAt
      ? Math.max(100, now - room.questionStartedAt)
      : 1000;

    player.hasAnsweredCurrent = true;
    player.currentAnswer = answer;
    player.currentAnswerTimeMs = responseTimeMs;
    player.lastAnswer = answer;

    send(ws, {
      type: 'answer:accepted',
      questionId: q.id,
      answer,
      responseTimeMs,
    });

    broadcastRoomState(room);

    // Auto-reveal quickly once every eligible connected player has answered
    const eligible = getEligiblePlayers(room).filter((p) => p.connected);
    if (
      room.settings.autoReveal &&
      eligible.length > 0 &&
      eligible.every((p) => p.hasAnsweredCurrent)
    ) {
      if (room.autoRevealHandle) clearTimeout(room.autoRevealHandle);
      room.autoRevealHandle = setTimeout(() => {
        if (room.phase === 'question') {
          revealCurrentQuestion(room);
        }
      }, 650);
    }
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, activeRooms: rooms.size });
  });

  app.get('/api/rooms/:code', (req, res) => {
    const code = normalizeRoomCode(req.params.code || '');
    const room = rooms.get(code);
    if (!room) {
      res.status(404).json({ exists: false, message: 'Salon introuvable' });
      return;
    }
    res.json({
      exists: true,
      code: room.code,
      phase: room.phase,
      playerCount: room.players.size,
      mode: room.settings.mode,
    });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    socketMeta.set(ws, { role: null, roomCode: null, playerId: null });

    ws.on('message', (data) => {
      handleMessage(ws, data.toString());
    });

    ws.on('close', () => {
      const meta = socketMeta.get(ws);
      if (!meta || !meta.roomCode) return;
      const room = rooms.get(meta.roomCode);
      if (!room) return;

      if (meta.role === 'host' && room.hostSocket === ws) {
        room.hostSocket = null;
      } else if (meta.role === 'player' && meta.playerId) {
        const player = room.players.get(meta.playerId);
        if (player && player.socket === ws) {
          player.socket = null;
          player.connected = false;
          broadcastRoomState(room);
        }
      }
    });
  });

  // Periodic cleanup of stale rooms (> 4 hours idle)
  setInterval(() => {
    const cutoff = Date.now() - 4 * 60 * 60 * 1000;
    for (const [code, room] of rooms.entries()) {
      if (room.lastActivityAt < cutoff) {
        clearTimers(room);
        rooms.delete(code);
      }
    }
  }, 10 * 60 * 1000).unref();

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname);
    const publicDir = fs.existsSync(path.join(distPath, 'index.html'))
      ? distPath
      : path.resolve(__dirname, 'dist');
    app.use(express.static(publicDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(publicDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`100% Logique Live server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
