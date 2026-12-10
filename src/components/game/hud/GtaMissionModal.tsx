import React from 'react';
import {
  X,
  Target,
  ShieldAlert,
  Flame,
  Zap,
  Clock,
  Compass,
  DollarSign,
  Wrench,
  CheckCircle2,
  Trophy,
  AlertTriangle,
} from 'lucide-react';
import { CITY_MISSIONS, REPAIR_SHOP_LOCATION } from '../missionSystem';
import { GameModeType, MissionData } from '../gameTypes';

interface GtaMissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeMission: MissionData | null;
  onStartMission: (missionId: string) => void;
  onCancelMission: () => void;
  gameMode: GameModeType;
  onSelectGameMode: (mode: GameModeType) => void;
  cash: number;
  carScratchDamage: number;
  wantedLevel: number;
  onRepairCar: () => void;
}

export function GtaMissionModal({
  isOpen,
  onClose,
  activeMission,
  onStartMission,
  onCancelMission,
  gameMode,
  onSelectGameMode,
  cash,
  carScratchDamage,
  wantedLevel,
  onRepairCar,
}: GtaMissionModalProps) {
  const [activeTab, setActiveTab] = React.useState<'missions' | 'modes' | 'garage'>('missions');

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="GTA Missions & Modes Hub"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-xl select-none animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto bg-[#0a0d14] border border-cyan-500/40 rounded-3xl p-5 sm:p-6 shadow-[0_0_60px_rgba(6,182,212,0.3)] text-white space-y-4">
        {/* Top Header & Close */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-cyan-600/30 border border-cyan-400/50 flex items-center justify-center text-cyan-300">
              <Target className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xl font-black font-display tracking-tight text-white uppercase italic">
                Nepal Valley • Syndicate Operations
              </h2>
              <p className="text-xs font-mono text-slate-400">
                Kathmandu Heists, Nepal Police Pursuits &amp; Himalayan Missions
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Player Status Ribbon (Cash, Wanted Level, Scratch Damage) */}
        <div className="grid grid-cols-3 gap-2 p-2.5 rounded-2xl bg-black/60 border border-white/10 text-xs font-mono">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-400 font-bold text-[10px]">
              Rs
            </div>
            <div>
              <div className="text-[10px] text-slate-400">NPR BANK</div>
              <div className="font-bold text-emerald-300 text-sm">Rs. {cash.toLocaleString()}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-red-500/20 border border-red-400/40 flex items-center justify-center text-red-400 font-bold">
              ★
            </div>
            <div>
              <div className="text-[10px] text-slate-400">WANTED LEVEL</div>
              <div className="font-bold text-red-400 text-sm">
                {wantedLevel > 0 ? `${wantedLevel} STARS` : 'CLEAN'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400 font-bold">
              <Wrench className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-[10px] text-slate-400">SCRATCH LEVEL</div>
              <div className="font-bold text-amber-300 text-sm">
                {carScratchDamage > 0 ? `${carScratchDamage}% SCUFF` : 'MINT'}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-white/5 rounded-xl border border-white/10 text-xs font-mono">
          <button
            type="button"
            onClick={() => setActiveTab('missions')}
            className={`flex-1 py-1.5 px-3 rounded-lg font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'missions'
                ? 'bg-cyan-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>Missions ({CITY_MISSIONS.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('modes')}
            className={`flex-1 py-1.5 px-3 rounded-lg font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'modes'
                ? 'bg-cyan-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Game Modes</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('garage')}
            className={`flex-1 py-1.5 px-3 rounded-lg font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'garage'
                ? 'bg-cyan-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Pay &apos;n&apos; Spray</span>
          </button>
        </div>

        {/* TAB 1: MISSIONS */}
        {activeTab === 'missions' && (
          <div className="space-y-3">
            {/* Active Mission Banner if one is running */}
            {activeMission && (
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-cyan-950/80 to-blue-950/80 border border-cyan-400/50 flex items-center justify-between gap-3 shadow-lg">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-300">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                    <span>MISSION IN PROGRESS</span>
                  </div>
                  <div className="font-display font-black text-sm text-white">
                    {activeMission.title}
                  </div>
                  <div className="text-[11px] text-slate-300 font-mono">
                    Time Left: <span className="text-amber-400 font-bold">{Math.round(activeMission.timeRemainingSec)}s</span> • Target: {activeMission.targetPos.name}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onCancelMission}
                  className="px-3 py-1.5 rounded-xl bg-red-600/30 hover:bg-red-600/50 border border-red-400/50 text-red-200 text-xs font-mono font-bold cursor-pointer transition-all shrink-0"
                >
                  Abort
                </button>
              </div>
            )}

            {/* List of Available Missions */}
            <div className="space-y-2.5">
              {CITY_MISSIONS.map((m) => {
                const isThisActive = activeMission?.id === m.id;
                return (
                  <div
                    key={m.id}
                    className={`p-3.5 rounded-2xl border transition-all space-y-2 ${
                      isThisActive
                        ? 'bg-cyan-950/40 border-cyan-400/70 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                        : 'bg-white/5 border-white/10 hover:border-cyan-400/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-300">
                          <Target className="w-4 h-4" />
                        </span>
                        <div>
                          <div className="font-display font-bold text-sm text-white flex items-center gap-2">
                            <span>{m.title}</span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-cyan-300">
                              {m.tagline}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-slate-400">
                            District: <span className="text-slate-300">{m.district}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-emerald-400 font-mono font-bold text-xs">
                          +Rs. {m.rewardCash.toLocaleString()}
                        </div>
                        <div className="text-[10px] font-mono text-cyan-400">
                          +{m.rewardScore.toLocaleString()} PTS
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 font-sans leading-relaxed">
                      {m.description}
                    </p>

                    <div className="flex items-center justify-between pt-1 text-[11px] font-mono text-slate-400">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        <span>Limit: {m.timeLimitSec}s</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onStartMission(m.id);
                          onClose();
                        }}
                        disabled={isThisActive}
                        className={`px-4 py-1.5 rounded-xl font-bold transition-all cursor-pointer shadow ${
                          isThisActive
                            ? 'bg-cyan-600/50 text-white/50 cursor-not-allowed'
                            : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-600/30'
                        }`}
                      >
                        {isThisActive ? 'Active' : 'Accept Mission'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: GAME MODES */}
        {activeTab === 'modes' && (
          <div className="space-y-2.5">
            {[
              {
                id: 'freeroam',
                name: 'Nepal Valley Free Roam Sandbox',
                desc: 'Full open-world freedom. Drive, drift, step out on foot, jump Himalayan ramps, and explore 5 iconic Nepali districts.',
                badge: 'Open World',
                color: 'border-cyan-400/50 text-cyan-300',
              },
              {
                id: 'police_chase',
                name: 'High-Heat Nepal Police Pursuit',
                desc: 'Starts immediately at 3-Star Wanted Level! Nepal Police interceptors with blaring sirens hunt you across Kathmandu Valley.',
                badge: '3-Star Wanted',
                color: 'border-red-400/50 text-red-300',
              },
              {
                id: 'heist_mission',
                name: 'Thamel Express Courier Run',
                desc: 'Race against the clock to deliver diplomatic dispatches through Kathmandu traffic to the Birgunj Dry Port.',
                badge: 'Timed Courier',
                color: 'border-amber-400/50 text-amber-300',
              },
              {
                id: 'circuit_race',
                name: 'Himalayan Circuit Time Trial',
                desc: 'Navigate precision valley checkpoints around Boudha, Phewa Lake & Prithvi Highway with persistent lap records.',
                badge: 'Racing Lap',
                color: 'border-emerald-400/50 text-emerald-300',
              },
              {
                id: 'beast_mayhem',
                name: '⚡ Beast Overdrive Mayhem',
                desc: 'Unleash the 1,850 HP Beast with active airbrake spoiler and quad-turbos permanently supercharged! 465+ km/h top speed and 4X NPR multiplier.',
                badge: '1,850 HP Overdrive',
                color: 'border-amber-400/80 text-amber-300 font-black',
              },
            ].map((mode) => {
              const isSelected = gameMode === mode.id;
              return (
                <div
                  key={mode.id}
                  className={`p-3.5 rounded-2xl border transition-all space-y-2 ${
                    isSelected
                      ? 'bg-cyan-950/40 border-cyan-400 shadow-md'
                      : 'bg-white/5 border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="font-display font-bold text-sm text-white">
                      {mode.name}
                    </div>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded bg-black/60 border ${mode.color}`}>
                      {mode.badge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">{mode.desc}</p>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectGameMode(mode.id as GameModeType);
                      onClose();
                    }}
                    className={`w-full py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-600 text-white'
                        : 'bg-white/10 hover:bg-white/20 text-slate-200'
                    }`}
                  >
                    {isSelected ? '✓ Current Mode' : 'Switch to this Mode'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 3: PAY 'N' SPRAY REPAIR GARAGE */}
        {activeTab === 'garage' && (
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-300">
                <Wrench className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-base text-white">
                  Kathmandu Customs • Ring Road Garage
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  Location: {REPAIR_SHOP_LOCATION.name}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-black/60 border border-white/10 space-y-1.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400">Current Body Scratches:</span>
                <span className={carScratchDamage > 0 ? 'text-amber-400 font-bold' : 'text-emerald-400 font-bold'}>
                  {carScratchDamage > 0 ? `${carScratchDamage}% Scratched` : 'Mint Condition'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Body Repair Cost:</span>
                <span className="text-emerald-400 font-bold">FREE OR Rs. 250</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Perks:</span>
                <span className="text-cyan-300 font-bold">Buff scratches + Refill 100% Nitro</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onRepairCar();
                onClose();
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-mono font-bold text-xs tracking-wider transition-all cursor-pointer shadow-lg shadow-amber-500/20"
            >
              Instant Repair &amp; Buff Bodywork
            </button>
          </div>
        )}

        {/* Footer info */}
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-1 border-t border-white/10">
          <span>Press <strong className="text-cyan-300">[E]</strong> to Enter / Exit Car</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold cursor-pointer transition-all"
          >
            Resume Game
          </button>
        </div>
      </div>
    </div>
  );
}
