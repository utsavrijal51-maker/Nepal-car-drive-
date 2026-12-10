import React, { useState, useEffect } from 'react';
import {
  Flag,
  Trophy,
  Swords,
  ArrowLeftRight,
  Play,
  RotateCcw,
  X,
  Users,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import {
  CharacterId,
  CharacterProfile,
  NEPALI_CHARACTERS,
  VsRaceState,
} from '../gameTypes';
import { getPoliticianPortraitDataUrl } from '../politicianPortraits';

interface PoliticianVsRaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCharacterId: CharacterId;
  defaultRivalId: CharacterId;
  vsRaceState?: VsRaceState | null;
  onStartVsRace: (
    playerCharId: CharacterId,
    rivalCharIds: CharacterId[],
    laps: number
  ) => void;
  onStopVsRace: () => void;
}

interface FeaturedRivalryPreset {
  id: string;
  title: string;
  subtitle: string;
  playerCharId: CharacterId;
  rivalCharIds: CharacterId[];
  laps: number;
  tag: string;
}

const FEATURED_RIVALRIES: FeaturedRivalryPreset[] = [
  {
    id: 'jagan_vs_cbn',
    title: 'Y. S. Jagan vs. Chandrababu',
    subtitle: 'Head-to-Head AP Political Grand Prix Duel',
    playerCharId: 'ys_jagan',
    rivalCharIds: ['chandrababu_naidu'],
    laps: 2,
    tag: 'FEATURED DUEL',
  },
  {
    id: 'cbn_vs_jagan',
    title: 'Chandrababu vs. Y. S. Jagan',
    subtitle: 'Race as N. Chandrababu Naidu against Y. S. Jagan',
    playerCharId: 'chandrababu_naidu',
    rivalCharIds: ['ys_jagan'],
    laps: 2,
    tag: 'SWAP SIDES',
  },
  {
    id: 'balen_vs_oli',
    title: 'Balen Shah vs. KP Sharma Oli',
    subtitle: 'Kathmandu Valley High-Speed Street Derby',
    playerCharId: 'balen_shah',
    rivalCharIds: ['kp_oli'],
    laps: 2,
    tag: 'NEPAL DERBY',
  },
  {
    id: 'oli_vs_prachanda',
    title: 'KP Sharma Oli vs. Prachanda',
    subtitle: 'Singha Durbar to Bouddhanath Grand Circuit',
    playerCharId: 'kp_oli',
    rivalCharIds: ['prachanda'],
    laps: 2,
    tag: 'CLASSIC RIVALRY',
  },
  {
    id: 'deuba_vs_rabi',
    title: 'Sher Bahadur Deuba vs. Rabi Lamichhane',
    subtitle: 'Generation Clash around Ring Road Avenue',
    playerCharId: 'rabi_lamichhane',
    rivalCharIds: ['sher_bahadur_deuba'],
    laps: 2,
    tag: 'SPRINT DUEL',
  },
  {
    id: 'grand_prix_royale',
    title: '4-Leader Grand Prix Royale',
    subtitle: 'Y. S. Jagan vs. Chandrababu vs. Balen Shah vs. KP Oli',
    playerCharId: 'ys_jagan',
    rivalCharIds: ['chandrababu_naidu', 'balen_shah', 'kp_oli'],
    laps: 2,
    tag: '4-CAR GRID',
  },
];

