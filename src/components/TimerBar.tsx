import React from 'react';

interface TimerBarProps {
  remainingSec: number;
  totalSec: number;
  paused?: boolean;
  compact?: boolean;
}

export const TimerBar: React.FC<TimerBarProps> = ({
  remainingSec,
  totalSec,
  paused = false,
  compact = false,
}) => {
  const safeTotal = Math.max(1, totalSec);
  const clamped = Math.max(0, Math.min(safeTotal, remainingSec));
  const ratio = clamped / safeTotal;
  const displaySec = Math.ceil(clamped);
  const isUrgent = !paused && clamped <= 5 && clamped > 0;
  const isLow = !paused && clamped <= 10 && clamped > 5;

  const barColor = paused
    ? 'bg-slate-400'
    : isUrgent
    ? 'bg-red-500'
    : isLow
    ? 'bg-amber-400'
    : 'bg-amber-400';

  const textColor = paused
    ? 'text-slate-300'
    : isUrgent
    ? 'text-red-400'
    : 'text-amber-300';

  if (compact) {
    return (
      <div className="flex items-center gap-3 w-full">
        <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full transition-[transform] duration-100 ease-linear origin-left ${barColor}`}
            style={{ transform: `scaleX(${ratio})` }}
          />
        </div>
        <span
          className={`font-mono tabular-nums font-bold text-lg w-12 text-right ${textColor} ${isUrgent ? 'animate-urgent' : ''}`}
          aria-live="off"
        >
          {paused ? 'PAUSE' : `${displaySec}s`}
        </span>
      </div>
    );
  }

  return (
    <div className="w-full" aria-label={`Temps restant : ${displaySec} secondes`}>
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="text-xs font-medium text-slate-400">
          {paused ? 'Chrono en pause' : isUrgent ? 'Dernières secondes !' : 'Chrono'}
        </span>
        <span
          className={`font-mono tabular-nums font-bold text-2xl leading-none ${textColor} ${isUrgent ? 'animate-urgent' : ''}`}
          data-testid="timer-seconds"
        >
          {paused ? 'PAUSE' : `${displaySec} s`}
        </span>
      </div>
      <div className="h-2.5 w-full bg-slate-800/90 rounded-full overflow-hidden border border-white/5">
        <div
          className={`h-full transition-[transform] duration-100 ease-linear origin-left rounded-full ${barColor}`}
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>
    </div>
  );
};
