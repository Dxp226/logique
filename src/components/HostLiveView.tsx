import React from 'react';
import {
  Pause,
  Play,
  Eye,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  Volume2,
  VolumeX,
  LogOut,
  Users,
} from 'lucide-react';
import type { RoomStateSnapshot } from '../game/types';
import { formatResponseTime } from '../game/scoring';
import { TimerBar } from './TimerBar';
import { PuzzleVisual } from './PuzzleVisual';
import { BrandMark } from './BrandMark';

interface HostLiveViewProps {
  state: RoomStateSnapshot;
  remainingSec: number;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onResume: () => void;
  onReveal: () => void;
  onNext: () => void;
  onRestart: () => void;
  onLeave: () => void;
}

export const HostLiveView: React.FC<HostLiveViewProps> = ({
  state,
  remainingSec,
  muted,
  onToggleMute,
  onPause,
  onResume,
  onReveal,
  onNext,
  onRestart,
  onLeave,
}) => {
  const isReveal = state.phase === 'reveal';
  const q = state.currentQuestion;
  const rev = state.revealedQuestion;
  const isLastQuestion = state.questionIndex >= state.totalQuestions - 1;

  const successPct =
    rev && rev.eligibleCount > 0 ? Math.round((rev.correctCount / rev.eligibleCount) * 100) : 0;

  return (
    <div className="min-h-[100svh] bg-[#081121] text-slate-100 flex flex-col">
      {/* Compact Sticky Host Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0A1529]/95 px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <BrandMark compact />
          <span className="hidden sm:inline text-slate-500">·</span>
          <span className="font-mono font-bold text-sm text-amber-400 tracking-widest shrink-0">
            {state.code}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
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
            onClick={onRestart}
            aria-label="Revenir au salon"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-300 hover:bg-white/10"
            title="Nouvelle partie"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onLeave}
            aria-label="Quitter"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-300 hover:text-red-300 hover:bg-white/10"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Question & Controls Column */}
          <section className="lg:col-span-6 space-y-4">
            {q && (
              <div className="rounded-2xl bg-[#0E1B33] border border-white/10 p-4 sm:p-6">
                {/* Unboxed metadata line */}
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-3">
                  <span>
                    Question {q.index + 1}/{q.total} · {q.category}
                  </span>
                  <span className="font-mono font-bold text-amber-400 text-sm">
                    {q.tier} %
                  </span>
                </div>

                {/* Live Timer */}
                {!isReveal && (
                  <div className="mb-4">
                    <TimerBar
                      remainingSec={remainingSec}
                      totalSec={q.durationSec}
                      paused={state.paused}
                    />
                  </div>
                )}

                <h1 className="font-display font-bold text-lg sm:text-xl text-slate-50 leading-snug">
                  {q.prompt}
                </h1>

                {q.visualId && (
                  <div className="max-w-[240px] sm:max-w-[320px] mx-auto">
                    <PuzzleVisual visualId={q.visualId} />
                  </div>
                )}

                {/* Host Answer Key / Distribution */}
                {isReveal && rev ? (
                  <div className="mt-4 pt-4 border-t border-white/10 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
                        <CheckCircle2 className="w-5 h-5 shrink-0" />
                        <span>Réponse : {rev.correctAnswer}</span>
                      </div>
                      <span className="font-mono text-sm font-bold text-slate-200 tabular-nums">
                        {rev.correctCount}/{rev.eligibleCount} ({successPct}%)
                      </span>
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {rev.explanation}
                    </p>

                    {rev.optionCounts && rev.options && (
                      <div className="space-y-2 pt-2">
                        {rev.options.map((opt) => {
                          const count = rev.optionCounts?.[opt] ?? 0;
                          const pct =
                            rev.answeredCount > 0
                              ? Math.round((count / rev.answeredCount) * 100)
                              : 0;
                          const isCorrect = opt === rev.correctAnswer;
                          return (
                            <div key={opt} className="space-y-1">
                              <div className="flex items-center justify-between text-xs">
                                <span
                                  className={
                                    isCorrect
                                      ? 'font-semibold text-emerald-300'
                                      : 'text-slate-300'
                                  }
                                >
                                  {opt}
                                </span>
                                <span className="font-mono tabular-nums text-slate-400">
                                  {count} ({pct}%)
                                </span>
                              </div>
                              <div className="h-2 rounded-full bg-[#081121] overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    isCorrect ? 'bg-emerald-400' : 'bg-slate-600'
                                  }`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-400 truncate">
                      Réponse :{' '}
                      <strong className="text-emerald-300">
                        {state.hostAnswerPreview?.correctAnswer ?? '—'}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono tabular-nums font-bold text-slate-100 shrink-0" data-testid="host-answered-count">
                      <Users className="w-3.5 h-3.5 text-amber-400" />
                      {state.answeredCount} / {state.eligibleCount}
                    </span>
                  </div>
                )}

                {/* Live Host Control Buttons (thumb-friendly 48px height) */}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  {!isReveal ? (
                    <>
                      <button
                        type="button"
                        onClick={state.paused ? onResume : onPause}
                        className="min-h-[46px] px-4 rounded-xl bg-white/10 hover:bg-white/15 text-slate-100 font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                      >
                        {state.paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                        {state.paused ? 'Reprendre' : 'Pause'}
                      </button>
                      <button
                        type="button"
                        onClick={onReveal}
                        className="min-h-[46px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#081121] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                      >
                        <Eye className="w-4 h-4" />
                        Révéler
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={onNext}
                      className="col-span-2 min-h-[48px] px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#081121] font-display font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <span>{isLastQuestion ? 'Afficher le podium final' : 'Question suivante'}</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Live Scoreboard Column (Hero on Host Phone!) */}
          <section className="lg:col-span-6 rounded-2xl bg-[#0E1B33] border border-white/10 overflow-hidden">
            <div className="px-4 sm:px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-slate-50">
                Classement en direct
              </h2>
              <span className="text-xs text-slate-400 tabular-nums">
                {state.settings.mode === 'elimination' ? 'Éliminatoire' : 'Points'} ·{' '}
                {state.players.length} joueur{state.players.length > 1 ? 's' : ''}
              </span>
            </div>

            {state.players.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-400">
                Aucun participant connecté. Partagez le code {state.code} pour jouer ensemble.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse" data-testid="host-scoreboard">
                  <thead>
                    <tr className="border-b border-white/8 text-xs text-slate-400 font-medium">
                      <th className="py-2.5 pl-4 pr-2 w-10">#</th>
                      <th className="py-2.5 px-2">Joueur</th>
                      <th className="py-2.5 px-2">Statut</th>
                      <th className="py-2.5 pr-4 pl-2 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.players.map((p, idx) => (
                      <tr
                        key={p.id}
                        className={`border-b border-white/5 last:border-0 ${
                          p.eliminated ? 'opacity-60' : ''
                        }`}
                      >
                        <td className="py-3 pl-4 pr-2 font-mono tabular-nums text-sm font-bold text-slate-400">
                          {idx + 1}
                        </td>
                        <td className="py-3 px-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-7 h-7 rounded-full flex items-center justify-center font-display font-bold text-xs text-[#081121] shrink-0"
                              style={{ backgroundColor: p.avatarColor }}
                              aria-hidden="true"
                            >
                              {p.name.slice(0, 1).toUpperCase()}
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-slate-100 truncate max-w-[140px] sm:max-w-[200px]">
                                {p.name}
                              </div>
                              <div className="text-[11px] text-slate-400 tabular-nums">
                                {p.correctCount}/{p.answeredQuestions} juste{p.correctCount > 1 ? 's' : ''}
                                {p.streak >= 2 ? ` · série ${p.streak}` : ''}
                                {isReveal && p.lastResponseTimeMs
                                  ? ` · ${formatResponseTime(p.lastResponseTimeMs)}`
                                  : ''}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-2 text-xs whitespace-nowrap">
                          {p.eliminated ? (
                            <span className="inline-flex items-center gap-1 text-red-400 font-medium">
                              <XCircle className="w-3.5 h-3.5" />
                              Éliminé
                            </span>
                          ) : isReveal ? (
                            p.lastAnswerCorrect ? (
                              <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                +{p.lastPointsAwarded ?? 0}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-red-400 font-medium">
                                <XCircle className="w-3.5 h-3.5" />
                                Raté
                              </span>
                            )
                          ) : p.hasAnsweredCurrent ? (
                            <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Répondu
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-slate-400">
                              <Clock className="w-3.5 h-3.5" />
                              En cours
                            </span>
                          )}
                        </td>
                        <td className="py-3 pr-4 pl-2 text-right font-mono tabular-nums font-bold text-base text-amber-300">
                          {p.score}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};
