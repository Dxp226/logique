import type { GameMode, PlayerSnapshot, Question } from './types';

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const FRENCH_NUMBER_WORDS: Record<string, string> = {
  zero: '0',
  aucun: '0',
  aucune: '0',
  rien: '0',
  un: '1',
  une: '1',
  deux: '2',
  trois: '3',
  quatre: '4',
  cinq: '5',
  six: '6',
  sept: '7',
  huit: '8',
  neuf: '9',
  dix: '10',
  onze: '11',
  douze: '12',
  treize: '13',
  quatorze: '14',
  quinze: '15',
  seize: '16',
  vingt: '20',
  trente: '30',
  quarante: '40',
  cinquante: '50',
  soixante: '60',
  cent: '100',
};

export const AVATAR_COLORS = [
  '#EAB308',
  '#38BDF8',
  '#34D399',
  '#F97316',
  '#A78BFA',
  '#FB7185',
  '#2DD4BF',
  '#FBBF24',
  '#60A5FA',
  '#4ADE80',
];

/**
 * Generates an unambiguous 4-character room code (no 0/O or 1/I confusion).
 */
export function generateRoomCode(existingCodes: Set<string> = new Set()): string {
  for (let attempt = 0; attempt < 100; attempt++) {
    let code = '';
    for (let i = 0; i < 4; i++) {
      const idx = Math.floor(Math.random() * ROOM_CODE_ALPHABET.length);
      code += ROOM_CODE_ALPHABET[idx];
    }
    if (!existingCodes.has(code)) {
      return code;
    }
  }
  return `${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

export function normalizeRoomCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
}

export function sanitizePlayerName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, 22);
}

export function pickAvatarColor(index: number): string {
  return AVATAR_COLORS[index % AVATAR_COLORS.length];
}

/**
 * Normalizes a free-text answer for fair comparison across phones:
 * lowercase, strip accents/diacritics, strip leading articles, normalize spaces & punctuation,
 * and convert common French number words to digits.
 */
export function normalizeAnswer(raw: string): string {
  const cleaned = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[’'`]/g, ' ')
    .replace(/[.,;:!?%°€$()[\]{}«»"–—-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return '';

  // Remove optional French articles at the start for word answers
  const withoutArticle = cleaned.replace(/^(le|la|les|l|un|une|des|du|de)\s+/, '');
  if (FRENCH_NUMBER_WORDS[withoutArticle] !== undefined) {
    return FRENCH_NUMBER_WORDS[withoutArticle];
  }
  if (FRENCH_NUMBER_WORDS[cleaned] !== undefined) {
    return FRENCH_NUMBER_WORDS[cleaned];
  }

  // Strip unit suffix like "cm", "h", "min", "ans", "km" when preceded by a pure number
  const numericOnly = withoutArticle.replace(
    /^(\d+(?:[.,]\d+)?)\s*(ans?|h|heures?|min|minutes?|s|sec|secondes?|cm|m|km|g|kg|euros?|points?|fois|jours?|mois|degres?|%|\$|€)$/,
    '$1'
  );

  return numericOnly.trim();
}

export function isAnswerCorrect(question: Question, submittedRaw: string): boolean {
  const submitted = submittedRaw.trim();
  if (!submitted) return false;

  if (question.type === 'mcq') {
    return normalizeAnswer(submitted) === normalizeAnswer(question.correctAnswer);
  }

  const normalizedSubmitted = normalizeAnswer(submitted);
  if (!normalizedSubmitted) return false;

  const candidates = [question.correctAnswer, ...(question.acceptedAnswers ?? [])];
  for (const candidate of candidates) {
    if (normalizeAnswer(candidate) === normalizedSubmitted) {
      return true;
    }
  }

  // Also check raw stripped-space alphanumeric match for tricky sequences like "10 h 10" vs "10h10"
  const compactSubmitted = submitted
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

  if (compactSubmitted) {
    for (const candidate of candidates) {
      const compactCandidate = candidate
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
      if (compactCandidate && compactSubmitted === compactCandidate) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Calculates points awarded for a question.
 * Harder questions (lower tier %, e.g. 1% vs 95%) award more base points.
 * Fast responses receive a proportional speed bonus up to +500 pts.
 */
export function calculateQuestionPoints(params: {
  isCorrect: boolean;
  tier: number;
  responseTimeMs: number;
  durationSec: number;
  streakBefore: number;
}): number {
  if (!params.isCorrect) return 0;

  const clampedTier = Math.max(1, Math.min(95, params.tier));
  // Base points scale from 1000 (95%) up to 2880 (1%)
  const difficultyBase = Math.round(1000 + (95 - clampedTier) * 20);

  const maxMs = Math.max(1000, params.durationSec * 1000);
  const elapsed = Math.max(0, Math.min(maxMs, params.responseTimeMs));
  const speedRatio = 1 - elapsed / maxMs;
  const speedBonus = Math.round(speedRatio * 500);

  const streakBonus = Math.min(params.streakBefore, 5) * 100;

  return difficultyBase + speedBonus + streakBonus;
}

/**
 * Determines whether a player becomes eliminated after answering (or timing out)
 * in 'elimination' mode (classic 100% Logique).
 */
export function shouldEliminatePlayer(params: {
  mode: GameMode;
  isCorrect: boolean;
  alreadyEliminated: boolean;
}): boolean {
  if (params.mode !== 'elimination') return false;
  if (params.alreadyEliminated) return true;
  return !params.isCorrect;
}

/**
 * Ranks players for leaderboard display:
 * - In 'elimination' mode: survivors always rank above eliminated players (by survival tier),
 *   then by score DESC, then by total response time ASC.
 * - In 'points' mode: score DESC, then correctCount DESC, then totalResponseTimeMs ASC.
 */
export function sortLeaderboard(
  players: PlayerSnapshot[],
  mode: GameMode
): PlayerSnapshot[] {
  return [...players].sort((a, b) => {
    if (mode === 'elimination') {
      if (a.eliminated !== b.eliminated) {
        return a.eliminated ? 1 : -1;
      }
      if (a.eliminated && b.eliminated) {
        // Later elimination (lower tier %) ranks higher
        const tierA = a.eliminatedAtTier ?? 999;
        const tierB = b.eliminatedAtTier ?? 999;
        if (tierA !== tierB) return tierA - tierB;
      }
    }

    if (b.score !== a.score) return b.score - a.score;
    if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
    if (a.totalResponseTimeMs !== b.totalResponseTimeMs) {
      return a.totalResponseTimeMs - b.totalResponseTimeMs;
    }
    return a.name.localeCompare(b.name, 'fr');
  });
}

/**
 * Formats milliseconds into crisp seconds text (e.g. "4,2 s").
 */
export function formatResponseTime(ms: number): string {
  if (ms <= 0) return '—';
  const sec = (ms / 1000).toFixed(1).replace('.', ',');
  return `${sec} s`;
}

/**
 * Computes the highest logical tier badge label achieved by a player.
 */
export function getLogicRankBadge(params: {
  correctCount: number;
  totalQuestions: number;
  lowestCorrectTier: number | null;
  eliminated: boolean;
  mode: GameMode;
}): { title: string; subtitle: string } {
  if (params.correctCount === 0) {
    return {
      title: 'Échauffement',
      subtitle: 'La logique demande un peu de pratique — retentez votre chance !',
    };
  }

  if (params.lowestCorrectTier !== null && params.lowestCorrectTier <= 1 && !params.eliminated) {
    return {
      title: 'Club du 1 %',
      subtitle: 'Exploit magistral : vous avez franchi l’ultime question à 1 %.',
    };
  }

  const ratio = params.totalQuestions > 0 ? params.correctCount / params.totalQuestions : 0;

  if (params.mode === 'elimination' && !params.eliminated && ratio >= 0.85) {
    return {
      title: 'Finaliste d’or',
      subtitle: 'Sans-faute jusqu’au bout de l’émission.',
    };
  }

  if (ratio >= 0.85 || (params.lowestCorrectTier !== null && params.lowestCorrectTier <= 10)) {
    return {
      title: 'Top 10 %',
      subtitle: 'Esprit très affûté face aux pièges visuels et logiques.',
    };
  }
  if (ratio >= 0.65 || (params.lowestCorrectTier !== null && params.lowestCorrectTier <= 25)) {
    return {
      title: 'Top 25 %',
      subtitle: 'Solide sens de l’observation et belle rapidité.',
    };
  }
  if (ratio >= 0.45) {
    return {
      title: 'Top 50 %',
      subtitle: 'Bon parcours : vous avez déjoué plusieurs pièges classiques.',
    };
  }
  return {
    title: 'Esprit curieux',
    subtitle: 'Les pièges du chrono vous ont eu — la revanche est immédiate.',
  };
}