function PoliticianAvatarSvg({
  char,
  size = 56,
}: {
  char: CharacterProfile;
  size?: number;
}) {
  const portraitUrl = getPoliticianPortraitDataUrl(char.id, 160);
  return (
    <div
      style={{ width: size, height: size, borderColor: `${char.accentColor}88` }}
      className="shrink-0 overflow-hidden rounded-xl border-2 bg-black/60 shadow-md"
    >
      <img
        src={portraitUrl}
        alt={char.name}
        width={size}
        height={size}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

export const PoliticianVsRaceModal: React.FC<PoliticianVsRaceModalProps> = ({
  isOpen,
  onClose,
  selectedCharacterId,
  defaultRivalId,
  vsRaceState,
  onStartVsRace,
  onStopVsRace,
}) => {
  const [p1Id, setP1Id] = useState<CharacterId>(selectedCharacterId);
  const [rivalId, setRivalId] = useState<CharacterId>(defaultRivalId);
  const [laps, setLaps] = useState<number>(2);
  const [gridMode, setGridMode] = useState<'1v1' | '4car'>('1v1');
  const [showBuilderInFinished, setShowBuilderInFinished] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setP1Id(selectedCharacterId);
      if (defaultRivalId === selectedCharacterId) {
        setRivalId(
          selectedCharacterId === 'ys_jagan' ? 'chandrababu_naidu' : 'ys_jagan'
        );
      } else {
        setRivalId(defaultRivalId);
      }
      setShowBuilderInFinished(false);
    }
  }, [isOpen, selectedCharacterId, defaultRivalId]);

  if (!isOpen) return null;

  const p1Profile =
    NEPALI_CHARACTERS.find((c) => c.id === p1Id) || NEPALI_CHARACTERS[0];
  const rivalProfile =
    NEPALI_CHARACTERS.find((c) => c.id === rivalId) || NEPALI_CHARACTERS[1];

  const handleSwapSides = () => {
    const prevP1 = p1Id;
    setP1Id(rivalId);
    setRivalId(prevP1);
  };

  const buildRivalList = (primary: CharacterId, player: CharacterId): CharacterId[] => {
    if (gridMode === '1v1') {
      return [primary];
    }
    const pool: CharacterId[] = [
      primary,
      'ys_jagan',
      'chandrababu_naidu',
      'balen_shah',
      'kp_oli',
      'prachanda',
    ];
    const unique: CharacterId[] = [];
    for (const id of pool) {
      if (id !== player && !unique.includes(id)) {
        unique.push(id);
      }
      if (unique.length >= 3) break;
    }
    return unique;
  };

  const handleLaunchCustomMatch = () => {
    const rivals = buildRivalList(rivalId, p1Id);
    onStartVsRace(p1Id, rivals, laps);
    onClose();
  };

  const handleLaunchPreset = (preset: FeaturedRivalryPreset) => {
    setP1Id(preset.playerCharId);
    setRivalId(preset.rivalCharIds[0]);
    setLaps(preset.laps);
    setGridMode(preset.rivalCharIds.length > 1 ? '4car' : '1v1');
    onStartVsRace(preset.playerCharId, preset.rivalCharIds, preset.laps);
    onClose();
  };

  const isShowingPodium =
    Boolean(vsRaceState?.finished) && !showBuilderInFinished;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-5">
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-amber-400/35 bg-[#070a12]/95 text-white shadow-[0_24px_80px_rgba(0,0,0,0.9)]">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-sky-500/15 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/20 text-amber-300 shadow-inner">
              <Swords className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black tracking-[0.22em] text-amber-300 uppercase">
                  POLITICIAN GRAND PRIX · VERSUS MODE
                </span>
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-extrabold text-emerald-300 uppercase">
                  3D RIVAL AI
                </span>
              </div>
              <h2 className="font-display text-base font-black tracking-tight text-white sm:text-lg">
                {isShowingPodium
                  ? 'Grand Prix Podium & Official Race Standings'
                  : 'Politician Versus Matchup — Choose Your Rivalry'}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-zinc-300 transition hover:bg-white/15 hover:text-white"
            aria-label="Close VS Race Modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {isShowingPodium && vsRaceState ? (
            /* POST-RACE PODIUM STANDINGS VIEW */
            <div className="space-y-5">
              <div
                className={`rounded-2xl border p-5 text-center ${
                  vsRaceState.playerPosition === 1
                    ? 'border-amber-400/55 bg-gradient-to-br from-amber-500/20 via-amber-500/5 to-transparent'
                    : 'border-sky-400/40 bg-gradient-to-br from-sky-500/20 via-sky-500/5 to-transparent'
                }`}
              >
                {(() => {
                  const winnerProfile =
                    NEPALI_CHARACTERS.find((c) => c.id === vsRaceState.winnerId) ||
                    NEPALI_CHARACTERS[0];
                  return (
                    <div className="mx-auto mb-3 relative inline-flex items-center justify-center">
                      <img
                        src={getPoliticianPortraitDataUrl(winnerProfile.id, 180)}
                        alt={winnerProfile.name}
                        className="h-24 w-24 rounded-full border-4 border-amber-400 object-cover shadow-[0_0_32px_rgba(245,158,11,0.55)]"
                      />
                      <div className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#070a12] bg-amber-400 text-black shadow-lg">
                        <Trophy className="h-4 w-4" />
                      </div>
                    </div>
                  );
                })()}
                <div className="text-[11px] font-black tracking-[0.24em] text-amber-300 uppercase">
                  {vsRaceState.playerPosition === 1
                    ? 'GRAND PRIX VICTORY · 1ST PLACE CHAMPION!'
                    : `RACE COMPLETE · FINISHED #${vsRaceState.playerPosition}`}
                </div>
                <h3 className="mt-1 font-display text-2xl font-black text-white sm:text-3xl">
                  Winner: {vsRaceState.winnerName || 'Grand Prix Champion'}
                </h3>
                <div className="mt-2 flex flex-wrap items-center justify-center gap-3 font-mono text-xs text-zinc-200 tabular-nums">
                  <span>Race Time: {vsRaceState.elapsedSec.toFixed(2)}s</span>
                  <span className="text-white/25">·</span>
                  <span>{vsRaceState.totalLaps} Laps Completed</span>
                  <span className="text-white/25">·</span>
                  <span className="text-emerald-300 font-bold">
                    {vsRaceState.playerPosition === 1
                      ? '+Rs. 15,000 NPR & +15,000 PTS'
                      : '+Rs. 5,000 NPR Challenger Bonus'}
                  </span>
                </div>
              </div>

              {/* Standings Table */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-extrabold tracking-widest text-zinc-400 uppercase">
                  Final Classification ({vsRaceState.totalLaps} Laps)
                </div>
                {vsRaceState.standings.map((entry) => {
                  const charProfile =
                    NEPALI_CHARACTERS.find((c) => c.id === entry.characterId) ||
                    NEPALI_CHARACTERS[0];
                  return (
                    <div
                      key={entry.characterId}
                      className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${
                        entry.isPlayer
                          ? 'border-amber-400/50 bg-amber-500/10'
                          : 'border-white/10 bg-white/[0.03]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-black ${
                            entry.position === 1
                              ? 'bg-amber-400 text-black'
                              : entry.position === 2
                              ? 'bg-zinc-300 text-black'
                              : 'bg-white/10 text-zinc-300'
                          }`}
                        >
                          #{entry.position}
                        </div>
                        <PoliticianAvatarSvg char={charProfile} size={42} />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-black text-white">
                              {entry.name}
                            </span>
                            {entry.isPlayer && (
                              <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-black text-amber-300 uppercase">
                                YOU
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-zinc-400">
                            {charProfile.role}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="font-mono text-sm font-black text-white">
                          {entry.finishTimeSec
                            ? `${entry.finishTimeSec.toFixed(2)}s`
                            : entry.position === 1
                            ? 'WINNER'
                            : `${entry.gapMeters}m`}
                        </div>
                        <div className="text-[10px] font-bold text-zinc-400 uppercase">
                          {entry.position === 1
                            ? 'Leader'
                            : `${Math.abs(entry.gapMeters)}m behind`}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Podium Action Buttons */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <button
                  onClick={() => {
                    const currentRivals = vsRaceState.standings
                      .filter((s) => !s.isPlayer)
                      .map((s) => s.characterId);
                    onStartVsRace(
                      selectedCharacterId,
                      currentRivals.length
                        ? currentRivals
                        : [vsRaceState.primaryRivalId],
                      vsRaceState.totalLaps
                    );
                    onClose();
                  }}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-amber-400 px-4 py-3.5 text-xs font-black tracking-wider text-black uppercase shadow-lg transition hover:bg-amber-300 active:scale-95"
                >
                  <RotateCcw className="h-4 w-4" />
                  Rematch Now
                </button>

                <button
                  onClick={() => {
                    onStartVsRace(
                      vsRaceState.primaryRivalId,
                      [selectedCharacterId],
                      vsRaceState.totalLaps
                    );
                    onClose();
                  }}
                  className="flex items-center justify-center gap-2 rounded-2xl border border-sky-400/40 bg-sky-500/20 px-4 py-3.5 text-xs font-black tracking-wider text-sky-200 uppercase transition hover:bg-sky-500/30 active:scale-95"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                  Swap Sides & Race
                </button>

                <button
                  onClick={() => setShowBuilderInFinished(true)}
                  className="flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-3.5 text-xs font-black tracking-wider text-white uppercase transition hover:bg-white/15 active:scale-95"
                >
                  <Swords className="h-4 w-4" />
                  New VS Matchup
                </button>
              </div>
            </div>
          ) : (
            /* PRE-RACE VERSUS MATCHUP BUILDER & FEATURED PRESETS */
            <div className="space-y-6">
              {/* 1. Featured Rivalry Matchups (1-Tap Instant Launch) */}
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] font-black tracking-widest text-amber-300 uppercase">
                    <Sparkles className="h-3.5 w-3.5" />
                    Featured Political Rivalry Duels (One-Tap Start)
                  </div>
                  <span className="text-[10px] font-semibold text-zinc-400">
                    Equal Supercar Stats · Pure Driving Skill
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {FEATURED_RIVALRIES.map((preset) => {
                    const pChar =
                      NEPALI_CHARACTERS.find(
                        (c) => c.id === preset.playerCharId
                      ) || NEPALI_CHARACTERS[0];
                    const rChar =
                      NEPALI_CHARACTERS.find(
                        (c) => c.id === preset.rivalCharIds[0]
                      ) || NEPALI_CHARACTERS[1];

                    return (
                      <button
                        key={preset.id}
                        onClick={() => handleLaunchPreset(preset)}
                        className="group flex flex-col justify-between rounded-2xl border border-white/12 bg-white/[0.03] p-3.5 text-left transition hover:border-amber-400/50 hover:bg-amber-500/10 active:scale-[0.98]"
                      >
                        <div>
                          <div className="mb-2 flex items-center justify-between">
                            <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-black tracking-wider text-amber-300 uppercase">
                              {preset.tag}
                            </span>
                            <span className="text-[10px] font-bold text-zinc-400">
                              {preset.laps} Laps
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <PoliticianAvatarSvg char={pChar} size={36} />
                            <span className="rounded-md bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-black text-rose-300">
                              VS
                            </span>
                            <PoliticianAvatarSvg char={rChar} size={36} />
                            <div className="min-w-0 flex-1 pl-1">
                              <div className="truncate text-xs font-black text-white group-hover:text-amber-300">
                                {preset.title}
                              </div>
                              <div className="line-clamp-1 text-[10px] text-zinc-400">
                                {preset.subtitle}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 text-[10px] font-extrabold text-emerald-300">
                          <span>START INSTANT VS RACE</span>
                          <Play className="h-3.5 w-3.5 fill-current" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Custom Fighter-Style Head-to-Head Matchup Builder */}
              <div className="rounded-2xl border border-white/12 bg-black/40 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] font-black tracking-widest text-sky-300 uppercase">
                    Custom Head-to-Head Matchup Selector
                  </div>

                  {/* Laps & Grid Mode Pills */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center rounded-xl border border-white/10 bg-white/5 p-0.5">
                      {[1, 2, 3].map((lapNum) => (
                        <button
                          key={lapNum}
                          onClick={() => setLaps(lapNum)}
                          className={`rounded-lg px-2.5 py-1 text-[10px] font-black uppercase transition ${
                            laps === lapNum
                              ? 'bg-amber-400 text-black'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          {lapNum} {lapNum === 1 ? 'Lap' : 'Laps'}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center rounded-xl border border-white/10 bg-white/5 p-0.5">
                      <button
                        onClick={() => setGridMode('1v1')}
                        className={`rounded-lg px-2.5 py-1 text-[10px] font-black uppercase transition ${
                          gridMode === '1v1'
                            ? 'bg-sky-400 text-black'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        1v1 Duel
                      </button>
                      <button
                        onClick={() => setGridMode('4car')}
                        className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-black uppercase transition ${
                          gridMode === '4car'
                            ? 'bg-sky-400 text-black'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        <Users className="h-3 w-3" />
                        4-Car GP
                      </button>
                    </div>
                  </div>
                </div>

                {/* Head-to-Head Split Banner */}
                <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-11">
                  {/* LEFT: YOUR RACER (P1) */}
                  <div className="lg:col-span-5">
                    <div
                      className="mb-2.5 flex items-center gap-3 rounded-2xl border p-3"
                      style={{
                        borderColor: `${p1Profile.accentColor}66`,
                        background: `linear-gradient(135deg, ${p1Profile.accentColor}22, rgba(7,10,18,0.85))`,
                      }}
                    >
                      <PoliticianAvatarSvg char={p1Profile} size={60} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded bg-emerald-500/25 px-1.5 py-0.5 text-[9px] font-black text-emerald-300 uppercase">
                            PLAYER 1 (YOU)
                          </span>
                          <span className="truncate text-[10px] font-bold text-zinc-300">
                            {p1Profile.role}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate font-display text-lg font-black text-white">
                          {p1Profile.name}
                        </div>
                        <div className="truncate text-[11px] text-zinc-300">
                          {p1Profile.attireLabel}
                        </div>
                      </div>
                    </div>

                    <div className="mb-1 text-[10px] font-bold tracking-wider text-zinc-400 uppercase">
                      Select Your Politician Driver:
                    </div>
                    <div className="grid max-h-44 grid-cols-3 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-4">
                      {NEPALI_CHARACTERS.map((char) => {
                        const isSelected = char.id === p1Id;
                        return (
                          <button
                            key={char.id}
                            onClick={() => {
                              setP1Id(char.id);
                              if (char.id === rivalId) {
                                setRivalId(
                                  char.id === 'ys_jagan'
                                    ? 'chandrababu_naidu'
                                    : 'ys_jagan'
                                );
                              }
                            }}
                            className={`flex flex-col items-center rounded-xl border p-1.5 text-center transition ${
                              isSelected
                                ? 'border-emerald-400 bg-emerald-500/20 text-white'
                                : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/10'
                            }`}
                          >
                            <PoliticianAvatarSvg char={char} size={34} />
                            <span className="mt-1 line-clamp-1 text-[10px] font-extrabold">
                              {char.shortName}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* CENTER: VS BADGE & SWAP BUTTON */}
                  <div className="flex flex-row items-center justify-center gap-3 lg:col-span-1 lg:flex-col">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-amber-400/60 bg-gradient-to-br from-amber-500/30 to-rose-500/30 font-display text-base font-black text-amber-300 shadow-[0_0_25px_rgba(245,158,11,0.35)]">
                      VS
                    </div>
                    <button
                      onClick={handleSwapSides}
                      className="flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-2.5 py-1.5 text-[10px] font-extrabold text-zinc-200 transition hover:bg-white/20 active:scale-95"
                      title="Swap Player & Rival Politicians"
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" />
                      Swap
                    </button>
                  </div>

                  {/* RIGHT: RIVAL POLITICIAN (CPU) */}
                  <div className="lg:col-span-5">
                    <div
                      className="mb-2.5 flex items-center gap-3 rounded-2xl border p-3"
                      style={{
                        borderColor: `${rivalProfile.accentColor}66`,
                        background: `linear-gradient(135deg, ${rivalProfile.accentColor}22, rgba(7,10,18,0.85))`,
                      }}
                    >
                      <PoliticianAvatarSvg char={rivalProfile} size={60} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded bg-rose-500/25 px-1.5 py-0.5 text-[9px] font-black text-rose-300 uppercase">
                            3D AI RIVAL
                          </span>
                          <span className="truncate text-[10px] font-bold text-zinc-300">
                            {rivalProfile.role}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate font-display text-lg font-black text-white">
                          {rivalProfile.name}
                        </div>
                        <div className="truncate text-[11px] text-zinc-300">
                          {rivalProfile.attireLabel}
                        </div>
                      </div>
                    </div>

                    <div className="mb-1 text-[10px] font-bold tracking-wider text-zinc-400 uppercase">
                      Select Rival Politician Opponent:
                    </div>
                    <div className="grid max-h-44 grid-cols-3 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-4">
                      {NEPALI_CHARACTERS.map((char) => {
                        const isSelected = char.id === rivalId;
                        const isSameAsP1 = char.id === p1Id;
                        return (
                          <button
                            key={char.id}
                            disabled={isSameAsP1}
                            onClick={() => setRivalId(char.id)}
                            className={`flex flex-col items-center rounded-xl border p-1.5 text-center transition ${
                              isSelected
                                ? 'border-rose-400 bg-rose-500/20 text-white'
                                : isSameAsP1
                                ? 'cursor-not-allowed border-white/5 bg-white/[0.01] opacity-35'
                                : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/10'
                            }`}
                          >
                            <PoliticianAvatarSvg char={char} size={34} />
                            <span className="mt-1 line-clamp-1 text-[10px] font-extrabold">
                              {char.shortName}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Launch Custom Match Button */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5">
                  <div className="flex items-center gap-2 text-xs text-zinc-300">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span>
                      Matchup:{' '}
                      <strong className="text-white">{p1Profile.name}</strong>{' '}
                      vs.{' '}
                      <strong className="text-amber-300">
                        {rivalProfile.name}
                      </strong>{' '}
                      ({laps} {laps === 1 ? 'Lap' : 'Laps'} ·{' '}
                      {gridMode === '1v1' ? '1v1 Duel' : '4-Car Grand Prix'})
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {vsRaceState?.active && (
                      <button
                        onClick={() => {
                          onStopVsRace();
                          onClose();
                        }}
                        className="rounded-xl border border-rose-400/40 bg-rose-500/20 px-4 py-3 text-xs font-black text-rose-200 uppercase transition hover:bg-rose-500/30"
                      >
                        End Current Race
                      </button>
                    )}

                    <button
                      onClick={handleLaunchCustomMatch}
                      className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 px-6 py-3 text-xs font-black tracking-wider text-black uppercase shadow-[0_0_30px_rgba(245,158,11,0.4)] transition hover:brightness-110 active:scale-95"
                    >
                      <Flag className="h-4 w-4 fill-current" />
                      Start {p1Profile.shortName} VS {rivalProfile.shortName} Race
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
