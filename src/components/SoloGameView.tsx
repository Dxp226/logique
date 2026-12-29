import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Home,
  Volume2,
  VolumeX,
  Send,
  Trophy,
} from 'lucide-react';
import { getQuestionsForPack } from '../game/questions';
import {
  calculateQuestionPoints,
  getLogicRankBadge,
  isAnswerCorrect,
} from '../game/scoring';
import { TimerBar } from './TimerBar';
import { PuzzleVisual } from './PuzzleVisual';
import { BrandMark } from './BrandMark';
import { sound } from '../utils/sound';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
const SOLO_DURATION_SEC = 30;
const SOLO_BEST_KEY = 'logique_live_solo_best';

interface SoloGameViewProps {
  muted: boolean;
  onToggleMute: () => void;
  onExit: () => void;
}

export const SoloGameView: React.FC<SoloGameViewProps> = ({
  muted,
  onToggleMute,
  onExit,
}) => {
  const [questions] = useState(() => getQuestionsForPack('emission'));
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<'question' | 'reveal' | 'finished'>('question');
  const [remainingSec, setRemainingSec] = useState(SOLO_DURATION_SEC);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lowestCorrectTier, setLowestCorrectTier] = useState<number | null>(null);
  const [lastAnswer, setLastAnswer] = useState<string>('');
  const [lastCorrect, setLastCorrect] = useState<boolean>(false);
  const [lastPoints, setLastPoints] = useState<number>(0);
  const [textInput, setTextInput] = useState('');
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(SOLO_BEST_KEY) || 0);
    } catch {
      return 0;
    }
  });

  const startedAtRef = useRef<number>(Date.now());
  const lastTickSecRef = useRef<number>(SOLO_DURATION_SEC);

  const q = questions[index];

  const finishQuestion = useCallback(
    (submitted: string, timedOut = false) => {
      if (phase !== 'question' || !q) return;
      const elapsedMs = Math.max(100, Date.now() - startedAtRef.current);
      const ok = !timedOut && isAnswerCorrect(q, submitted);
      const pts = calculateQuestionPoints({
        isCorrect: ok,
        tier: q.tier,
        responseTimeMs: elapsedMs,
        durationSec: SOLO_DURATION_SEC,
        streakBefore: streak,
      });

      setLastAnswer(timedOut ? 'Temps écoulé' : submitted);
      setLastCorrect(ok);
      setLastPoints(pts);

      if (ok) {
        sound.playCorrect();
        setScore((s) => s + pts);
        setCorrectCount((c) => c + 1);
        setStreak((st) => st + 1);
        setLowestCorrectTier((prev) => (prev === null ? q.tier : Math.min(prev, q.tier)));
      } else {
        sound.playWrong();
        setStreak(0);
      }

      setPhase('reveal');
    },
    [phase, q, streak]
  );

  // Sync body state attribute for testability
  useEffect(() => {
    document.body.dataset.state = phase === 'finished' ? 'gameover' : 'playing';
  }, [phase]);

  // Countdown loop
  useEffect(() => {
    if (phase !== 'question') return;
    startedAtRef.current = Date.now();
    lastTickSecRef.current = SOLO_DURATION_SEC;
    setRemainingSec(SOLO_DURATION_SEC);
    setTextInput('');
    sound.playQuestionStart();

    const interval = window.setInterval(() => {
      const elapsed = (Date.now() - startedAtRef.current) / 1000;
      const rem = Math.max(0, SOLO_DURATION_SEC - elapsed);
      setRemainingSec(rem);
      const ceilSec = Math.ceil(rem);
      if (ceilSec <= 5 && ceilSec > 0 && ceilSec < lastTickSecRef.current) {
        lastTickSecRef.current = ceilSec;
        sound.playTick(true);
      }
      if (rem <= 0) {
        window.clearInterval(interval);
        finishQuestion('', true);
      }
    }, 80);

    return () => window.clearInterval(interval);
  }, [index, phase, finishQuestion]);

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      sound.playFanfare();
      if (score > bestScore) {
        setBestScore(score);
        try {
          localStorage.setItem(SOLO_BEST_KEY, String(score));
        } catch {
          // ignore
        }
      }
      setPhase('finished');
    } else {
      setIndex((i) => i + 1);
      setPhase('question');
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    setLowestCorrectTier(null);
    setLastAnswer('');
    setLastCorrect(false);
    setLastPoints(0);
    setPhase('question');
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    finishQuestion(textInput.trim(), false);
  };

  const rankBadge = getLogicRankBadge({
    correctCount,
    totalQuestions: questions.length,
    lowestCorrectTier,
    eliminated: false,
    mode: 'points',
  });

  return (
    <div className="min-h-[100svh] bg-[#081121] text-slate-100 flex flex-col">
      <header className="border-b border-white/10 bg-[#0A1529]/95 px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <BrandMark compact />
        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono tabular-nums font-bold text-sm text-amber-300" data-testid="solo-score">
            {score} pts
          </span>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Activer le son' : 'Couper le son'}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-300 hover:bg-white/10"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onExit}
            aria-label="Retour à l’accueil"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-300 hover:bg-white/10"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-6 sm:py-8 flex flex-col justify-center">
        {phase === 'finished' ? (
          <div className="rounded-2xl bg-[#0E1B33] border border-white/10 p-6 sm:p-8 text-center animate-pop-in space-y-5">
            <Trophy className="w-12 h-12 text-amber-400 mx-auto" />
            <div>
              <h1 className="font-display font-extrabold text-3xl text-slate-50">
                {rankBadge.title}
              </h1>
              <p className="text-sm text-slate-300 mt-1.5 max-w-md mx-auto">
                {rankBadge.subtitle}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3 max-w-md mx-auto pt-2">
              <div className="rounded-xl bg-[#081121] border border-white/10 p-3">
                <div className="font-mono font-bold text-xl text-amber-300 tabular-nums">
                  {score}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">Score</div>
              </div>
              <div className="rounded-xl bg-[#081121] border border-white/10 p-3">
                <div className="font-mono font-bold text-xl text-slate-100 tabular-nums">
                  {correctCount}/{questions.length}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">Bonnes</div>
              </div>
              <div className="rounded-xl bg-[#081121] border border-white/10 p-3">
                <div className="font-mono font-bold text-xl text-emerald-300 tabular-nums">
                  {bestScore}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">Record</div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                data-start="true"
                onClick={handleRestart}
                className="min-h-[48px] px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#081121] font-display font-bold text-base inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                Rejouer
              </button>
              <button
                type="button"
                onClick={onExit}
                className="min-h-[48px] px-6 rounded-xl bg-white/10 hover:bg-white/15 text-slate-100 font-semibold text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                Accueil
              </button>
            </div>
          </div>
        ) : (
          q && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  Question {index + 1}/{questions.length} · {q.category}
                </span>
                <span className="font-mono font-bold text-amber-400 text-sm">
                  Niveau {q.tier} %
                </span>
              </div>

              {phase === 'question' && (
                <TimerBar remainingSec={remainingSec} totalSec={SOLO_DURATION_SEC} />
              )}

              <div className="rounded-2xl bg-[#0E1B33] border border-white/10 p-5 sm:p-6">
                <h1 className="font-display font-bold text-xl sm:text-2xl text-slate-50 leading-snug">
                  {q.prompt}
                </h1>

                {q.visualId && <PuzzleVisual visualId={q.visualId} />}

                {phase === 'question' ? (
                  <div className="mt-5">
                    {q.type === 'mcq' && q.options ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {q.options.map((opt, idx) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => finishQuestion(opt, false)}
                            className="min-h-[56px] w-full text-left px-4 py-3 rounded-xl bg-[#081121] border border-white/15 hover:border-amber-400 hover:bg-amber-400/10 active:scale-[0.99] transition-all flex items-center gap-3 cursor-pointer"
                          >
                            <span className="w-8 h-8 rounded-lg bg-white/8 text-amber-300 font-mono font-bold text-sm flex items-center justify-center shrink-0">
                              {OPTION_LETTERS[idx] ?? idx + 1}
                            </span>
                            <span className="font-medium text-base text-slate-50">{opt}</span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <form onSubmit={handleTextSubmit} className="flex gap-2">
                        <label htmlFor="solo-text-answer" className="sr-only">
                          Votre réponse
                        </label>
                        <input
                          id="solo-text-answer"
                          type="text"
                          autoFocus
                          autoComplete="off"
                          value={textInput}
                          onChange={(e) => setTextInput(e.target.value)}
                          placeholder="Votre réponse…"
                          className="flex-1 min-h-[52px] rounded-xl bg-[#081121] border border-white/15 px-4 text-base text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
                        />
                        <button
                          type="submit"
                          disabled={!textInput.trim()}
                          className="min-h-[52px] px-5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-[#081121] font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                        >
                          <Send className="w-4 h-4" />
                          <span>Valider</span>
                        </button>
                      </form>
                    )}
                  </div>
                ) : (
                  <div className="mt-5 pt-5 border-t border-white/10 space-y-4 animate-pop-in">
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className={`flex items-center gap-2 font-display font-bold text-xl ${
                          lastCorrect ? 'text-emerald-300' : 'text-red-300'
                        }`}
                      >
                        {lastCorrect ? (
                          <CheckCircle2 className="w-6 h-6 shrink-0" />
                        ) : (
                          <XCircle className="w-6 h-6 shrink-0" />
                        )}
                        <span>
                          {lastCorrect
                            ? 'Bonne réponse !'
                            : lastAnswer === 'Temps écoulé'
                            ? 'Temps écoulé'
                            : 'Dommage…'}
                        </span>
                      </div>
                      {lastCorrect && (
                        <span className="font-mono font-bold text-amber-300 text-lg tabular-nums">
                          +{lastPoints} pts
                        </span>
                      )}
                    </div>

                    <div className="rounded-xl bg-[#081121] border border-white/10 p-4 space-y-1">
                      <p className="text-xs text-slate-400">Réponse attendue : </p>
                      <p className="font-display font-bold text-base text-emerald-300">
                        {q.correctAnswer}
                      </p>
                      <p className="text-sm text-slate-300 leading-relaxed pt-1">
                        {q.explanation}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleNext}
                      className="w-full min-h-[50px] px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#081121] font-display font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <span>
                        {index + 1 >= questions.length ? 'Voir mon résultat' : 'Question suivante'}
                      </span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )
        )}
      </main>
    </div>
  );
};
