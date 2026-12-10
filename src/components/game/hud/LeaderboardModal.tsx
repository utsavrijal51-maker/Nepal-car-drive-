import React, { useState, useEffect } from 'react';
import {
  Trophy,
  X,
  Timer,
  Flame,
  Gauge,
  Compass,
  RotateCcw,
  Check,
  User,
  Flag,
  Sparkles,
  LineChart,
} from 'lucide-react';
import {
  LeaderboardState,
  LeaderboardCategory,
  RecentRecordEvent,
  METROPOLIS_DISTRICTS,
  sortCategoryEntries,
  formatMetricValue,
  formatLapTimePrecise,
  getCategoryTheme,
} from '../leaderboardService';
import { LapTimeTrendChart } from './LapTimeTrendChart';

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  leaderboard: LeaderboardState;
  recentRecord?: RecentRecordEvent | null;
  currentScore: number;
  currentDriftPoints: number;
  currentDistrict: string;
  onUpdateCallsign: (newName: string) => void;
  onResetLeaderboard: () => void;
  onStartCircuit: () => void;
}

type PrimaryTab = 'drift_score' | 'lap_times' | 'stunts' | 'districts';

export function LeaderboardModal({
  isOpen,
  onClose,
  leaderboard,
  recentRecord,
  currentScore,
  currentDriftPoints,
  currentDistrict,
  onUpdateCallsign,
  onResetLeaderboard,
  onStartCircuit,
}: LeaderboardModalProps) {
  const [activeTab, setActiveTab] = useState<PrimaryTab>('drift_score');
  const [scoreSubCategory, setScoreSubCategory] = useState<'drift_combo' | 'total_score'>('drift_combo');
  const [stuntSubCategory, setStuntSubCategory] = useState<'speed_trap' | 'airtime'>('speed_trap');
  const [lapViewMode, setLapViewMode] = useState<'standings' | 'trend_7d'>('standings');
  const [playerOnlyFilter, setPlayerOnlyFilter] = useState(false);
  const [callsignInput, setCallsignInput] = useState(leaderboard.driverCallsign);
  const [callsignSaved, setCallsignSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setCallsignInput(leaderboard.driverCallsign);
  }, [leaderboard.driverCallsign]);

  // Automatically route to the category tab of the most recently set record when opened
  useEffect(() => {
    if (isOpen && recentRecord) {
      if (recentRecord.category === 'drift_combo' || recentRecord.category === 'total_score') {
        setActiveTab('drift_score');
        setScoreSubCategory(recentRecord.category);
      } else if (recentRecord.category === 'lap_time') {
        setActiveTab('lap_times');
      } else if (recentRecord.category === 'speed_trap' || recentRecord.category === 'airtime') {
        setActiveTab('stunts');
        setStuntSubCategory(recentRecord.category);
      }
    }
  }, [isOpen, recentRecord]);

  if (!isOpen) return null;

  const activeCategory: LeaderboardCategory =
    activeTab === 'drift_score'
      ? scoreSubCategory
      : activeTab === 'lap_times'
      ? 'lap_time'
      : stuntSubCategory;

  const activeTheme = getCategoryTheme(activeTab === 'districts' ? 'district' : activeCategory);

  const sortedEntries = sortCategoryEntries(leaderboard.entries, activeCategory).filter((entry) =>
    playerOnlyFilter ? entry.isPlayer : true
  );

  const handleSaveCallsign = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCallsign(callsignInput);
    setCallsignSaved(true);
    setTimeout(() => setCallsignSaved(false), 1800);
  };

  const pb = leaderboard.personalBests;
  const sessionUpdated = leaderboard.sessionUpdatedCategories || {};

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Apex Horizon 4K High-Score & Telemetry Leaderboard"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md pointer-events-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-[#090c12]/95 border border-white/15 shadow-2xl overflow-hidden text-[#eceef2] animate-lb-modal-reveal">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0 shadow-[0_0_16px_-3px_rgba(245,158,11,0.35)]">
              <Trophy className="w-4 h-4 text-amber-400" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold font-display tracking-tight text-white truncate">
                Nepal Valley Telemetry &amp; High-Score Standings
              </h2>
              <p className="text-xs text-slate-400 truncate">
                Persistent Himalayan Open-World Records · Active Zone: {currentDistrict}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onStartCircuit();
                onClose();
              }}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-emerald-300 text-xs font-mono font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5 text-emerald-400" />
              <span>Start Lap Time Attack</span>
            </button>
            <button
              id="close-leaderboard-modal-btn"
              type="button"
              onClick={onClose}
              aria-label="Close Leaderboard"
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Driver Callsign & Personal Best Telemetry Strip */}
        <div className="px-5 py-3.5 border-b border-white/10 bg-[#06080d] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Driver Callsign Form */}
            <form onSubmit={handleSaveCallsign} className="flex items-center gap-2">
              <label
                htmlFor="driver-callsign-input"
                className="text-xs text-slate-400 flex items-center gap-1.5 whitespace-nowrap"
              >
                <User className="w-3.5 h-3.5 text-cyan-400" />
                <span>Driver Callsign:</span>
              </label>
              <input
                id="driver-callsign-input"
                type="text"
                maxLength={18}
                value={callsignInput}
                onChange={(e) => setCallsignInput(e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
                placeholder="PLAYER_01"
                className="w-36 sm:w-44 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/15 focus:border-cyan-400 text-xs font-mono text-white outline-none transition-colors"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/35 text-cyan-200 text-xs font-medium transition-colors whitespace-nowrap flex items-center gap-1 cursor-pointer"
              >
                {callsignSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Saved</span>
                  </>
                ) : (
                  <span>Update Tag</span>
                )}
              </button>
            </form>

            {/* Live Session Readout */}
            <div className="flex items-center gap-3 text-xs text-slate-400 font-mono tabular-nums">
              <span>
                Session Score:{' '}
                <strong className="text-white">{Math.round(currentScore).toLocaleString()} PTS</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Active Drift:{' '}
                <strong className="text-amber-300">
                  {Math.round(currentDriftPoints).toLocaleString()} PTS
                </strong>
              </span>
            </div>
          </div>

          {/* 5-Column Personal Best Summary with Category-Matched Neon Glow */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
            <div
              className={`p-2.5 rounded-xl border transition-all ${
                sessionUpdated.drift_combo
                  ? getCategoryTheme('drift_combo').cardGlowClass
                  : 'bg-white/[0.03] border-white/10'
              }`}
            >
              <div className="text-[11px] text-slate-400 flex items-center justify-between">
                <span>Best Drift Combo</span>
                {sessionUpdated.drift_combo && (
                  <span className="text-[10px] font-mono text-amber-300">NEW</span>
                )}
              </div>
              <div className="text-sm sm:text-base font-bold font-mono tabular-nums text-amber-300 mt-0.5">
                {pb.bestDriftCombo > 0 ? `${pb.bestDriftCombo.toLocaleString()} PTS` : 'No Record'}
              </div>
            </div>

            <div
              className={`p-2.5 rounded-xl border transition-all ${
                sessionUpdated.total_score
                  ? getCategoryTheme('total_score').cardGlowClass
                  : 'bg-white/[0.03] border-white/10'
              }`}
            >
              <div className="text-[11px] text-slate-400 flex items-center justify-between">
                <span>Career High Score</span>
                {sessionUpdated.total_score && (
                  <span className="text-[10px] font-mono text-amber-300">NEW</span>
                )}
              </div>
              <div className="text-sm sm:text-base font-bold font-mono tabular-nums text-white mt-0.5">
                {Math.max(pb.totalScore, currentScore).toLocaleString()} PTS
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveTab('lap_times');
                setLapViewMode((prev) => (activeTab === 'lap_times' && prev === 'trend_7d' ? 'standings' : 'trend_7d'));
              }}
              className={`p-2.5 rounded-xl border transition-all text-left cursor-pointer group ${
                sessionUpdated.lap_time
                  ? getCategoryTheme('lap_time').cardGlowClass
                  : activeTab === 'lap_times' && lapViewMode === 'trend_7d'
                  ? 'bg-emerald-500/15 border-emerald-400/50'
                  : 'bg-white/[0.03] hover:bg-emerald-500/10 border-white/10 hover:border-emerald-400/35'
              }`}
              title="Click to toggle 7-Day Best Lap Time Trend Chart"
            >
              <div className="text-[11px] text-slate-400 flex items-center justify-between gap-1">
                <span className="truncate">Fastest Circuit Lap</span>
                {sessionUpdated.lap_time ? (
                  <span className="text-[10px] font-mono text-emerald-300">NEW</span>
                ) : (
                  <span className="text-[10px] font-mono text-emerald-400/80 group-hover:text-emerald-300 flex items-center gap-0.5 shrink-0">
                    <LineChart className="w-3 h-3" />
                    <span>7D</span>
                  </span>
                )}
              </div>
              <div className="text-sm sm:text-base font-bold font-mono tabular-nums text-emerald-300 mt-0.5">
                {pb.fastestLapSec !== null ? formatLapTimePrecise(pb.fastestLapSec) : '--:--.--'}
              </div>
            </button>

            <div
              className={`p-2.5 rounded-xl border transition-all ${
                sessionUpdated.speed_trap
                  ? getCategoryTheme('speed_trap').cardGlowClass
                  : 'bg-white/[0.03] border-white/10'
              }`}
            >
              <div className="text-[11px] text-slate-400 flex items-center justify-between">
                <span>Peak Speed Trap</span>
                {sessionUpdated.speed_trap && (
                  <span className="text-[10px] font-mono text-cyan-300">NEW</span>
                )}
              </div>
              <div className="text-sm sm:text-base font-bold font-mono tabular-nums text-cyan-300 mt-0.5">
                {pb.topSpeedKmh > 0 ? `${pb.topSpeedKmh} KM/H` : 'No Record'}
              </div>
            </div>

            <div
              className={`p-2.5 rounded-xl border transition-all col-span-2 sm:col-span-1 ${
                sessionUpdated.airtime
                  ? getCategoryTheme('airtime').cardGlowClass
                  : 'bg-white/[0.03] border-white/10'
              }`}
            >
              <div className="text-[11px] text-slate-400 flex items-center justify-between">
                <span>Longest Jump Airtime</span>
                {sessionUpdated.airtime && (
                  <span className="text-[10px] font-mono text-purple-300">NEW</span>
                )}
              </div>
              <div className="text-sm sm:text-base font-bold font-mono tabular-nums text-purple-300 mt-0.5">
                {pb.longestAirtimeSec > 0 ? `${pb.longestAirtimeSec.toFixed(2)}s` : 'No Record'}
              </div>
            </div>
          </div>
        </div>

        {/* Primary Navigation Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b border-white/10 bg-white/[0.01]">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-black/60 border border-white/10 overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => setActiveTab('drift_score')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'drift_score'
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40 shadow-[0_0_14px_-3px_rgba(245,158,11,0.3)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>Drift &amp; Career Score</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('lap_times')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'lap_times'
                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 shadow-[0_0_14px_-3px_rgba(16,185,129,0.3)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Timer className="w-3.5 h-3.5 text-emerald-400" />
              <span>Circuit Lap Times</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('stunts')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'stunts'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 shadow-[0_0_14px_-3px_rgba(6,182,212,0.3)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Gauge className="w-3.5 h-3.5 text-cyan-400" />
              <span>Speed Traps &amp; Airtime</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('districts')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'districts'
                  ? 'bg-purple-500/20 text-purple-200 border border-purple-400/40 shadow-[0_0_14px_-3px_rgba(168,85,247,0.3)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-purple-400" />
              <span>District Records (5)</span>
            </button>
          </div>

          {/* Sub-Controls, 7-Day Lap Trend Toggle & Player Filter */}
          <div className="flex flex-wrap items-center gap-2">
            {activeTab === 'drift_score' && (
              <div className="flex items-center gap-1 p-1 rounded-lg bg-white/5 border border-white/10">
                <button
                  type="button"
                  onClick={() => setScoreSubCategory('drift_combo')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    scoreSubCategory === 'drift_combo'
                      ? 'bg-amber-500/25 text-amber-200'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Best Drift Combo
                </button>
                <button
                  type="button"
                  onClick={() => setScoreSubCategory('total_score')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    scoreSubCategory === 'total_score'
                      ? 'bg-amber-500/25 text-amber-200'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Total Career Score
                </button>
              </div>
            )}

            {activeTab === 'lap_times' && (
              <div className="flex items-center gap-1 p-1 rounded-lg bg-white/5 border border-white/10">
                <button
                  type="button"
                  onClick={() => setLapViewMode('standings')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    lapViewMode === 'standings'
                      ? 'bg-emerald-500/25 text-emerald-200'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Standings Table
                </button>
                <button
                  id="toggle-7day-lap-trend-btn"
                  type="button"
                  onClick={() => setLapViewMode('trend_7d')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                    lapViewMode === 'trend_7d'
                      ? 'bg-emerald-500/25 text-emerald-200 shadow-[0_0_12px_-3px_rgba(16,185,129,0.4)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <LineChart className="w-3.5 h-3.5 text-emerald-400" />
                  <span>7-Day Lap Trend</span>
                </button>
              </div>
            )}

            {activeTab === 'stunts' && (
              <div className="flex items-center gap-1 p-1 rounded-lg bg-white/5 border border-white/10">
                <button
                  type="button"
                  onClick={() => setStuntSubCategory('speed_trap')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    stuntSubCategory === 'speed_trap'
                      ? 'bg-cyan-500/25 text-cyan-200'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Speed Traps (KM/H)
                </button>
                <button
                  type="button"
                  onClick={() => setStuntSubCategory('airtime')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    stuntSubCategory === 'airtime'
                      ? 'bg-purple-500/25 text-purple-200'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Longest Airtime (s)
                </button>
              </div>
            )}

            {activeTab !== 'lap_times' && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('lap_times');
                  setLapViewMode('trend_7d');
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium border bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-400/30 text-emerald-200 transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer"
              >
                <LineChart className="w-3.5 h-3.5 text-emerald-400" />
                <span>7-Day Lap Trend</span>
              </button>
            )}

            {activeTab !== 'districts' && !(activeTab === 'lap_times' && lapViewMode === 'trend_7d') && (
              <button
                type="button"
                onClick={() => setPlayerOnlyFilter((prev) => !prev)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                  playerOnlyFilter
                    ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {playerOnlyFilter ? 'Showing: My Runs' : 'All Drivers'}
              </button>
            )}
          </div>
        </div>

        {/* Main Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {activeTab === 'lap_times' && lapViewMode === 'trend_7d' ? (
            <LapTimeTrendChart
              dailyHistory={leaderboard.dailyLapHistory || []}
              driverCallsign={leaderboard.driverCallsign}
              onStartCircuit={() => {
                onStartCircuit();
                onClose();
              }}
            />
          ) : activeTab === 'districts' ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400 pb-1">
                <span>
                  Sector records across all 5 Nepali open-world districts in Apex Horizon: Nepal 4K
                </span>
                <span className="font-mono tabular-nums">5 / 5 Sectors Active</span>
              </div>

              <div className="divide-y divide-white/10 border border-white/10 rounded-xl bg-white/[0.02] overflow-hidden">
                {METROPOLIS_DISTRICTS.map((distName, idx) => {
                  const rec = leaderboard.districtRecords[distName];
                  const isCurrent = distName === currentDistrict;
                  const isDistrictNew = Boolean(rec?.isSessionNew);
                  return (
                    <div
                      key={distName}
                      style={{ animationDelay: `${Math.min(idx * 22, 140)}ms` }}
                      className={`p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors animate-lb-row-slide ${
                        isDistrictNew
                          ? getCategoryTheme('district').rowGlowClass
                          : isCurrent
                          ? 'bg-cyan-500/[0.06]'
                          : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono tabular-nums text-xs text-slate-400">
                            0{idx + 1}.
                          </span>
                          <h3 className="text-sm font-semibold text-white truncate">
                            {distName}
                          </h3>
                          {isCurrent && (
                            <span className="text-xs font-mono text-cyan-300">
                              · Current Location
                            </span>
                          )}
                          {isDistrictNew && (
                            <span className="text-xs font-mono text-purple-300 font-semibold">
                              · NEW SECTOR RECORD
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400 flex flex-wrap items-center gap-1.5">
                          <span>
                            Sector Champion:{' '}
                            <strong
                              className={
                                rec?.isPlayerHolder ? 'text-amber-300' : 'text-slate-200'
                              }
                            >
                              {rec?.holderName || 'Unclaimed'}
                            </strong>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Updated {rec?.updatedAt || '2026-09-28'}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-right font-mono tabular-nums shrink-0">
                        <div>
                          <div className="text-[11px] text-slate-400">Best Score</div>
                          <div className="text-xs sm:text-sm font-bold text-white">
                            {rec ? `${rec.bestScore.toLocaleString()} PTS` : '--'}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-slate-400">Best Drift</div>
                          <div className="text-xs sm:text-sm font-bold text-amber-300">
                            {rec ? `${rec.bestDriftCombo.toLocaleString()} PTS` : '--'}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-slate-400">Top Speed</div>
                          <div className="text-xs sm:text-sm font-bold text-cyan-300">
                            {rec ? `${rec.topSpeedKmh} KM/H` : '--'}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-slate-400">Circuit Lap</div>
                          <div className="text-xs sm:text-sm font-bold text-emerald-300">
                            {rec?.fastestLapSec ? formatLapTimePrecise(rec.fastestLapSec) : '--:--.--'}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : sortedEntries.length === 0 ? (
            <div className="py-12 text-center space-y-3 border border-white/10 rounded-xl bg-white/[0.02] animate-lb-row-slide">
              <Sparkles className="w-6 h-6 text-cyan-400 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-white">
                  No Personal Records Logged in This Category Yet
                </h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  {activeCategory === 'drift_combo'
                    ? 'Hold [Spacebar] while steering at high speed to chain a drift combo, then release to bank your score.'
                    : activeCategory === 'lap_time'
                    ? 'Click "Start Lap Time Attack" to race through all circuit checkpoints and set an official lap time.'
                    : activeCategory === 'speed_trap'
                    ? 'Blast through radar gantries above 180 KM/H using Nitro Boost [Shift] to register a speed trap record.'
                    : 'Hit the stunt ramps in Birgunj Dry Port or Nagarkot Ridge at full throttle to record airtime.'}
                </p>
              </div>
              {playerOnlyFilter && (
                <button
                  type="button"
                  onClick={() => setPlayerOnlyFilter(false)}
                  className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition-colors cursor-pointer"
                >
                  View All Rival Standings
                </button>
              )}
            </div>
          ) : (
            <div
              key={`${activeCategory}-${playerOnlyFilter}`}
              className="border border-white/10 rounded-xl overflow-hidden bg-white/[0.02]"
            >
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-black/40 text-[11px] font-mono text-slate-400">
                    <th className="py-2.5 px-4 w-16">Rank</th>
                    <th className="py-2.5 px-4">Driver Callsign</th>
                    <th className="py-2.5 px-4 hidden sm:table-cell">
                      District &amp; Telemetry Context
                    </th>
                    <th className="py-2.5 px-4 text-right">
                      {activeCategory === 'lap_time'
                        ? 'Lap Time'
                        : activeCategory === 'speed_trap'
                        ? 'Peak Velocity'
                        : activeCategory === 'airtime'
                        ? 'Jump Duration'
                        : 'Recorded Score'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-xs sm:text-sm">
                  {sortedEntries.map((entry, idx) => {
                    const rank = idx + 1;
                    const isTop3 = rank <= 3;
                    const isNewRecordRow = Boolean(entry.isSessionNew);
                    return (
                      <tr
                        key={entry.id}
                        style={{ animationDelay: `${Math.min(idx * 18, 160)}ms` }}
                        className={`transition-colors animate-lb-row-slide ${
                          isNewRecordRow
                            ? activeTheme.rowGlowClass
                            : entry.isPlayer
                            ? 'bg-cyan-500/[0.07] hover:bg-cyan-500/[0.11]'
                            : 'hover:bg-white/[0.03]'
                        }`}
                      >
                        <td className="py-3 px-4 font-mono tabular-nums font-bold">
                          <span
                            className={
                              rank === 1
                                ? 'text-amber-300 drop-shadow-[0_0_6px_rgba(245,158,11,0.45)]'
                                : rank === 2
                                ? 'text-slate-200'
                                : rank === 3
                                ? 'text-amber-500'
                                : 'text-slate-400'
                            }
                          >
                            #{rank.toString().padStart(2, '0')}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`font-semibold ${
                                isNewRecordRow
                                  ? 'text-white'
                                  : entry.isPlayer
                                  ? 'text-cyan-300'
                                  : isTop3
                                  ? 'text-white'
                                  : 'text-slate-200'
                              }`}
                            >
                              {entry.driverName}
                            </span>
                            {entry.isPlayer && (
                              <span className="text-[11px] font-mono text-cyan-400">
                                · YOU
                              </span>
                            )}
                            {isNewRecordRow && (
                              <span
                                className={`text-[11px] font-mono font-bold ${activeTheme.badgeText}`}
                              >
                                · NEW RECORD{entry.deltaText ? ` (${entry.deltaText})` : ''}
                              </span>
                            )}
                          </div>
                          <div className="sm:hidden text-[11px] text-slate-400 mt-0.5">
                            {entry.district} · {entry.vehicleTune.toUpperCase()}
                          </div>
                        </td>
                        <td className="py-3 px-4 hidden sm:table-cell text-xs text-slate-400">
                          <span>{entry.district}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="capitalize">{entry.vehicleTune} Tune</span>
                          <span aria-hidden="true"> · </span>
                          <span>
                            {entry.timeOfDay === 'daylight' ? 'High-Noon' : 'Midnight'}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span>{entry.timestamp}</span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-bold">
                          <span
                            className={
                              activeCategory === 'lap_time'
                                ? 'text-emerald-300'
                                : activeCategory === 'drift_combo'
                                ? 'text-amber-300'
                                : activeCategory === 'speed_trap'
                                ? 'text-cyan-300'
                                : activeCategory === 'airtime'
                                ? 'text-purple-300'
                                : 'text-white'
                            }
                          >
                            {formatMetricValue(activeCategory, entry.value)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-t border-white/10 bg-[#06080d] text-xs text-slate-400">
          <div>
            Records auto-save to browser storage on drift completion, lap finish, speed trap, or jump landing.
          </div>

          <div className="flex items-center gap-2">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-rose-950/40 border border-white/10 hover:border-rose-500/30 text-slate-400 hover:text-rose-300 transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Records</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <span className="text-rose-300 font-medium">Reset personal records?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetLeaderboard();
                    setConfirmReset(false);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-medium transition-colors cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-slate-300 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
