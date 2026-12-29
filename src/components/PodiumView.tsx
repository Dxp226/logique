import React from 'react';
import { Trophy, RotateCcw, Home } from 'lucide-react';
import type { PlayerSnapshot, GameMode } from '../game/types';
import { formatResponseTime } from '../game/scoring';

const PODIUM_BG = '/src/assets/images/podium_stage_1798508235045.jpg';

interface PodiumViewProps {
  players: PlayerSnapshot[];
  mode: GameMode;
  isHost: boolean;
  myPlayerId?: string;
  onReplay: () => void;
  onHome: () => void;
}

export const PodiumView: React.FC<PodiumViewProps> = ({
  players,
  mode,
  isHost,
  myPlayerId,
  onReplay,
  onHome,
}) => {
  const first = players[0];
  const second = players[1];
  const third = players[2];

  const myRank = myPlayerId ? players.findIndex((p) => p.id === myPlayerId) + 1 : 0;

  return (
    <div className="relative min-h-[100svh] bg-[#081121] text-slate-100 flex flex-col overflow-hidden">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img
          src={PODIUM_BG}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-70"
        />
        <div className="absolute inset-0 podium-scrim" />
      </div>

      <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col items-center">
        <Trophy className="w-12 h-12 text-amber-400 mb-3" aria-hidden="true" />
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-50 text-center">
          Podium final
        </h1>
        <p className="text-sm text-slate-300 mt-1.5 mb-8 text-center">
          {mode === 'elimination' ? 'Mode Éliminatoire 100% Logique' : 'Classement général aux points'}
          {myRank > 0 ? ` · Vous terminez ${myRank === 1 ? '1er' : `${myRank}e`} sur ${players.length}` : ''}
        </p>

        {/* Top 3 Podium */}
        {players.length > 0 && (
          <div className="w-full grid grid-cols-3 gap-2 sm:gap-4 items-end max-w-xl mb-10">
            {/* 2nd */}
            <div className="flex flex-col items-center text-center">
              {second && (
                <>
                  <div
                    className="w-11 h-11 sm:w-14 sm:h-14 rounded-full flex items-center justify-center font-display font-bold text-lg text-[#081121] mb-2"
                    style={{ backgroundColor: second.avatarColor }}
                  >
                    {second.name.slice(0, 1).toUpperCase()}
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-slate-100 truncate max-w-full px-1">
                    {second.name}
                  </p>
                  <p className="font-mono tabular-nums text-xs text-slate-300 mb-2">
                    {second.score} pts
                  </p>
                  <div className="w-full h-24 rounded-t-xl bg-slate-300/20 border border-slate-300/30 flex items-center justify-center font-display font-extrabold text-2xl text-slate-200">
                    2
                  </div>
                </>
              )}
            </div>

            {/* 1st */}
            <div className="flex flex-col items-center text-center">
              {first && (
                <>
                  <div
                    className="w-14 h-14 sm:w-18 sm:h-18 rounded-full flex items-center justify-center font-display font-bold text-2xl text-[#081121] mb-2 ring-4 ring-amber-400/60"
                    style={{ backgroundColor: first.avatarColor }}
                  >
                    {first.name.slice(0, 1).toUpperCase()}
                  </div>
                  <p className="text-sm sm:text-base font-bold text-amber-300 truncate max-w-full px-1">
                    {first.name}
                  </p>
                  <p className="font-mono tabular-nums text-xs sm:text-sm font-bold text-slate-100 mb-2">
                    {first.score} pts
                  </p>
                  <div className="w-full h-32 rounded-t-xl bg-amber-400/25 border border-amber-400/50 flex items-center justify-center font-display font-extrabold text-3xl text-amber-300">
                    1
                  </div>
                </>
              )}
            </div>

            {/* 3rd */}
            <div className="flex flex-col items-center text-center">
              {third && (
                <>
                  <div
                    className="w-11 h-11 sm:w-14 sm:h-14 rounded-full flex items-center justify-center font-display font-bold text-lg text-[#081121] mb-2"
                    style={{ backgroundColor: third.avatarColor }}
                  >
                    {third.name.slice(0, 1).toUpperCase()}
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-slate-100 truncate max-w-full px-1">
                    {third.name}
                  </p>
                  <p className="font-mono tabular-nums text-xs text-slate-300 mb-2">
                    {third.score} pts
                  </p>
                  <div className="w-full h-20 rounded-t-xl bg-amber-700/25 border border-amber-600/35 flex items-center justify-center font-display font-extrabold text-2xl text-amber-200/80">
                    3
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Full Leaderboard Table */}
        <div className="w-full max-w-2xl rounded-2xl bg-[#0D1B33]/92 border border-white/12 overflow-hidden mb-8">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate-400">
                <th className="py-3 pl-4 pr-2 w-12">Rang</th>
                <th className="py-3 px-2">Joueur</th>
                <th className="py-3 px-2 hidden sm:table-cell">Justes</th>
                <th className="py-3 px-2 hidden sm:table-cell">Temps moy.</th>
                <th className="py-3 pr-4 pl-2 text-right">Score</th>
              </tr>
            </thead>
            <tbody>
              {players.map((p, idx) => {
                const isMe = myPlayerId && p.id === myPlayerId;
                const avgMs =
                  p.answeredQuestions > 0 ? p.totalResponseTimeMs / p.answeredQuestions : 0;
                return (
                  <tr
                    key={p.id}
                    className={`border-b border-white/5 last:border-0 ${
                      isMe ? 'bg-amber-400/12' : ''
                    }`}
                  >
                    <td className="py-3 pl-4 pr-2 font-mono font-bold text-slate-300 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-2 font-semibold text-sm text-slate-100">
                      {p.name}
                      {isMe ? ' (vous)' : ''}
                    </td>
                    <td className="py-3 px-2 hidden sm:table-cell text-sm text-slate-300 tabular-nums">
                      {p.correctCount}/{p.answeredQuestions}
                    </td>
                    <td className="py-3 px-2 hidden sm:table-cell text-sm font-mono text-slate-400 tabular-nums">
                      {formatResponseTime(avgMs)}
                    </td>
                    <td className="py-3 pr-4 pl-2 text-right font-mono font-bold text-amber-300 tabular-nums">
                      {p.score}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {isHost && (
            <button
              type="button"
              onClick={onReplay}
              className="min-h-[48px] px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#081121] font-display font-bold text-base inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Rejouer une partie
            </button>
          )}
          <button
            type="button"
            onClick={onHome}
            className="min-h-[48px] px-6 rounded-xl bg-white/10 hover:bg-white/15 text-slate-100 font-semibold text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Home className="w-4 h-4" />
            Retour à l’accueil
          </button>
        </div>
      </main>
    </div>
  );
};
