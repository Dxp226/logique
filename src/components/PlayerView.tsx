import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Send,
  Volume2,
  VolumeX,
  LogOut,
  Users,
} from 'lucide-react';
import type { RoomStateSnapshot } from '../game/types';
import { TimerBar } from './TimerBar';
import { PuzzleVisual } from './PuzzleVisual';
import { BrandMark } from './BrandMark';

interface PlayerViewProps {
  state: RoomStateSnapshot;
  playerId: string;
  remainingSec: number;
  submittedAnswer: string | null;
  muted: boolean;
  onToggleMute: () => void;
  onSubmitAnswer: (answer: string) => void;
  onLeave: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const PlayerView: React.FC<PlayerViewProps> = ({
  state,
  playerId,
  remainingSec,
  submittedAnswer,
  muted,
  onToggleMute,
  onSubmitAnswer,
  onLeave,
}) => {
  const [textInput, setTextInput] = useState('');

  const me = state.players.find((p) => p.id === playerId) ?? null;
  const myRank = state.players.findIndex((p) => p.id === playerId) + 1;
  const q = state.currentQuestion;
  const rev = state.revealedQuestion;

  // Clear text input when advancing to a new question
  useEffect(() => {
    setTextInput('');
  }, [q?.id]);

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = textInput.trim();
    if (!cleaned) return;
    onSubmitAnswer(cleaned);
  };

  const hasAnswered = Boolean(submittedAnswer || me?.hasAnsweredCurrent);
  const canAnswer =
    state.phase === 'question' && !state.paused && !hasAnswered && !me?.eliminated;

