import React, { useState } from 'react';
import { Play, Tv, Users, Volume2, VolumeX, ArrowRight } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { normalizeRoomCode } from '../game/scoring';

const STUDIO_BG = '/src/assets/images/studio_backdrop_1798508234674.jpg';

interface HomeViewProps {
  initialRoomCode?: string;
  joinError?: string;
  connecting?: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onJoinRoom: (code: string, name: string) => void;
  onCreateRoom: () => void;
  onStartSolo: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  initialRoomCode = '',
  joinError,
  connecting = false,
  muted,
  onToggleMute,
  onJoinRoom,
  onCreateRoom,
  onStartSolo,
}) => {
  const [code, setCode] = useState(initialRoomCode);
  const [name, setName] = useState('');
  const [localError, setLocalError] = useState('');

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = normalizeRoomCode(code);
    const cleanName = name.trim();
    if (cleanCode.length < 4) {
      setLocalError('Entrez le code de salon à 4 lettres.');
      return;
    }
    if (cleanName.length < 2) {
      setLocalError('Choisissez un pseudo (au moins 2 caractères).');
      return;
    }
    setLocalError('');
    onJoinRoom(cleanCode, cleanName);
  };

  const errorMessage = localError || joinError;

  return (
    <div className="relative min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#081121]">
      {/* Studio Backdrop Image + Fallback Gradient */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img
          src={STUDIO_BG}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 studio-scrim" />
      </div>

      {/* Minimal Top Action (Mute toggle only — clean game shell) */}
      <div className="relative z-10 flex items-center justify-end px-4 sm:px-8 pt-4 sm:pt-6">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Activer le son' : 'Couper le son'}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-[#0D1A30]/75 border border-white/10 text-slate-200 hover:text-amber-300 hover:border-amber-400/40 transition-colors"
        >
          {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </div>

      {/* Main Focal Stage */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 pb-8 pt-1">
        <div className="w-full max-w-4xl mx-auto flex flex-col items-center">
          <BrandMark className="mb-2 sm:mb-3" />
          <p className="text-center text-slate-200/90 text-sm sm:text-lg max-w-xl mb-5 sm:mb-10 leading-relaxed">
            Répondez tous en même temps sous le chrono, de 95&nbsp;% jusqu’au 1&nbsp;%.
          </p>

          {/* 2-Column Balanced Action Stage on Desktop, Stacked on Mobile */}
          <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
            {/* Primary Card: Participant Join */}
            <section
              aria-labelledby="join-heading"
              className="md:col-span-7 rounded-2xl bg-[#0D1B33]/90 border border-white/12 p-5 sm:p-7 shadow-2xl flex flex-col justify-between"
            >
              <div>
                <h2
                  id="join-heading"
                  className="font-display font-bold text-xl sm:text-2xl text-slate-50 mb-1 flex items-center gap-2.5"
                >
                  <Users className="w-5 h-5 text-amber-400 shrink-0" />
                  Rejoindre une partie
                </h2>
                <p className="text-sm text-slate-300 mb-5">
                  Entrez le code affiché par l’animateur pour jouer instantanément.
                </p>

                <form onSubmit={handleJoinSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                    <div className="sm:col-span-2">
                      <label htmlFor="join-code" className="block text-xs font-medium text-slate-300 mb-1.5">
                        Code du salon
                      </label>
                      <input
                        id="join-code"
                        type="text"
                        inputMode="text"
                        autoCapitalize="characters"
                        autoComplete="off"
                        maxLength={4}
                        value={code}
                        onChange={(e) => setCode(normalizeRoomCode(e.target.value))}
                        placeholder="ABCD"
                        className="w-full min-h-[48px] rounded-xl bg-[#071020] border border-white/15 px-3.5 text-center font-mono text-xl font-bold tracking-[0.22em] text-amber-300 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-400"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label htmlFor="join-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                        Votre pseudo
                      </label>
                      <input
                        id="join-name"
                        type="text"
                        autoComplete="nickname"
                        maxLength={22}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ex. : Camille"
                        className="w-full min-h-[48px] rounded-xl bg-[#071020] border border-white/15 px-4 text-base text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
                      />
                    </div>
                  </div>

                  {errorMessage && (
                    <p role="alert" className="text-sm text-red-400 font-medium">
                      {errorMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={connecting}
                    className="w-full min-h-[50px] px-6 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.99] disabled:opacity-60 text-[#081121] font-display font-bold text-base inline-flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <span>{connecting ? 'Connexion…' : 'Entrer dans le jeu'}</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </form>
              </div>
            </section>

            {/* Secondary Column: Host Live Scores + Solo */}
            <div className="md:col-span-5 flex flex-col gap-4">
              <section
                aria-labelledby="host-heading"
                className="flex-1 rounded-2xl bg-[#0D1B33]/85 border border-white/12 p-5 sm:p-6 shadow-xl flex flex-col justify-between"
              >
                <div>
                  <h2
                    id="host-heading"
                    className="font-display font-bold text-lg text-slate-50 mb-1 flex items-center gap-2"
                  >
                    <Tv className="w-5 h-5 text-amber-400 shrink-0" />
                    Animer la partie
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Créez un salon, partagez le QR code et suivez les scores en direct sur votre téléphone.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onCreateRoom}
                  disabled={connecting}
                  className="mt-4 w-full min-h-[48px] px-5 rounded-xl bg-slate-100 hover:bg-white text-[#081121] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Créer une partie en direct
                </button>
              </section>

              <section
                aria-labelledby="solo-heading"
                className="rounded-2xl bg-[#0D1B33]/75 border border-white/10 p-5 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <h2 id="solo-heading" className="font-display font-semibold text-base text-slate-100">
                    S’entraîner en solo
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    13 questions de 95 % à 1 %
                  </p>
                </div>
                <button
                  type="button"
                  data-start="true"
                  onClick={onStartSolo}
                  className="min-h-[44px] px-4 rounded-xl border border-amber-400/50 text-amber-300 hover:bg-amber-400/15 font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Jouer
                </button>
              </section>
            </div>
          </div>

          <p className="mt-6 text-xs text-slate-400 text-center">
            Énigmes visuelles · Chrono synchronisé · Mode points ou éliminatoire
          </p>
        </div>
      </main>
    </div>
  );
};
