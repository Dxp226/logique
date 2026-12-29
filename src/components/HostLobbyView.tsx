import React, { useState } from 'react';
import {
  Copy,
  Check,
  Play,
  Plus,
  Trash2,
  UserX,
  LogOut,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GameMode, PackId, Question, RoomSettings, RoomStateSnapshot } from '../game/types';
import { PACK_INFOS } from '../game/questions';
import { QrCodeBox } from './QrCodeBox';
import { BrandMark } from './BrandMark';
import { CustomQuestionModal } from './CustomQuestionModal';

interface HostLobbyViewProps {
  state: RoomStateSnapshot;
  muted: boolean;
  onToggleMute: () => void;
  onUpdateSettings: (settings: Partial<RoomSettings>) => void;
  onAddQuestion: (q: Omit<Question, 'id' | 'isCustom'>) => void;
  onRemoveQuestion: (questionId: string) => void;
  onKickPlayer: (playerId: string) => void;
  onStartGame: () => void;
  onLeave: () => void;
}

export const HostLobbyView: React.FC<HostLobbyViewProps> = ({
  state,
  muted,
  onToggleMute,
  onUpdateSettings,
  onAddQuestion,
  onRemoveQuestion,
  onKickPlayer,
  onStartGame,
  onLeave,
}) => {
  const [copied, setCopied] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const joinUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?room=${state.code}`
      : `/?room=${state.code}`;

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(joinUrl).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const { settings } = state;

  return (
    <div className="min-h-[100svh] bg-[#081121] text-slate-100 flex flex-col">
      {/* Compact Header */}
      <header className="border-b border-white/10 bg-[#0A1529]/95 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <BrandMark compact />
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Activer le son' : 'Couper le son'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-300 hover:bg-white/10 transition-colors"
          >
            {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={onLeave}
            aria-label="Quitter le salon"
            className="min-h-[44px] px-3 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/10 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Quitter</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Room Code + QR + Players */}
          <section className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl bg-[#0E1B33] border border-white/10 p-5 sm:p-7 flex flex-col sm:flex-row items-center gap-6">
              <div className="shrink-0">
                <QrCodeBox url={joinUrl} size={156} />
              </div>
              <div className="flex-1 text-center sm:text-left min-w-0">
                <p className="text-xs font-medium text-slate-400 mb-1">
                  Scannez ou entrez ce code sur votre téléphone
                </p>
                <div
                  data-testid="host-room-code"
                  className="font-mono font-bold text-5xl sm:text-6xl tracking-[0.18em] text-amber-400 leading-none my-2 select-all"
                >
                  {state.code}
                </div>
                <p className="text-xs text-slate-400 truncate max-w-xs mx-auto sm:mx-0 mb-4">
                  {joinUrl}
                </p>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/15 text-slate-100 text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Lien copié !' : 'Copier le lien d’invitation'}
                </button>
              </div>
            </div>

            {/* Live Connected Players */}
            <div className="rounded-2xl bg-[#0E1B33] border border-white/10 p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold text-lg text-slate-50 flex items-center gap-2">
                  <Users className="w-5 h-5 text-amber-400" />
                  Participants connectés
                </h2>
                <span className="font-mono tabular-nums text-sm font-semibold text-amber-300" data-testid="lobby-player-count">
                  {state.players.length} joueur{state.players.length > 1 ? 's' : ''}
                </span>
              </div>

              {state.players.length === 0 ? (
                <div className="py-10 text-center border border-dashed border-white/15 rounded-xl">
                  <p className="text-slate-300 font-medium text-sm">
                    En attente des participants…
                  </p>
                  <p className="text-slate-500 text-xs mt-1">
                    Les joueurs apparaîtront ici dès qu’ils entrent le code {state.code}.
                  </p>
                </div>
              ) : (
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" data-testid="lobby-player-list">
                  {state.players.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-[#081121] border border-white/8 px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-8 h-8 rounded-full flex items-center justify-center font-display font-bold text-sm text-[#081121] shrink-0"
                          style={{ backgroundColor: p.avatarColor }}
                          aria-hidden="true"
                        >
                          {p.name.slice(0, 1).toUpperCase()}
                        </span>
                        <span className="text-sm font-medium text-slate-100 truncate">
                          {p.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onKickPlayer(p.id)}
                        aria-label={`Retirer ${p.name}`}
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0"
                      >
                        <UserX className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* Right: Game Settings + Start CTA */}
          <aside className="lg:col-span-5 rounded-2xl bg-[#0E1B33] border border-white/10 p-5 sm:p-6 space-y-5">
            <h2 className="font-display font-bold text-lg text-slate-50">
              Paramètres de la partie
            </h2>

            {/* Mode Selector */}
            <div>
              <span className="block text-xs font-medium text-slate-400 mb-2">
                Règle du jeu
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#081121] border border-white/10">
                {(
                  [
                    { id: 'points', label: 'Mode Points' },
                    { id: 'elimination', label: 'Éliminatoire' },
                  ] as { id: GameMode; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateSettings({ mode: opt.id })}
                    className={`min-h-[42px] rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      settings.mode === opt.id
                        ? 'bg-amber-400 text-[#081121]'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-400 mt-1.5">
                {settings.mode === 'points'
                  ? 'Idéal en groupe : tout le monde joue jusqu’à la dernière question.'
                  : 'Comme à la TV : une erreur et le joueur passe en spectateur.'}
              </p>
            </div>

            {/* Pack Selector */}
            <div>
              <label htmlFor="pack-select" className="block text-xs font-medium text-slate-400 mb-2">
                Série de questions
              </label>
              <select
                id="pack-select"
                value={settings.packId}
                onChange={(e) => onUpdateSettings({ packId: e.target.value as PackId })}
                className="w-full min-h-[46px] rounded-xl bg-[#081121] border border-white/15 pl-3.5 pr-8 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
              >
                {PACK_INFOS.map((pack) => (
                  <option key={pack.id} value={pack.id}>
                    {pack.label} ({pack.count} questions)
                  </option>
                ))}
              </select>
            </div>

            {/* Timer & Count */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="block text-xs font-medium text-slate-400 mb-2">
                  Chrono / question
                </span>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#081121] border border-white/10">
                  {[20, 30, 45].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => onUpdateSettings({ defaultDurationSec: sec })}
                      className={`min-h-[38px] rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                        settings.defaultDurationSec === sec
                          ? 'bg-slate-100 text-[#081121]'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="qcount-select" className="block text-xs font-medium text-slate-400 mb-2">
                  Nombre
                </label>
                <select
                  id="qcount-select"
                  value={settings.questionCount}
                  onChange={(e) => onUpdateSettings({ questionCount: Number(e.target.value) })}
                  className="w-full min-h-[46px] rounded-xl bg-[#081121] border border-white/15 pl-3 pr-8 text-sm font-mono text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
                >
                  {[5, 8, 10, 13, 18, 25].map((n) => (
                    <option key={n} value={n}>
                      {n} questions
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Custom Questions List */}
            <div className="border-t border-white/10 pt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-400">
                  Questions personnalisées ({state.customQuestionsCount})
                </span>
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="text-xs font-semibold text-amber-300 hover:text-amber-200 inline-flex items-center gap-1 py-1 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Ajouter
                </button>
              </div>
              {state.customQuestions && state.customQuestions.length > 0 && (
                <ul className="space-y-1.5 max-h-36 overflow-y-auto">
                  {state.customQuestions.map((q) => (
                    <li
                      key={q.id}
                      className="flex items-center justify-between gap-2 text-xs bg-[#081121] border border-white/8 rounded-lg px-3 py-2"
                    >
                      <span className="truncate text-slate-200">
                        {q.tier}% · {q.prompt}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveQuestion(q.id)}
                        aria-label={`Supprimer la question ${q.prompt}`}
                        className="text-slate-500 hover:text-red-400 p-1 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Start CTA */}
            <button
              type="button"
              onClick={onStartGame}
              className="w-full min-h-[54px] px-6 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-[#081121] font-display font-bold text-lg inline-flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-lg shadow-amber-500/15"
            >
              <Play className="w-5 h-5 fill-current" />
              Lancer la partie
            </button>
            <p className="text-xs text-center text-slate-400">
              {state.players.length === 0
                ? 'Vous pouvez aussi lancer dès maintenant pour tester.'
                : `${state.totalQuestions} questions prêtes pour ${state.players.length} participant${state.players.length > 1 ? 's' : ''}.`}
            </p>
          </aside>
        </div>
      </main>

      <CustomQuestionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onAdd={onAddQuestion}
      />
    </div>
  );
};