  return (
    <div className="min-h-[100svh] bg-[#081121] text-slate-100 flex flex-col">
      {/* Compact Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0A1529]/95 px-4 h-14 flex items-center justify-between gap-3">
        <BrandMark compact />
        <div className="flex items-center gap-2 shrink-0">
          {me && (
            <span className="font-mono tabular-nums text-sm font-bold text-amber-300" data-testid="player-score">
              {me.score} pts
            </span>
          )}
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
            onClick={onLeave}
            aria-label="Quitter la partie"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-300 hover:text-red-300 hover:bg-white/10"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-5 sm:py-8 flex flex-col justify-center">
        {/* Waiting Lobby */}
        {state.phase === 'lobby' && (
          <div className="rounded-2xl bg-[#0E1B33] border border-white/10 p-6 sm:p-8 text-center animate-fade-up">
            {me && (
              <div
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center font-display font-bold text-2xl text-[#081121]"
                style={{ backgroundColor: me.avatarColor }}
              >
                {me.name.slice(0, 1).toUpperCase()}
              </div>
            )}
            <h1 className="font-display font-bold text-2xl text-slate-50 mb-1">
              Bienvenue, {me?.name ?? 'Joueur'}
            </h1>
            <p className="text-sm text-slate-300 mb-6">
              Vous êtes connecté au salon{' '}
              <span className="font-mono font-bold text-amber-400 tracking-wider">{state.code}</span>.
              L’animateur va lancer la partie dans un instant.
            </p>
            <div className="inline-flex items-center gap-2 text-sm text-slate-400">
              <Users className="w-4 h-4 text-amber-400" />
              <span className="tabular-nums">
                {state.players.length} participant{state.players.length > 1 ? 's' : ''} prêt
                {state.players.length > 1 ? 's' : ''}
              </span>
            </div>
          </div>
        )}

        {/* Active Question */}
        {state.phase === 'question' && q && (
          <div className="space-y-4 animate-fade-up">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>
                Question {q.index + 1}/{q.total} · {q.category}
              </span>
              <span className="font-mono font-bold text-amber-400 text-sm">
                Niveau {q.tier} %
              </span>
            </div>

            <TimerBar
              remainingSec={remainingSec}
              totalSec={q.durationSec}
              paused={state.paused}
            />

            <div className="rounded-2xl bg-[#0E1B33] border border-white/10 p-5 sm:p-6">
              <h1
                className="font-display font-bold text-xl sm:text-2xl text-slate-50 leading-snug"
                style={{ textWrap: 'balance' }}
              >
                {q.prompt}
              </h1>

              {q.visualId && <PuzzleVisual visualId={q.visualId} />}

              {me?.eliminated && (
                <div className="mt-4 rounded-xl bg-red-500/10 border border-red-400/30 p-3 text-sm text-red-300 flex items-center gap-2">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>Vous êtes éliminé — vous suivez la suite en spectateur.</span>
                </div>
              )}

              {/* Answer Input Area */}
              {!me?.eliminated && (
                <div className="mt-5">
                  {hasAnswered ? (
                    <div
                      data-testid="player-locked-in"
                      className="rounded-xl bg-emerald-500/12 border border-emerald-400/35 p-5 text-center"
                    >
                      <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                      <p className="font-display font-bold text-lg text-slate-50">
                        Réponse enregistrée !
                      </p>
                      <p className="text-sm text-slate-300 mt-1">
                        Votre choix : <strong className="text-amber-300">{submittedAnswer}</strong>
                      </p>
                      <p className="text-xs text-slate-400 mt-3 tabular-nums">
                        {state.answeredCount}/{state.eligibleCount} joueurs ont répondu…
                      </p>
                    </div>
                  ) : q.type === 'mcq' && q.options ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {q.options.map((opt, idx) => (
                        <button
                          key={opt}
                          type="button"
                          disabled={!canAnswer}
                          onClick={() => onSubmitAnswer(opt)}
                          className="min-h-[56px] w-full text-left px-4 py-3 rounded-xl bg-[#081121] border border-white/15 hover:border-amber-400 hover:bg-amber-400/10 active:scale-[0.99] disabled:opacity-50 transition-all flex items-center gap-3 cursor-pointer"
                        >
                          <span className="w-8 h-8 rounded-lg bg-white/8 text-amber-300 font-mono font-bold text-sm flex items-center justify-center shrink-0">
                            {OPTION_LETTERS[idx] ?? idx + 1}
                          </span>
                          <span className="font-medium text-base text-slate-50 leading-snug">
                            {opt}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <form onSubmit={handleTextSubmit} className="space-y-3">
                      <label htmlFor="open-answer" className="block text-sm text-slate-300">
                        Tapez votre réponse :
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="open-answer"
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
                          disabled={!canAnswer || !textInput.trim()}
                          aria-label="Valider la réponse"
                          className="min-h-[52px] px-5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-[#081121] font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                        >
                          <Send className="w-4 h-4" />
                          <span>Valider</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Reveal Screen */}
        {state.phase === 'reveal' && rev && (
          <div className="rounded-2xl bg-[#0E1B33] border border-white/10 p-6 sm:p-8 text-center animate-pop-in space-y-4">
            {me?.eliminated && me.lastAnswerCorrect === undefined ? (
              <>
                <Clock className="w-12 h-12 text-slate-400 mx-auto" />
                <h1 className="font-display font-bold text-2xl text-slate-100">
                  Correction
                </h1>
              </>
            ) : me?.lastAnswerCorrect ? (
              <>
                <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto" />
                <h1 className="font-display font-bold text-3xl text-emerald-300">
                  Bonne réponse !
                </h1>
                <p className="font-mono font-bold text-xl text-amber-300 tabular-nums">
                  +{me.lastPointsAwarded ?? 0} points
                </p>
              </>
            ) : (
              <>
                <XCircle className="w-14 h-14 text-red-400 mx-auto" />
                <h1 className="font-display font-bold text-3xl text-red-300">
                  {me?.lastAnswer === 'Temps écoulé' ? 'Temps écoulé !' : 'Raté !'}
                </h1>
                {state.settings.mode === 'elimination' && me?.eliminated && (
                  <p className="text-sm font-medium text-red-200">
                    Vous quittez la course au niveau {rev.tier} %.
                  </p>
                )}
              </>
            )}

            <div className="rounded-xl bg-[#081121] border border-white/10 p-4 text-left space-y-1.5">
              <p className="text-xs text-slate-400">La bonne réponse était :</p>
              <p className="font-display font-bold text-lg text-emerald-300">
                {rev.correctAnswer}
              </p>
              <p className="text-sm text-slate-300 leading-relaxed pt-1">
                {rev.explanation}
              </p>
            </div>

            <div className="pt-2 flex items-center justify-center gap-6 text-sm text-slate-300 tabular-nums">
              <span>
                Classement :{' '}
                <strong className="text-amber-300">
                  {myRank === 1 ? '1er' : `${myRank}e`} / {state.players.length}
                </strong>
              </span>
              <span>
                Réussite : <strong className="text-slate-100">{rev.correctCount}/{rev.eligibleCount}</strong>
              </span>
            </div>

            <p className="text-xs text-slate-500 pt-2">
              En attente de la question suivante…
            </p>
          </div>
        )}
      </main>
    </div>
  );
};
