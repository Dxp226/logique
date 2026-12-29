export type GameMode = 'points' | 'elimination';

export type QuestionType = 'mcq' | 'text';

export type RoomPhase = 'lobby' | 'question' | 'reveal' | 'finished';

export type QuestionCategory =
  | 'Observation'
  | 'Suite logique'
  | 'Calcul malin'
  | 'Géométrie'
  | 'Logique verbale'
  | 'Pensée latérale';

export type PackId = 'emission' | 'flash' | 'soiree' | 'all';

export type VisualPuzzleId =
  | 'odd_symbol_grid'
  | 'clock_mirror'
  | 'triangle_count'
  | 'number_pyramid'
  | 'dice_opposite'
  | 'shape_sequence'
  | 'overlapping_squares'
  | 'stroop_count'
  | 'domino_series'
  | 'missing_slice'
  | 'match_equation'
  | 'cube_count'
  | 'arrow_pattern'
  | 'scales_balance';

export interface Question {
  id: string;
  tier: number; // Percentage of people who succeed (95 down to 1)
  category: QuestionCategory;
  type: QuestionType;
  prompt: string;
  options?: string[]; // 4 options for MCQ
  correctAnswer: string; // Display answer (exact match in options for MCQ)
  acceptedAnswers?: string[]; // Extra accepted variants for open text questions
  explanation: string;
  hint?: string;
  visualId?: VisualPuzzleId;
  timeLimitOverride?: number;
  isCustom?: boolean;
}

/** Public view of a question sent to players during 'question' phase (no spoilers!) */
export interface PublicQuestion {
  id: string;
  tier: number;
  category: QuestionCategory;
  type: QuestionType;
  prompt: string;
  options?: string[];
  visualId?: VisualPuzzleId;
  index: number;
  total: number;
  durationSec: number;
}

export interface RevealedQuestion extends PublicQuestion {
  correctAnswer: string;
  explanation: string;
  optionCounts?: Record<string, number>;
  correctCount: number;
  answeredCount: number;
  eligibleCount: number;
}

export interface PlayerAnswerRecord {
  questionId: string;
  answer: string;
  isCorrect: boolean;
  responseTimeMs: number;
  pointsAwarded: number;
}

export interface PlayerSnapshot {
  id: string;
  name: string;
  avatarColor: string;
  score: number;
  correctCount: number;
  answeredQuestions: number;
  totalResponseTimeMs: number;
  streak: number;
  bestStreak: number;
  eliminated: boolean;
  eliminatedAtTier?: number;
  connected: boolean;
  hasAnsweredCurrent: boolean;
  lastAnswerCorrect?: boolean;
  lastPointsAwarded?: number;
  lastResponseTimeMs?: number;
  lastAnswer?: string; // Visible only to host or during reveal
}

export interface RoomSettings {
  mode: GameMode;
  packId: PackId;
  defaultDurationSec: number;
  questionCount: number;
  autoReveal: boolean;
}

export interface RoomStateSnapshot {
  code: string;
  phase: RoomPhase;
  settings: RoomSettings;
  questionIndex: number;
  totalQuestions: number;
  questionEndsAt: number | null; // Server epoch ms when timer hits 0
  questionStartedAt: number | null;
  paused: boolean;
  pausedRemainingMs: number | null;
  serverNow: number;
  players: PlayerSnapshot[];
  currentQuestion: PublicQuestion | null;
  revealedQuestion: RevealedQuestion | null;
  hostAnswerPreview?: {
    correctAnswer: string;
    explanation: string;
  };
  customQuestionsCount: number;
  customQuestions?: Question[];
  answeredCount: number;
  eligibleCount: number;
}

export type ClientMessage =
  | { type: 'room:create'; settings?: Partial<RoomSettings> }
  | { type: 'room:rejoin_host'; code: string; hostToken: string }
  | { type: 'room:join'; code: string; name: string; playerId?: string }
  | { type: 'host:update_settings'; settings: Partial<RoomSettings> }
  | { type: 'host:add_question'; question: Omit<Question, 'id' | 'isCustom'> }
  | { type: 'host:remove_question'; questionId: string }
  | { type: 'host:kick'; playerId: string }
  | { type: 'host:start' }
  | { type: 'host:pause' }
  | { type: 'host:resume' }
  | { type: 'host:reveal' }
  | { type: 'host:next' }
  | { type: 'host:restart' }
  | { type: 'player:answer'; answer: string }
  | { type: 'ping' };

export type ServerMessage =
  | { type: 'room:created'; code: string; hostToken: string; state: RoomStateSnapshot }
  | { type: 'room:joined'; code: string; playerId: string; state: RoomStateSnapshot }
  | { type: 'room:state'; state: RoomStateSnapshot }
  | { type: 'room:error'; message: string; code?: string }
  | { type: 'player:kicked'; message: string }
  | { type: 'answer:accepted'; questionId: string; answer: string; responseTimeMs: number }
  | { type: 'pong'; serverNow: number };

export interface QuestionPackInfo {
  id: PackId;
  label: string;
  subtitle: string;
  count: number;
}
