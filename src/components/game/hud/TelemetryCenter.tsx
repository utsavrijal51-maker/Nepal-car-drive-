import { Flame, Sparkles, Flag, Zap, ShieldAlert, Timer, Trophy } from 'lucide-react';
import {
  PersonalBests,
  RecentRecordEvent,
  formatLapTimePrecise,
  getCategoryTheme,
} from '../leaderboardService';

interface TelemetryCenterProps {
  score: number;
  multiplier: number;
  nitroPercent: number;
  isBoosting: boolean;
  cubesFound: number;
  totalCubes: number;
  raceActive: boolean;
  raceLapTime: number;
  raceCheckpoint: number;
  totalCheckpoints: number;
  health: number;
  personalBests?: PersonalBests;
  recentRecord?: RecentRecordEvent | null;
  hasUnreadRecord?: boolean;
  onOpenLeaderboard?: () => void;
}

export function TelemetryCenter({
  score,
  multiplier,
  nitroPercent,
  isBoosting,
  cubesFound,
  totalCubes,
  raceActive,
  raceLapTime,
  raceCheckpoint,
  totalCheckpoints,
  health,
  personalBests,
  recentRecord,
  hasUnreadRecord,
  onOpenLeaderboard,
}: TelemetryCenterProps) {
  // Format Lap Time (MM:SS.m)
  const formatLapTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(1);
    return `${mins.toString().padStart(2, '0')}:${parseFloat(secs) < 10 ? '0' : ''}${secs}`;
  };

  // Convert nitro percent to 10 LED segments
  const nitroSegments = 10;
  const activeSegments = Math.round((nitroPercent / 100) * nitroSegments);

  const highlightTheme = recentRecord
    ? getCategoryTheme(recentRecord.category)
    : getCategoryTheme('drift_combo');

  return (
    <div className="flex flex-col gap-2.5 bg-black/85 backdrop-blur-xl border border-white/15 rounded-3xl p-3.5 sm:p-4 shadow-2xl select-none min-w-[230px] max-w-[280px]">
      {/* Top Header: Score & Multiplier */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
        <div className="flex flex-col">
          <span className="text-[9px] font-mono uppercase text-slate-400 font-bold tracking-wider">
            STREET SCORE
          </span>
          <span className="text-lg font-black font-mono tabular-nums text-white leading-none tracking-tight drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">
            {score.toLocaleString()}
          </span>
        </div>

        {/* Combo Multiplier Badge */}
        <div className="flex items-center gap-1 bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/40 px-2 py-0.5 rounded-lg text-amber-300 font-mono tabular-nums font-black text-xs shadow-[0_0_10px_rgba(245,158,11,0.2)]">
          <Zap className="w-3 h-3 text-amber-400" />
          <span>x{multiplier.toFixed(1)}</span>
        </div>
      </div>

      {/* Persistent Personal Best Records Ticker with Category-Matched Glow when New Record Set */}
      {personalBests && (
        <button
          type="button"
          onClick={onOpenLeaderboard}
          className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border transition-all text-left cursor-pointer group ${
            hasUnreadRecord
              ? `${highlightTheme.cardGlowClass} animate-lb-glow-pulse`
              : 'bg-white/[0.04] hover:bg-amber-500/15 border-white/10 hover:border-amber-400/40'
          }`}
          title="Open Persistent High-Score & Lap Leaderboard [L]"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <Trophy
              className={`w-3.5 h-3.5 shrink-0 ${
                hasUnreadRecord ? highlightTheme.accentText : 'text-amber-400'
              }`}
            />
            <div className="text-[10px] font-mono tabular-nums text-slate-300 truncate">
              <span>PB Drift: </span>
              <strong className="text-amber-300">
                {personalBests.bestDriftCombo > 0
                  ? `${personalBests.bestDriftCombo.toLocaleString()}`
                  : '--'}
              </strong>
              <span aria-hidden="true"> · </span>
              <span>Lap: </span>
              <strong className="text-emerald-300">
                {personalBests.fastestLapSec !== null
                  ? formatLapTimePrecise(personalBests.fastestLapSec)
                  : '--:--'}
              </strong>
            </div>
          </div>
          <span
            className={`text-[9px] font-mono shrink-0 ${
              hasUnreadRecord
                ? `${highlightTheme.accentText} font-bold`
                : 'text-amber-300/80 group-hover:text-amber-200'
            }`}
          >
            {hasUnreadRecord ? 'NEW [L]' : '[L]'}
          </span>
        </button>
      )}

      {/* Nitrous Oxide Reservoir System */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-mono tabular-nums">
          <span className="flex items-center gap-1 text-cyan-400 font-bold">
            <Flame
              className={`w-3.5 h-3.5 ${
                isBoosting ? 'text-amber-400 animate-bounce' : 'text-cyan-400'
              }`}
            />
            <span>N₂O BOOST</span>
          </span>
          <span
            className={`font-mono font-bold ${
              isBoosting ? 'text-amber-300 animate-pulse' : 'text-slate-300'
            }`}
          >
            {nitroPercent}%
          </span>
        </div>

        {/* Segmented LED Bar */}
        <div className="flex items-center gap-1 bg-black/60 p-1 rounded-xl border border-white/10">
          {Array.from({ length: nitroSegments }).map((_, idx) => {
            const isLit = idx < activeSegments;
            let barColor = 'bg-cyan-500 shadow-[0_0_6px_#06b6d4]';
            if (idx >= 7) barColor = 'bg-blue-400 shadow-[0_0_8px_#60a5fa]';
            if (isBoosting) barColor = 'bg-amber-400 shadow-[0_0_10px_#f59e0b]';

            return (
              <div
                key={idx}
                className={`h-2 flex-1 rounded-sm transition-all duration-100 ${
                  isLit ? barColor : 'bg-white/10'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Holo-Data Cubes Discovery Tracker */}
      <div className="space-y-1 pt-1 border-t border-white/10">
        <div className="flex items-center justify-between text-[10px] font-mono tabular-nums">
          <span className="flex items-center gap-1 text-fuchsia-400 font-bold">
            <Sparkles className="w-3 h-3" />
            <span>HOLO CUBES</span>
          </span>
          <span className="text-white font-bold">
            {cubesFound} / {totalCubes}
          </span>
        </div>

        {/* Mini Cube Progress Bar */}
        <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden border border-white/10">
          <div
            className="h-full bg-gradient-to-r from-purple-500 to-fuchsia-400 rounded-full transition-all duration-300 shadow-[0_0_8px_#d946ef]"
            style={{ width: `${(cubesFound / totalCubes) * 100}%` }}
          />
        </div>
      </div>

      {/* Circuit Time Attack Mode (When Active) */}
      {raceActive ? (
        <div className="bg-emerald-950/40 border border-emerald-400/50 rounded-xl p-2 space-y-1 animate-pulse">
          <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-emerald-300 font-bold">
            <span className="flex items-center gap-1">
              <Flag className="w-3 h-3 text-emerald-400" />
              <span>CIRCUIT GATE</span>
            </span>
            <span>
              {raceCheckpoint} / {totalCheckpoints}
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-white">
            <span className="text-slate-400 flex items-center gap-1">
              <Timer className="w-3 h-3 text-emerald-400" /> TIME
            </span>
            <span className="font-bold text-emerald-300">{formatLapTime(raceLapTime)}</span>
          </div>
        </div>
      ) : (
        /* Chassis Integrity Status */
        <div className="flex items-center justify-between text-[9px] font-mono tabular-nums text-slate-400 pt-0.5">
          <span className="flex items-center gap-1">
            <ShieldAlert className="w-3 h-3 text-emerald-400" />
            <span>HULL INTEGRITY</span>
          </span>
          <span className="text-emerald-400 font-bold">{Math.round(health)}%</span>
        </div>
      )}
    </div>
  );
}
