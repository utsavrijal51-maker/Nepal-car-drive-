import React, { useState, useEffect, useCallback } from 'react';
import {
  Moon,
  Sun,
  Flag,
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  ArrowUp,
  Flame,
  Camera,
  CloudRain,
  Radio,
  Sliders,
  Zap,
  Eye,
  EyeOff,
  Menu,
  X,
  Gauge,
  Trophy,
  User,
  Car,
  Target,
  Wrench,
  Smartphone,
  Map,
  Gamepad2,
  Compass,
  Monitor,
  Users,
  Building2,
  DoorOpen,
  LogOut,
  MessageSquare,
  Sparkles,
  Swords,
} from 'lucide-react';
import {
  GraphicQuality,
  GRAPHICS_PRESETS,
  CharacterId,
  getCharacterProfile,
  TimeOfDay,
  HoloCollectible,
  OpenWorldStats,
  BuildingEntrance,
  InteriorHotspot,
} from '../gameTypes';
import {
  PersonalBests,
  RecentRecordEvent,
  getCategoryTheme,
} from '../leaderboardService';
import { SpeedometerCluster } from './SpeedometerCluster';
import { MiniMapRadar } from './MiniMapRadar';
import { TelemetryCenter } from './TelemetryCenter';
import { TelemetrySidebar } from './TelemetrySidebar';
import { CodTopCompass } from './CodTopCompass';
import { CombatHudOverlay } from './CombatHudOverlay';
import { VirtualJoystick } from './VirtualJoystick';
import { PWAInstallButton } from './PWAInstallButton';
import { getPoliticianPortraitDataUrl } from '../politicianPortraits';

export type MobileControlStyle = 'buttons' | 'joystick' | 'tilt';

interface GameHudProps {
  stats: OpenWorldStats;
  quality: GraphicQuality;
  timeOfDay: TimeOfDay;
  isMuted: boolean;
  isMaximized?: boolean;
  screenFlash: boolean;
  eventAlert: { title: string; subtitle: string; color: string } | null;
  cubesState: HoloCollectible[];
  activeInputRef: React.MutableRefObject<{
    forward: boolean;
    backward: boolean;
    left: boolean;
    right: boolean;
    handbrake: boolean;
    nitro: boolean;
    fire?: boolean;
    aim?: boolean;
    analogSteer?: number;
  }>;
  onFireTouchStart?: () => void;
  onFireTouchEnd?: () => void;
  onToggleAim?: () => void;
  onCycleWeapon?: () => void;
  onReload?: () => void;
  onJoystickMove?: (x: number, y: number) => void;
  onJoystickEnd?: () => void;
  onToggleTimeOfDay: () => void;
  onToggleCamera: () => void;
  onToggleWeather: () => void;
  onToggleTune: () => void;
  onToggleRadio: () => void;
  onToggleCruise?: () => void;
  onQuickBoost?: () => void;
  onOpenSpecs?: () => void;
  onOpenSettings?: () => void;
  onOpenLeaderboard?: () => void;
  personalBests?: PersonalBests;
  recentRecord?: RecentRecordEvent | null;
  hasUnreadRecord?: boolean;
  showRecordToast?: boolean;
  onDismissRecordToast?: () => void;
  onHonkHorn?: () => void;
  onStartCircuit: () => void;
  onResetCar: () => void;
  onToggleMute: () => void;
  onToggleMaximize?: () => void;
  onOpenWiningFree?: () => void;
  onOpenHire?: () => void;
  onOpenReel?: () => void;
  onOpenSeoList?: () => void;
  onToggleVehicleEntry?: () => void;
  onOpenMissions?: () => void;
  onRepairCar?: () => void;
  onPunchAction?: () => void;
  onToggleBeastMode?: () => void;
  onToggleRotateScreen?: () => void;
  onToggleTiltSteering?: () => void;
  onChangeQuality?: (quality: GraphicQuality) => void;
  selectedCharacterId?: CharacterId;
  onOpenCharacters?: () => void;
  onOpenVsRace?: () => void;
  onStartVsRace?: (playerCharId: CharacterId, rivalCharIds: CharacterId[], laps: number) => void;
  onSelectCharacter?: (characterId: CharacterId) => void;
  onEnterBuilding?: (entrance: BuildingEntrance, isQuickVisit?: boolean) => void;
  onExitBuilding?: () => void;
  onInteractHotspot?: (hotspot?: InteriorHotspot) => void;
  onDismissDialogue?: () => void;
  landmarkBuildings?: BuildingEntrance[];
  isVirtualLandscape?: boolean;
  isTiltSteering?: boolean;
  isMobileDevice?: boolean;
  isPortrait?: boolean;
}

const haptic = (ms = 10) => {
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    navigator.vibrate(ms);
  }
};

export function GameHud({
  stats,
  quality,
  timeOfDay,
  isMuted,
  isMaximized,
  screenFlash,
  eventAlert,
  cubesState,
  activeInputRef,
  onToggleTimeOfDay,
  onToggleCamera,
  onToggleWeather,
  onToggleTune,
  onToggleRadio,
  onToggleCruise,
  onQuickBoost,
  onOpenSpecs,
  onOpenSettings,
  onOpenLeaderboard,
  personalBests,
  recentRecord,
  hasUnreadRecord,
  showRecordToast,
  onDismissRecordToast,
  onHonkHorn,
  onStartCircuit,
  onResetCar,
  onToggleMute,
  onToggleMaximize,
  onToggleVehicleEntry,
  onOpenMissions,
  onRepairCar,
  onPunchAction,
  onToggleBeastMode,
  onToggleRotateScreen,
  onToggleTiltSteering,
  onChangeQuality,
  selectedCharacterId = 'balen_shah',
  onOpenCharacters,
  onOpenVsRace,
  onStartVsRace,
  onSelectCharacter,
  onEnterBuilding,
  onExitBuilding,
  onInteractHotspot,
  onDismissDialogue,
  landmarkBuildings = [],
  isTiltSteering = false,
  isMobileDevice = false,
  onFireTouchStart,
  onFireTouchEnd,
  onToggleAim,
  onCycleWeapon,
  onReload,
  onJoystickMove,
  onJoystickEnd,
}: GameHudProps) {
  const activeCharacter = getCharacterProfile(selectedCharacterId);
  const [cleanMode, setCleanMode] = useState(false);
  const [showAppMenu, setShowAppMenu] = useState(false);
  const [showMobileMap, setShowMobileMap] = useState(false);
  const [controlStyle, setControlStyle] = useState<MobileControlStyle>('joystick');
  const [pressedKey, setPressedKey] = useState<Record<string, boolean>>({});

  const recordTheme = recentRecord
    ? getCategoryTheme(recentRecord.category)
    : getCategoryTheme('drift_combo');

  // Keep control style synced when Tilt Steering is toggled externally
  useEffect(() => {
    if (isTiltSteering) {
      setControlStyle('tilt');
    } else if (controlStyle === 'tilt') {
      setControlStyle('joystick');
    }
  }, [isTiltSteering, controlStyle]);

  const handleSelectControlStyle = useCallback(
    (style: MobileControlStyle) => {
      haptic(12);
      setControlStyle(style);
      if (style === 'tilt' && !isTiltSteering && onToggleTiltSteering) {
        onToggleTiltSteering();
      } else if (style !== 'tilt' && isTiltSteering && onToggleTiltSteering) {
        onToggleTiltSteering();
      }
      // Clear any residual steering input when switching modes
      activeInputRef.current.left = false;
      activeInputRef.current.right = false;
      activeInputRef.current.analogSteer = 0;
    },
    [isTiltSteering, onToggleTiltSteering, activeInputRef]
  );

  // Multi-touch safe hold handler using Pointer Capture (prevents stuck inputs on iOS & Android)
  const makeHoldHandlers = useCallback(
    (
      key: 'forward' | 'backward' | 'left' | 'right' | 'handbrake' | 'nitro',
      vibrateMs = 10
    ) => ({
      onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        activeInputRef.current[key] = true;
        setPressedKey((prev) => ({ ...prev, [key]: true }));
        haptic(vibrateMs);
      },
      onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
        activeInputRef.current[key] = false;
        setPressedKey((prev) => ({ ...prev, [key]: false }));
      },
      onPointerCancel: (e: React.PointerEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        activeInputRef.current[key] = false;
        setPressedKey((prev) => ({ ...prev, [key]: false }));
      },
      onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    }),
    [activeInputRef]
  );

  const leftHold = makeHoldHandlers('left', 8);
  const rightHold = makeHoldHandlers('right', 8);
  const gasHold = makeHoldHandlers('forward', 12);
  const brakeHold = makeHoldHandlers('backward', 10);
  const driftHold = makeHoldHandlers('handbrake', 14);
  const nitroHold = makeHoldHandlers('nitro', 16);

  // Minimal Cinema Mode
  if (cleanMode) {
    return (
      <div className="absolute inset-0 pointer-events-none flex flex-col justify-between app-safe-pad select-none z-10">
        <header className="w-full flex items-center justify-between gap-2 pointer-events-auto">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/55 backdrop-blur-xl border border-white/10 text-xs text-white">
            <span className="font-bold tracking-wide text-rose-400 font-display whitespace-nowrap">
              Apex Nepal
            </span>
            <span className="text-white/25" aria-hidden="true">·</span>
            <span className="text-slate-200 truncate max-w-[140px] sm:max-w-[220px]">
              {stats.district}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <PWAInstallButton variant="compact" />
            <button
              type="button"
              onClick={() => setCleanMode(false)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-black/65 hover:bg-black/85 backdrop-blur-xl border border-white/15 text-slate-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Show HUD</span>
            </button>
          </div>
        </header>

        <div className="flex items-end justify-between gap-3 pointer-events-auto pb-safe">
          <div className="flex items-baseline gap-2 px-4 py-2 rounded-2xl bg-black/55 backdrop-blur-xl border border-white/10 font-mono tabular-nums">
            <span className="text-3xl sm:text-4xl font-black text-white">
              {Math.round(stats.speedKmh)}
            </span>
            <span className="text-xs text-rose-400 font-bold">km/h</span>
            <span className="text-white/20">|</span>
            <span className="text-xs font-bold text-amber-300">
              G{stats.gear === 0 ? 'R' : stats.gear}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between app-safe-pad sm:p-4 select-none z-10 overflow-hidden">
      {/* Contextual Combat HUD (Only shown On Foot or during Drive-By Aim) */}
      <CombatHudOverlay
        health={stats.health}
        armor={stats.armor || 100}
        activeWeaponId={stats.activeWeaponId || 'pistol'}
        ammoInMag={stats.ammoInMag ?? 15}
        reserveAmmo={stats.reserveAmmo ?? 90}
        isAiming={!!stats.isAiming}
        hitMarkerActive={!!stats.hitMarkerActive}
        isInsideCar={stats.playerMode === 'driving'}
        isMobileDevice={isMobileDevice}
        onFireTouchStart={onFireTouchStart || (() => {})}
        onFireTouchEnd={onFireTouchEnd || (() => {})}
        onToggleAim={onToggleAim || (() => {})}
        onCycleWeapon={onCycleWeapon || (() => {})}
        onReload={onReload || (() => {})}
      />

      {/* Screen Speed Trap Flash */}
      {screenFlash && (
        <div className="absolute inset-0 z-30 bg-white/35 pointer-events-none transition-opacity duration-200" />
      )}

      {/* High-Speed Radial Wind Lines & Edge Speed-Warp Overlay */}
      {(stats.speedKmh > 165 || stats.isBoosting || stats.isDrafting || stats.boostPadActive) &&
        !stats.isBeastMode && (
          <div
            className="absolute inset-0 pointer-events-none z-10 overflow-hidden transition-opacity duration-200"
            style={{
              opacity: Math.min(
                0.78,
                stats.boostPadActive
                  ? 0.72
                  : stats.isBoosting
                  ? 0.62
                  : stats.isDrafting
                  ? 0.52
                  : Math.max(0.15, (stats.speedKmh - 165) / 145)
              ),
            }}
          >
            {/* Radial edge glow */}
            <div
              className="w-full h-full mix-blend-screen"
              style={{
                background: `radial-gradient(ellipse at center, transparent 58%, ${
                  stats.boostPadActive
                    ? 'rgba(56, 189, 248, 0.55)'
                    : stats.isDrafting
                    ? 'rgba(34, 211, 238, 0.42)'
                    : stats.isBoosting
                    ? 'rgba(244, 63, 94, 0.48)'
                    : 'rgba(251, 191, 36, 0.24)'
                } 100%)`,
              }}
            />
            {/* Crisp Perimeter Speed Streaks (leaves central 75% viewport 100% clear) */}
            <svg
              viewBox="0 0 1000 600"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              {[
                { x1: 0, y1: 60, x2: 145, y2: 135 },
                { x1: 0, y1: 185, x2: 120, y2: 225 },
                { x1: 0, y1: 395, x2: 125, y2: 365 },
                { x1: 0, y1: 530, x2: 155, y2: 455 },
                { x1: 1000, y1: 65, x2: 855, y2: 140 },
                { x1: 1000, y1: 195, x2: 880, y2: 230 },
                { x1: 1000, y1: 405, x2: 875, y2: 370 },
                { x1: 1000, y1: 535, x2: 845, y2: 460 },
                { x1: 210, y1: 0, x2: 280, y2: 78 },
                { x1: 790, y1: 0, x2: 720, y2: 78 },
                { x1: 220, y1: 600, x2: 285, y2: 520 },
                { x1: 780, y1: 600, x2: 715, y2: 520 },
              ].map((line, idx) => (
                <line
                  key={idx}
                  x1={line.x1}
                  y1={line.y1}
                  x2={line.x2}
                  y2={line.y2}
                  stroke={
                    stats.boostPadActive || stats.isDrafting
                      ? '#38bdf8'
                      : stats.isBoosting
                      ? '#fbbf24'
                      : '#f8fafc'
                  }
                  strokeWidth={idx % 2 === 0 ? 2.6 : 1.5}
                  strokeLinecap="round"
                  strokeOpacity={0.55}
                />
              ))}
            </svg>
          </div>
        )}

      {/* BEAST MODE Edge Vignette */}
      {stats.isBeastMode && (
        <div className="absolute inset-0 pointer-events-none z-15 overflow-hidden mix-blend-screen opacity-75">
          <div
            className="w-full h-full"
            style={{
              background:
                'radial-gradient(ellipse at center, transparent 48%, rgba(245, 158, 11, 0.32) 76%, rgba(220, 20, 60, 0.72) 100%)',
            }}
          />
        </div>
      )}

      {/* =====================================================================
          TOP APP BAR — Mobile Native Compact Bar + Clean Desktop App Header
         ===================================================================== */}
      <header
        aria-label="Game Controls"
        data-hud-interactive="true"
        className="w-full flex items-center justify-between gap-2 pointer-events-auto z-25"
      >
        {/* Left Zone: App Menu Button + Live District & Cash */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            id="hud-options-menu-btn"
            type="button"
            onClick={() => {
              haptic(8);
              setShowAppMenu(true);
            }}
            className="min-w-[44px] min-h-[44px] px-2.5 rounded-2xl bg-black/70 hover:bg-black/85 active:scale-95 backdrop-blur-xl border border-white/15 text-white flex items-center justify-center gap-1.5 shadow-lg transition-transform cursor-pointer shrink-0"
            aria-label="Open App Menu"
            title="Menu, Controls & Settings"
          >
            <Menu className="w-5 h-5" />
            <span className="hidden md:inline text-xs font-semibold">Menu</span>
          </button>

          <div className="flex flex-col justify-center px-3 py-1.5 rounded-2xl bg-black/65 backdrop-blur-xl border border-white/10 min-w-0 shadow-lg">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-white truncate">
              <span className="text-rose-400 font-display font-bold shrink-0">Apex Nepal</span>
              <span className="text-white/25 hidden xs:inline" aria-hidden="true">·</span>
              <span className="text-slate-200 truncate hidden xs:inline max-w-[115px] sm:max-w-[180px]">
                {stats.district}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-slate-300">
              <span className="text-emerald-400 font-bold">
                Rs. {(stats.cash ?? 8500).toLocaleString()}
              </span>
              {stats.wantedLevel > 0 && (
                <>
                  <span className="text-white/25" aria-hidden="true">·</span>
                  <span className="text-rose-400 font-bold tracking-tight">
                    {'★'.repeat(stats.wantedLevel)}
                  </span>
                </>
              )}
              <span className="text-white/25 hidden sm:inline" aria-hidden="true">·</span>
              <span className="text-amber-300 font-semibold hidden sm:inline">
                {stats.score.toLocaleString()} PTS
              </span>
            </div>
          </div>
        </div>

        {/* Center Zone: COD Top Compass Tape (Desktop XL) */}
        <div className="hidden xl:flex shrink-0 -my-1">
          <CodTopCompass
            playerHeading={stats.playerPos.heading}
            playerX={stats.playerPos.x}
            playerZ={stats.playerPos.z}
            district={stats.district}
            raceActive={stats.raceActive}
            raceCheckpoint={stats.raceCheckpoint}
            totalCheckpoints={stats.totalCheckpoints}
          />
        </div>

        {/* Right Zone: Essential Quick Actions + In-App Install Button */}
        <nav aria-label="Quick Actions" className="flex items-center gap-1.5 shrink-0">
          {/* Desktop Quick Actions */}
          {onOpenMissions && (
            <button
              id="hud-missions-btn"
              type="button"
              onClick={onOpenMissions}
              className={`hidden md:flex min-h-[40px] px-3 py-1.5 rounded-xl backdrop-blur-xl border text-xs font-semibold items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                stats.activeMission
                  ? 'bg-amber-500/25 border-amber-400/60 text-amber-200'
                  : 'bg-black/65 hover:bg-black/85 border-white/15 text-slate-100'
              }`}
              title="Missions [M]"
            >
              <Target className="w-3.5 h-3.5 text-amber-400" />
              <span>Missions</span>
            </button>
          )}

          {onOpenLeaderboard && (
            <button
              id="hud-leaderboard-btn"
              type="button"
              onClick={onOpenLeaderboard}
              className={`hidden md:flex min-h-[40px] px-3 py-1.5 rounded-xl backdrop-blur-xl border text-xs font-semibold items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                hasUnreadRecord
                  ? `${recordTheme.cardGlowClass} ${recordTheme.accentText}`
                  : 'bg-black/65 hover:bg-black/85 border-white/15 text-slate-100'
              }`}
              title="Leaderboard [L]"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>Ranks</span>
            </button>
          )}

          {(onOpenSettings || onOpenSpecs) && (
            <button
              id="hud-settings-btn"
              type="button"
              onClick={onOpenSettings || onOpenSpecs}
              className="hidden lg:flex min-h-[40px] px-3 py-1.5 rounded-xl bg-black/65 hover:bg-black/85 backdrop-blur-xl border border-white/15 text-slate-100 text-xs font-semibold items-center gap-1.5 cursor-pointer whitespace-nowrap"
              title="Garage & Tuning [O]"
            >
              <Sliders className="w-3.5 h-3.5 text-rose-400" />
              <span>Garage</span>
            </button>
          )}

          {/* Day / Sunset / Night Toggle */}
          <button
            id="hud-time-toggle-btn"
            type="button"
            onClick={() => {
              haptic(8);
              onToggleTimeOfDay();
            }}
            className="hidden sm:flex min-w-[40px] min-h-[40px] px-2.5 rounded-xl bg-black/65 hover:bg-black/85 backdrop-blur-xl border border-white/15 text-slate-100 text-xs font-semibold items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            title="Toggle Himalayan Day / Golden Hour / Kathmandu Night [T]"
            aria-label="Toggle Time of Day"
          >
            {timeOfDay === 'daylight' ? (
              <Sun className="w-4 h-4 text-amber-300" />
            ) : timeOfDay === 'sunset' ? (
              <Sun className="w-4 h-4 text-orange-400" />
            ) : (
              <Moon className="w-4 h-4 text-sky-300" />
            )}
            <span className="hidden lg:inline">
              {timeOfDay === 'daylight' ? 'Day' : timeOfDay === 'sunset' ? 'Sunset' : 'Night'}
            </span>
          </button>

          {/* Mobile Quick Mini-Map Toggle */}
          <button
            type="button"
            onClick={() => {
              haptic(8);
              setShowMobileMap((prev) => !prev);
            }}
            className={`md:hidden min-w-[44px] min-h-[44px] rounded-2xl backdrop-blur-xl border flex items-center justify-center shadow-lg active:scale-95 transition-all cursor-pointer ${
              showMobileMap
                ? 'bg-rose-600/80 border-rose-300 text-white'
                : 'bg-black/70 border-white/15 text-slate-200'
            }`}
            aria-label="Toggle Radar Map"
            title="Toggle Radar Map"
          >
            <Map className="w-4 h-4" />
          </button>

          {/* Politician VS Race Mode Quick Button */}
          {onOpenVsRace && (
            <button
              id="hud-vs-race-btn"
              type="button"
              onClick={() => {
                haptic(12);
                onOpenVsRace();
              }}
              className={`min-w-[44px] min-h-[44px] md:min-h-[40px] px-2.5 rounded-2xl md:rounded-xl backdrop-blur-xl border flex items-center justify-center gap-1.5 text-xs font-extrabold shadow-lg active:scale-95 transition-all cursor-pointer whitespace-nowrap ${
                stats.vsRace?.active
                  ? 'bg-gradient-to-r from-amber-500/85 to-rose-600/85 border-amber-300 text-white'
                  : 'bg-gradient-to-r from-amber-500/25 to-rose-500/25 hover:from-amber-500/40 hover:to-rose-500/40 border-amber-400/60 text-amber-200'
              }`}
              title="Politician VS Race (Y. S. Jagan vs. Chandrababu & Nepali Leaders) [ J ]"
              aria-label="Politician VS Race"
            >
              <Swords className="w-4 h-4 text-amber-300 shrink-0" />
              <span>
                {stats.vsRace?.active
                  ? `VS #${stats.vsRace.playerPosition}/${stats.vsRace.totalRacers}`
                  : 'VS Race'}
              </span>
            </button>
          )}

          {/* Nepali Characters Selector Quick Button */}
          {onOpenCharacters && (
            <button
              id="hud-characters-btn"
              type="button"
              onClick={() => {
                haptic(10);
                onOpenCharacters();
              }}
              className="min-w-[44px] min-h-[44px] md:min-h-[40px] px-2 rounded-2xl md:rounded-xl bg-black/70 hover:bg-black/85 backdrop-blur-xl border border-amber-400/45 text-amber-200 flex items-center justify-center gap-1.5 text-xs font-semibold shadow-lg active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              title="Choose Politician / Character"
              aria-label="Choose Politician / Character"
            >
              <img
                src={getPoliticianPortraitDataUrl(activeCharacter.id, 64)}
                alt={activeCharacter.shortName}
                className="w-6 h-6 rounded-full object-cover border border-amber-300/70 shrink-0"
                draggable={false}
              />
              <span className="hidden sm:inline max-w-[95px] truncate">
                {activeCharacter.shortName}
              </span>
            </button>
          )}

          {/* Enter / Exit Vehicle Quick Button */}
          {onToggleVehicleEntry && (
            <button
              id="hud-enter-exit-car-btn"
              type="button"
              onClick={() => {
                haptic(12);
                onToggleVehicleEntry();
              }}
              className={`min-w-[44px] min-h-[44px] md:min-h-[40px] px-2.5 rounded-2xl md:rounded-xl backdrop-blur-xl border flex items-center justify-center gap-1.5 text-xs font-semibold shadow-lg active:scale-95 transition-all cursor-pointer whitespace-nowrap ${
                stats.playerMode === 'onfoot'
                  ? 'bg-emerald-600/85 border-emerald-300 text-white'
                  : 'bg-black/70 hover:bg-black/85 border-white/15 text-slate-100'
              }`}
              title={stats.playerMode === 'driving' ? 'Exit Car [E]' : 'Enter Car [E]'}
              aria-label={stats.playerMode === 'driving' ? 'Exit Car' : 'Enter Car'}
            >
              {stats.playerMode === 'driving' ? (
                <User className="w-4 h-4 text-slate-200" />
              ) : (
                <Car className="w-4 h-4 text-white" />
              )}
              <span className="hidden sm:inline">
                {stats.playerMode === 'driving' ? 'On Foot' : 'Drive'}
              </span>
            </button>
          )}

          {/* Camera Toggle */}
          <button
            id="hud-camera-toggle-btn"
            type="button"
            onClick={() => {
              haptic(8);
              onToggleCamera();
            }}
            className="min-w-[44px] min-h-[44px] md:min-h-[40px] px-2.5 rounded-2xl md:rounded-xl bg-black/70 hover:bg-black/85 backdrop-blur-xl border border-white/15 text-slate-200 flex items-center justify-center gap-1.5 shadow-lg active:scale-95 transition-all cursor-pointer"
            title="Switch Camera [C]"
            aria-label="Switch Camera"
          >
            <Camera className="w-4 h-4 text-sky-300" />
            <span className="hidden xl:inline capitalize text-xs font-medium">
              {stats.cameraMode}
            </span>
          </button>

          {/* In-App PWA Install Button (Auto-hides once installed in standalone mode) */}
          <PWAInstallButton variant="compact" className="hidden xs:inline-flex" />

          {/* Audio Mute */}
          <button
            id="hud-mute-btn"
            type="button"
            onClick={() => {
              haptic(8);
              onToggleMute();
            }}
            className="hidden sm:flex min-w-[40px] min-h-[40px] rounded-xl bg-black/70 hover:bg-black/85 backdrop-blur-xl border border-white/15 text-slate-200 items-center justify-center shadow-lg active:scale-95 cursor-pointer"
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            aria-label={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-rose-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-emerald-400" />
            )}
          </button>

          {/* Desktop Clean HUD */}
          <button
            id="hud-clean-view-btn"
            type="button"
            onClick={() => setCleanMode(true)}
            className="hidden lg:flex min-w-[40px] min-h-[40px] rounded-xl bg-black/70 hover:bg-black/85 backdrop-blur-xl border border-white/15 text-slate-300 hover:text-white items-center justify-center cursor-pointer"
            title="Minimal Cockpit View"
            aria-label="Minimal Cockpit View"
          >
            <Eye className="w-4 h-4" />
          </button>

          {/* Fullscreen Toggle */}
          {onToggleMaximize && (
            <button
              id="hud-maximize-btn"
              type="button"
              onClick={onToggleMaximize}
              className="hidden md:flex min-w-[40px] min-h-[40px] rounded-xl bg-black/70 hover:bg-black/85 backdrop-blur-xl border border-white/15 text-slate-300 hover:text-white items-center justify-center cursor-pointer"
              title={isMaximized ? 'Exit Fullscreen' : 'Fullscreen'}
              aria-label="Toggle Fullscreen"
            >
              {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          )}
        </nav>
      </header>

      {/* =====================================================================
          MIDDLE OVERLAYS: Mission Banner, Repair Prompt, Stunt Alerts, Mobile Map
         ===================================================================== */}
      <div className="flex-1 relative flex flex-col justify-between pointer-events-none py-1.5">
        {/* Top-Center Live Politician VS Grand Prix Telemetry Banner */}
        {stats.vsRace?.active ? (
          <div className="self-center pointer-events-auto mb-1.5 z-30 max-w-[96vw]">
            {(() => {
              const vs = stats.vsRace!;
              const playerEntry =
                vs.standings.find((s) => s.isPlayer) || vs.standings[0];
              const rivalEntry =
                vs.standings.find((s) => !s.isPlayer) || vs.standings[1] || vs.standings[0];
              const isLeading = vs.playerPosition === 1;
              return (
                <div className="flex flex-col items-center gap-1.5">
                  <div className="flex flex-col gap-1.5 px-3.5 py-2 rounded-2xl bg-[#070a12]/90 border border-amber-400/55 shadow-[0_12px_35px_rgba(0,0,0,0.85)] text-xs">
                    {/* Top Row: Position, Portraits, Gap & Lap */}
                    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                      <span
                        className={`px-2 py-0.5 rounded-lg font-black font-display tracking-wider uppercase ${
                          isLeading
                            ? 'bg-amber-400 text-black'
                            : 'bg-rose-500/30 border border-rose-400/50 text-rose-200'
                        }`}
                      >
                        {vs.playerPosition === 1
                          ? '1ST PLACE'
                          : vs.playerPosition === 2
                          ? '2ND PLACE'
                          : `#${vs.playerPosition} PLACE`}
                      </span>

                      <div className="flex items-center gap-1.5 font-bold text-white">
                        {playerEntry?.characterId && (
                          <img
                            src={getPoliticianPortraitDataUrl(playerEntry.characterId, 64)}
                            alt={playerEntry.shortName}
                            className="w-6 h-6 rounded-full object-cover border border-emerald-400 shrink-0"
                            draggable={false}
                          />
                        )}
                        <span className="truncate max-w-[100px] sm:max-w-[135px]">
                          {playerEntry?.shortName}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-[10px] font-black text-amber-300">
                          VS
                        </span>
                        {rivalEntry?.characterId && (
                          <img
                            src={getPoliticianPortraitDataUrl(rivalEntry.characterId, 64)}
                            alt={rivalEntry.shortName}
                            className="w-6 h-6 rounded-full object-cover border border-amber-400 shrink-0"
                            draggable={false}
                          />
                        )}
                        <span className="truncate max-w-[100px] sm:max-w-[135px] text-amber-200">
                          {rivalEntry?.shortName}
                        </span>
                      </div>

                      <span className="text-white/20 hidden xs:inline">|</span>

                      <span
                        className={`font-mono tabular-nums font-extrabold text-[11px] ${
                          (playerEntry?.gapMeters ?? 0) >= 0
                            ? 'text-emerald-300'
                            : 'text-rose-300'
                        }`}
                      >
                        {(playerEntry?.gapMeters ?? 0) >= 0
                          ? `+${playerEntry?.gapMeters ?? 0}m AHEAD`
                          : `${playerEntry?.gapMeters ?? 0}m BEHIND`}
                      </span>

                      <span className="text-white/20">|</span>

                      <span className="font-mono tabular-nums font-bold text-sky-300 text-[11px]">
                        LAP {playerEntry?.lap ?? 1}/{vs.totalLaps} · GATE{' '}
                        {(playerEntry?.checkpointIdx ?? 0) + 1}/{stats.totalCheckpoints}
                        {typeof vs.nextGateDistMeters === 'number' && vs.nextGateDistMeters > 0
                          ? ` (${vs.nextGateDistMeters}m)`
                          : ''}
                      </span>

                      {onOpenVsRace && (
                        <button
                          type="button"
                          onClick={onOpenVsRace}
                          className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-slate-200 cursor-pointer"
                        >
                          Standings
                        </button>
                      )}
                    </div>

                    {/* Live Horizontal Grand Prix Portrait Progress Strip (0% -> 100%) */}
                    <div className="flex items-center gap-2 pt-0.5">
                      <span className="text-[9px] font-mono font-bold text-slate-400">START</span>
                      <div className="relative flex-1 h-2 rounded-full bg-white/10 overflow-visible">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-400 transition-all duration-150"
                          style={{ width: `${Math.min(100, Math.max(2, playerEntry?.progressPct ?? 0))}%` }}
                        />
                        {vs.standings.map((racer) => (
                          <img
                            key={racer.characterId}
                            src={getPoliticianPortraitDataUrl(racer.characterId, 40)}
                            alt={racer.shortName}
                            draggable={false}
                            className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 rounded-full object-cover shadow-md transition-all duration-150 ${
                              racer.isPlayer
                                ? 'w-5 h-5 border-2 border-emerald-300 z-20'
                                : 'w-4 h-4 border border-amber-300 z-10'
                            }`}
                            style={{
                              left: `${Math.min(98, Math.max(2, racer.progressPct ?? 0))}%`,
                            }}
                          />
                        ))}
                      </div>
                      <span className="text-[9px] font-mono font-bold text-amber-300">FINISH</span>
                    </div>
                  </div>

                  {/* Live Aerodynamic Slipstream Drafting Callout */}
                  {vs.isDrafting && (
                    <div className="px-3 py-1 rounded-xl bg-sky-500/85 border border-sky-200 text-black font-black text-[10px] tracking-wider uppercase shadow-[0_0_20px_rgba(56,189,248,0.6)]">
                      SLIPSTREAM DRAFTING {vs.draftingTargetName ? `BEHIND ${vs.draftingTargetName.toUpperCase()}` : ''} · +14% SPEED &amp; +NITRO
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        ) : (
          !stats.activeBuilding &&
          onStartVsRace && (
            <div className="self-center pointer-events-auto mb-1.5 z-30 max-w-[96vw]">
              <div className="flex flex-wrap items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-2xl bg-[#070a12]/85 backdrop-blur-xl border border-amber-400/45 shadow-[0_8px_24px_rgba(0,0,0,0.75)] text-[11px]">
                <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/40 text-amber-300 font-black tracking-wider uppercase text-[9px] flex items-center gap-1">
                  <Swords className="w-3 h-3" />
                  PLAYABLE VS:
                </span>

                {/* 1-Tap Playable Matchup: Y. S. Jagan vs. Chandrababu */}
                <button
                  type="button"
                  onClick={() => {
                    haptic(15);
                    onStartVsRace('ys_jagan', ['chandrababu_naidu'], 2);
                  }}
                  className="px-2 py-1 rounded-xl bg-gradient-to-r from-sky-500/25 to-amber-500/25 hover:from-sky-500/45 hover:to-amber-500/45 border border-amber-300/60 text-white font-bold flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                  title="Play Y. S. Jagan vs. N. Chandrababu Naidu"
                >
                  <img
                    src={getPoliticianPortraitDataUrl('ys_jagan', 48)}
                    alt="Jagan"
                    className="w-5 h-5 rounded-full border border-sky-300 object-cover"
                    draggable={false}
                  />
                  <span>Jagan</span>
                  <span className="text-amber-300 font-black text-[9px]">VS</span>
                  <img
                    src={getPoliticianPortraitDataUrl('chandrababu_naidu', 48)}
                    alt="Chandrababu"
                    className="w-5 h-5 rounded-full border border-amber-300 object-cover"
                    draggable={false}
                  />
                  <span>Chandrababu</span>
                </button>

                {/* 1-Tap Playable Matchup: Balen Shah vs. KP Oli */}
                <button
                  type="button"
                  onClick={() => {
                    haptic(15);
                    onStartVsRace('balen_shah', ['kp_oli'], 2);
                  }}
                  className="px-2 py-1 rounded-xl bg-white/5 hover:bg-white/15 border border-white/20 text-slate-100 font-bold flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                  title="Play Balen Shah vs. KP Sharma Oli"
                >
                  <img
                    src={getPoliticianPortraitDataUrl('balen_shah', 48)}
                    alt="Balen"
                    className="w-5 h-5 rounded-full border border-rose-400 object-cover"
                    draggable={false}
                  />
                  <span>Balen</span>
                  <span className="text-amber-300 font-black text-[9px]">VS</span>
                  <img
                    src={getPoliticianPortraitDataUrl('kp_oli', 48)}
                    alt="KP Oli"
                    className="w-5 h-5 rounded-full border border-red-400 object-cover"
                    draggable={false}
                  />
                  <span>KP Oli</span>
                </button>

                {/* 1-Tap Playable Matchup: KP Oli vs. Prachanda */}
                <button
                  type="button"
                  onClick={() => {
                    haptic(15);
                    onStartVsRace('kp_oli', ['prachanda'], 2);
                  }}
                  className="hidden sm:flex px-2 py-1 rounded-xl bg-white/5 hover:bg-white/15 border border-white/20 text-slate-100 font-bold items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                  title="Play KP Sharma Oli vs. Prachanda"
                >
                  <img
                    src={getPoliticianPortraitDataUrl('kp_oli', 48)}
                    alt="KP Oli"
                    className="w-5 h-5 rounded-full border border-red-400 object-cover"
                    draggable={false}
                  />
                  <span>KP Oli</span>
                  <span className="text-amber-300 font-black text-[9px]">VS</span>
                  <img
                    src={getPoliticianPortraitDataUrl('prachanda', 48)}
                    alt="Prachanda"
                    className="w-5 h-5 rounded-full border border-rose-500 object-cover"
                    draggable={false}
                  />
                  <span>Prachanda</span>
                </button>

                {/* Open Full 15-Politician Matchup Picker */}
                {onOpenVsRace && (
                  <button
                    type="button"
                    onClick={() => {
                      haptic(12);
                      onOpenVsRace();
                    }}
                    className="px-2.5 py-1 rounded-xl bg-amber-500/85 hover:bg-amber-400 text-black font-extrabold text-[10px] active:scale-95 transition-all cursor-pointer"
                  >
                    Pick Any VS
                  </button>
                )}
              </div>
            </div>
          )
        )}

        {/* Starting Grid 3-2-1-GO! Countdown Overlay */}
        {stats.vsRace?.active && stats.vsRace.countdown > 0 && (
          <div className="self-center pointer-events-none my-auto z-40 text-center">
            <div className="px-8 py-5 rounded-3xl bg-black/85 backdrop-blur-xl border-2 border-amber-400/70 shadow-[0_0_60px_rgba(245,158,11,0.45)]">
              <div className="text-[11px] font-black tracking-[0.25em] text-amber-300 uppercase">
                POLITICIAN GRAND PRIX · STARTING GRID
              </div>
              <div className="mt-1 text-6xl sm:text-7xl font-black font-display text-white drop-shadow-[0_4px_24px_rgba(245,158,11,0.65)]">
                {stats.vsRace.countdown}
              </div>
              <div className="mt-1 text-xs font-bold text-slate-300">
                Hold GAS [W] to launch on GO!
              </div>
            </div>
          </div>
        )}

        <div className="flex items-start justify-between gap-2">
          {/* Active Mission Banner */}
          {stats.activeMission ? (
            <aside
              aria-label="Active Mission"
              className="pointer-events-auto p-2.5 sm:p-3 rounded-2xl bg-black/80 backdrop-blur-xl border border-amber-400/50 shadow-xl flex items-center gap-2.5 max-w-[260px] sm:max-w-sm"
            >
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
                <Target className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-amber-300 truncate flex items-center gap-1.5">
                  <span className="truncate">{stats.activeMission.title}</span>
                  <span className="font-mono tabular-nums text-white shrink-0">
                    {Math.round(stats.activeMission.timeRemainingSec)}s
                  </span>
                </div>
                <div className="text-[11px] text-slate-200 truncate">
                  {stats.activeMission.targetPos.name}
                </div>
              </div>
            </aside>
          ) : (
            <div />
          )}

          {/* Expandable Mobile Mini-Map Radar (shown on tap so 3D road stays unobstructed by default) */}
          {showMobileMap && (
            <div className="md:hidden pointer-events-auto origin-top-right scale-[0.78]">
              <MiniMapRadar
                playerX={stats.playerPos.x}
                playerZ={stats.playerPos.z}
                playerHeading={stats.playerPos.heading}
                cubes={cubesState}
                currentCheckpointIndex={stats.raceCheckpoint - 1}
                raceActive={stats.raceActive}
                district={stats.district}
              />
            </div>
          )}

          {/* New Record Toast */}
          {showRecordToast && recentRecord && !showMobileMap && (
            <div
              key={recentRecord.id}
              className="pointer-events-auto animate-lb-toast-slide max-w-[260px] sm:max-w-xs"
            >
              <div
                className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-2xl bg-[#090c12]/90 backdrop-blur-xl border ${recordTheme.cardGlowClass}`}
              >
                <button
                  type="button"
                  onClick={onOpenLeaderboard}
                  className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                >
                  <Trophy className={`w-4 h-4 shrink-0 ${recordTheme.accentText}`} />
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold text-amber-300 truncate">
                      New Record · {recentRecord.categoryLabel}
                    </div>
                    <div className="text-sm font-black font-mono tabular-nums text-white">
                      {recentRecord.formattedValue}
                    </div>
                  </div>
                </button>
                {onDismissRecordToast && (
                  <button
                    type="button"
                    onClick={onDismissRecordToast}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                    aria-label="Dismiss notification"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Desktop Left-Edge Real-Time Vehicle Telemetry Sidebar [G] */}
        <div className="hidden md:block">
          <TelemetrySidebar
            speedKmh={stats.speedKmh}
            gear={stats.gear}
            rpm={stats.rpm}
            driftAngleDeg={stats.driftAngleDeg}
            lateralG={stats.lateralG}
            suspension={stats.suspension}
            isDrifting={stats.isDrifting}
            isBoosting={stats.isBoosting}
            airtime={stats.airtime}
          />
        </div>

        {/* Repair Shop Proximity Prompt */}
        {stats.isNearRepairShop && onRepairCar && (
          <div className="pointer-events-auto self-center px-3.5 py-2 rounded-2xl bg-amber-950/90 backdrop-blur-xl border border-amber-400 text-amber-100 text-xs shadow-2xl flex items-center gap-2.5">
            <Wrench className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="font-medium">Kathmandu Customs Garage</span>
            <button
              type="button"
              onClick={onRepairCar}
              className="min-h-[36px] px-3 py-1 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold cursor-pointer"
            >
              Repair
            </button>
          </div>
        )}

        {/* Indoor Building Visit Bar (Shown when exploring inside any Nepal landmark or city building) */}
        {stats.activeBuilding && onExitBuilding && (
          <div className="pointer-events-auto self-center px-3.5 py-2.5 rounded-2xl bg-[#0b101b]/90 backdrop-blur-xl border border-amber-400/70 text-white text-xs sm:text-sm shadow-2xl flex items-center gap-3 max-w-[92vw]">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/45 flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4 text-amber-300" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-amber-200 truncate">
                {stats.activeBuilding.name}
              </div>
              <div className="text-[11px] text-slate-300 truncate">
                {stats.activeBuilding.subtitle}
              </div>
            </div>
            <button
              id="hud-exit-building-btn"
              type="button"
              onClick={() => {
                haptic(12);
                onExitBuilding();
              }}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center gap-1.5 shrink-0 cursor-pointer active:scale-95 transition-transform"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit Street</span>
            </button>
          </div>
        )}

        {/* Proximity Inside-Building NPC Leader or Activity Hotspot Prompt */}
        {stats.activeBuilding &&
          stats.nearInteriorHotspot &&
          !stats.activeDialogue &&
          onInteractHotspot && (
            <div className="pointer-events-auto self-center px-3.5 py-2.5 rounded-2xl bg-[#0c1322]/95 backdrop-blur-xl border border-sky-400/75 text-white text-xs sm:text-sm shadow-2xl flex items-center gap-3 max-w-[92vw]">
              <div className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-400/50 flex items-center justify-center shrink-0">
                <MessageSquare className="w-4 h-4 text-sky-300" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold text-white truncate">
                  {stats.nearInteriorHotspot.title}
                </div>
                <div className="text-[11px] text-sky-200/85 truncate">
                  {stats.nearInteriorHotspot.subtitle}
                </div>
              </div>
              <button
                id="hud-interact-hotspot-btn"
                type="button"
                onClick={() => {
                  haptic(12);
                  onInteractHotspot(stats.nearInteriorHotspot || undefined);
                }}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-black font-bold text-xs flex items-center gap-1.5 shrink-0 cursor-pointer active:scale-95 transition-transform"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{stats.nearInteriorHotspot.actionLabel} [G]</span>
              </button>
            </div>
          )}

        {/* Interactive Nepali Political Leader / Landmark Dialogue Card */}
        {stats.activeDialogue && (
          <div className="pointer-events-auto self-center w-full max-w-md mx-4 p-4 rounded-2xl bg-[#0b101b]/95 backdrop-blur-xl border border-amber-400/80 shadow-2xl space-y-3 z-30">
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4 text-amber-300" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white truncate">
                    {stats.activeDialogue.title}
                  </div>
                  <div className="text-[11px] text-amber-300 truncate">
                    {stats.activeDialogue.subtitle}
                  </div>
                </div>
              </div>
              {onDismissDialogue && (
                <button
                  type="button"
                  onClick={onDismissDialogue}
                  className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white cursor-pointer"
                  aria-label="Close Dialogue"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <p className="text-xs sm:text-sm text-slate-100 leading-relaxed bg-white/5 border border-white/10 rounded-xl p-3">
              “{stats.activeDialogue.dialogueQuote}”
            </p>

            <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
              <span className="text-[11px] font-bold text-emerald-300 font-mono">
                +Rs. {(stats.activeDialogue.rewardCash ?? 1000).toLocaleString()} NPR • +
                {(stats.activeDialogue.rewardScore ?? 1000).toLocaleString()} Score
              </span>

              <div className="flex items-center gap-2 ml-auto">
                {stats.activeDialogue.characterId &&
                  onSelectCharacter &&
                  stats.activeDialogue.characterId !== selectedCharacterId && (
                    <button
                      type="button"
                      onClick={() => {
                        haptic(14);
                        if (stats.activeDialogue?.characterId) {
                          onSelectCharacter(stats.activeDialogue.characterId);
                        }
                        onDismissDialogue?.();
                      }}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-xs cursor-pointer"
                    >
                      Play as {getCharacterProfile(stats.activeDialogue.characterId).shortName}
                    </button>
                  )}

                {onDismissDialogue && (
                  <button
                    type="button"
                    onClick={onDismissDialogue}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-xs cursor-pointer"
                  >
                    Continue
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Proximity Enter-Building Prompt (Works near any glowing doorway on foot or parked) */}
        {!stats.activeBuilding && stats.nearBuildingEntrance && onEnterBuilding && (
          <div className="pointer-events-auto self-center px-3.5 py-2.5 rounded-2xl bg-[#0c111d]/90 backdrop-blur-xl border border-amber-400/75 text-white text-xs sm:text-sm shadow-2xl flex items-center gap-3 max-w-[92vw]">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center shrink-0">
              <DoorOpen className="w-4 h-4 text-amber-300" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-white truncate">
                {stats.nearBuildingEntrance.name}
              </div>
              <div className="text-[11px] text-amber-200/85 truncate">
                {stats.nearBuildingEntrance.subtitle}
              </div>
            </div>
            <button
              id="hud-enter-building-btn"
              type="button"
              onClick={() => {
                haptic(12);
                if (stats.nearBuildingEntrance) {
                  onEnterBuilding(stats.nearBuildingEntrance, false);
                }
              }}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-xs flex items-center gap-1.5 shrink-0 cursor-pointer active:scale-95 transition-transform"
            >
              <DoorOpen className="w-3.5 h-3.5" />
              <span>Enter [F]</span>
            </button>
          </div>
        )}

        {/* Near Vehicle On-Foot Prompt */}
        {!stats.activeBuilding &&
          stats.nearVehiclePrompt &&
          stats.playerMode === 'onfoot' &&
          onToggleVehicleEntry && (
            <div className="pointer-events-auto self-center px-4 py-2.5 rounded-2xl bg-black/85 backdrop-blur-xl border border-emerald-400/70 text-white text-xs sm:text-sm shadow-2xl flex items-center gap-3">
              <Car className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>{stats.nearVehiclePrompt}</span>
              <button
                type="button"
                onClick={onToggleVehicleEntry}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs cursor-pointer"
              >
                Enter Car
              </button>
            </div>
          )}

        {/* Event / Stunt Toast Banner */}
        {eventAlert && (
          <div className="self-center pointer-events-none text-center my-auto z-25 px-4">
            <div className="bg-black/80 backdrop-blur-xl border border-white/15 px-4 py-2.5 rounded-2xl shadow-2xl">
              <div className={`text-sm sm:text-base font-black font-display tracking-wide ${eventAlert.color}`}>
                {eventAlert.title}
              </div>
              <div className="text-[11px] sm:text-xs text-slate-300 mt-0.5">{eventAlert.subtitle}</div>
            </div>
          </div>
        )}

        {/* Desktop Full Instrumentation Row (Hidden on mobile phones so 3D view stays wide open!) */}
        <div className="hidden md:flex w-full items-end justify-between gap-4 pointer-events-auto z-20 mt-auto">
          <div className="shrink-0 origin-bottom-left scale-90 lg:scale-100">
            <SpeedometerCluster
              speedKmh={stats.speedKmh}
              gear={stats.gear}
              distanceKm={stats.distanceKm}
              isBoosting={stats.isBoosting}
              isDrifting={stats.isDrifting}
              driftPoints={stats.driftPoints}
              airtime={stats.airtime}
            />
          </div>

          <div className="hidden lg:flex shrink-0">
            <TelemetryCenter
              score={stats.score}
              multiplier={stats.multiplier}
              nitroPercent={stats.nitroPercent}
              isBoosting={stats.isBoosting}
              cubesFound={stats.cubesFound}
              totalCubes={stats.totalCubes}
              raceActive={stats.raceActive}
              raceLapTime={stats.raceLapTime}
              raceCheckpoint={stats.raceCheckpoint}
              totalCheckpoints={stats.totalCheckpoints}
              health={stats.health}
              personalBests={personalBests}
              recentRecord={recentRecord}
              hasUnreadRecord={hasUnreadRecord}
              onOpenLeaderboard={onOpenLeaderboard}
            />
          </div>

          <div className="shrink-0 flex items-end origin-bottom-right scale-90 lg:scale-100">
            <MiniMapRadar
              playerX={stats.playerPos.x}
              playerZ={stats.playerPos.z}
              playerHeading={stats.playerPos.heading}
              cubes={cubesState}
              currentCheckpointIndex={stats.raceCheckpoint - 1}
              raceActive={stats.raceActive}
              district={stats.district}
            />
          </div>
        </div>
      </div>

      {/* =====================================================================
          MOBILE COMPACT TELEMETRY STRIP (Clean Speed + Gear + Nitro above thumb zone)
         ===================================================================== */}
      {stats.playerMode === 'driving' && (
        <div className="md:hidden self-center flex items-center gap-3 px-3.5 py-1.5 mb-2 rounded-2xl bg-black/65 backdrop-blur-xl border border-white/15 pointer-events-none font-mono tabular-nums shadow-lg">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-white leading-none">
              {Math.round(stats.speedKmh)}
            </span>
            <span className="text-[10px] font-bold text-rose-400">km/h</span>
          </div>
          <span className="text-white/20">|</span>
          <span className="text-xs font-black text-amber-300">
            {stats.gear === 0 ? 'R' : `G${stats.gear}`}
          </span>
          <span className="text-white/20">|</span>
          <div className="flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-sky-400" />
            <div className="w-14 h-2 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-400 to-rose-500 transition-all duration-100"
                style={{ width: `${Math.max(0, Math.min(100, stats.nitroPercent))}%` }}
              />
            </div>
          </div>
          {stats.isDrifting && (
            <>
              <span className="text-white/20">|</span>
              <span className="text-[11px] font-bold text-amber-300">
                DRIFT +{Math.round(stats.driftPoints)}
              </span>
            </>
          )}
        </div>
      )}

      {/* =====================================================================
          BOTTOM MULTI-TOUCH ERGONOMIC THUMB CONSOLE (Native Mobile Game Ergonomics)
         ===================================================================== */}
      <div
        data-hud-interactive="true"
        className="w-full flex items-end justify-between gap-2 pointer-events-auto z-30 pb-safe touch-none select-none"
      >
        {stats.playerMode === 'onfoot' ? (
          <>
            {/* On-Foot Left Thumb: 360° Virtual Analog Stick */}
            <div className="flex items-end gap-2">
              {onJoystickMove && onJoystickEnd ? (
                <VirtualJoystick
                  mode="onfoot"
                  onMove={onJoystickMove}
                  onEnd={onJoystickEnd}
                />
              ) : null}
            </div>

            {/* On-Foot Right Thumb: Run, Jump, Punch, Enter Car */}
            <div className="flex items-end gap-2">
              <button
                id="control-sprint-btn"
                type="button"
                {...nitroHold}
                className={`min-w-[56px] h-14 px-3 rounded-2xl backdrop-blur-xl border font-semibold text-xs flex flex-col items-center justify-center shadow-xl transition-transform touch-none select-none cursor-pointer ${
                  pressedKey.nitro
                    ? 'bg-sky-500 border-sky-200 text-white scale-95'
                    : 'bg-black/70 border-sky-400/50 text-sky-200'
                }`}
                aria-label="Sprint"
              >
                <Zap className="w-4 h-4" />
                <span className="text-[10px]">Run</span>
              </button>

              <button
                id="control-jump-btn"
                type="button"
                {...driftHold}
                className={`min-w-[56px] h-14 px-3 rounded-2xl backdrop-blur-xl border font-semibold text-xs flex flex-col items-center justify-center shadow-xl transition-transform touch-none select-none cursor-pointer ${
                  pressedKey.handbrake
                    ? 'bg-amber-500 border-amber-200 text-black scale-95'
                    : 'bg-black/70 border-amber-400/50 text-amber-200'
                }`}
                aria-label="Jump"
              >
                <ArrowUp className="w-4 h-4 stroke-[2.5]" />
                <span className="text-[10px]">Jump</span>
              </button>

              {onPunchAction && (
                <button
                  id="control-punch-btn"
                  type="button"
                  onClick={() => {
                    haptic(14);
                    onPunchAction();
                  }}
                  className="min-w-[52px] h-14 px-3 rounded-2xl bg-rose-600/75 active:bg-rose-500 border border-rose-300/60 text-white text-xs font-bold flex flex-col items-center justify-center shadow-xl active:scale-95 transition-transform cursor-pointer"
                  aria-label="Melee Strike"
                >
                  <span>Hit</span>
                </button>
              )}

              {stats.activeBuilding && onExitBuilding ? (
                <button
                  id="control-exit-building-btn"
                  type="button"
                  onClick={() => {
                    haptic(12);
                    onExitBuilding();
                  }}
                  className="min-w-[64px] h-14 px-3 rounded-2xl bg-emerald-500 border border-emerald-200 text-black font-bold text-xs flex flex-col items-center justify-center shadow-xl active:scale-95 transition-transform cursor-pointer"
                  aria-label="Exit Building"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="text-[10px]">Exit</span>
                </button>
              ) : (
                onToggleVehicleEntry && (
                  <button
                    id="control-enter-car-btn"
                    type="button"
                    onClick={() => {
                      haptic(12);
                      onToggleVehicleEntry();
                    }}
                    className={`min-w-[60px] h-14 px-3 rounded-2xl border font-bold text-xs flex flex-col items-center justify-center shadow-xl active:scale-95 transition-transform cursor-pointer ${
                      stats.nearVehiclePrompt
                        ? 'bg-emerald-500 border-emerald-200 text-black'
                        : 'bg-black/70 border-white/25 text-white'
                    }`}
                    aria-label="Enter Car"
                  >
                    <Car className="w-4 h-4" />
                    <span className="text-[10px]">Drive</span>
                  </button>
                )
              )}
            </div>
          </>
        ) : (
          <>
            {/* DRIVING LEFT THUMB ZONE: Touch Steering Pads / Analog Stick / Tilt Indicator */}
            <div className="flex items-end gap-2">
              {controlStyle === 'joystick' && onJoystickMove && onJoystickEnd ? (
                <VirtualJoystick
                  mode="driving"
                  onMove={onJoystickMove}
                  onEnd={onJoystickEnd}
                />
              ) : controlStyle === 'tilt' ? (
                <button
                  type="button"
                  onClick={() => handleSelectControlStyle('buttons')}
                  className="min-h-[56px] px-4 py-2.5 rounded-2xl bg-emerald-600/35 border border-emerald-400/70 backdrop-blur-xl text-emerald-100 flex items-center gap-2 text-xs font-semibold shadow-xl cursor-pointer active:scale-95"
                >
                  <Smartphone className="w-5 h-5 text-emerald-300" />
                  <div className="text-left leading-tight">
                    <div>Tilt Steer Active</div>
                    <div className="text-[10px] text-emerald-200/80">Tap to switch to pads</div>
                  </div>
                </button>
              ) : (
                <div className="flex items-end gap-2 sm:gap-2.5">
                  <button
                    id="control-steer-left-btn"
                    type="button"
                    {...leftHold}
                    className={`w-16 h-16 sm:w-18 sm:h-16 rounded-2xl backdrop-blur-xl border-2 flex flex-col items-center justify-center shadow-2xl transition-transform touch-none select-none cursor-pointer ${
                      pressedKey.left
                        ? 'bg-rose-600/85 border-rose-300 text-white scale-95'
                        : 'bg-black/65 border-white/20 text-white'
                    }`}
                    aria-label="Steer Left"
                  >
                    <ChevronLeft className="w-8 h-8 stroke-[2.75]" />
                  </button>

                  <button
                    id="control-steer-right-btn"
                    type="button"
                    {...rightHold}
                    className={`w-16 h-16 sm:w-18 sm:h-16 rounded-2xl backdrop-blur-xl border-2 flex flex-col items-center justify-center shadow-2xl transition-transform touch-none select-none cursor-pointer ${
                      pressedKey.right
                        ? 'bg-rose-600/85 border-rose-300 text-white scale-95'
                        : 'bg-black/65 border-white/20 text-white'
                    }`}
                    aria-label="Steer Right"
                  >
                    <ChevronRight className="w-8 h-8 stroke-[2.75]" />
                  </button>
                </div>
              )}

              {/* Quick Switch Between Sideways Steering Joystick & Left/Right Pads + Auto-Gas + Respawn */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectControlStyle(
                        controlStyle === 'joystick' ? 'buttons' : 'joystick'
                      )
                    }
                    className="h-9 px-2.5 rounded-xl bg-black/70 hover:bg-black/85 active:scale-95 border border-sky-400/45 text-sky-200 text-[10px] font-extrabold flex items-center justify-center gap-1 shadow-lg cursor-pointer whitespace-nowrap"
                    title="Switch between Sideways Joystick and Left/Right Buttons"
                  >
                    <Gamepad2 className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                    <span>{controlStyle === 'joystick' ? 'Pads' : 'Slide Stick'}</span>
                  </button>

                  {onToggleCruise && (
                    <button
                      type="button"
                      onClick={() => {
                        haptic(10);
                        onToggleCruise();
                      }}
                      className={`h-9 px-2.5 rounded-xl active:scale-95 border text-[10px] font-extrabold flex items-center justify-center gap-1 shadow-lg cursor-pointer whitespace-nowrap transition-colors ${
                        stats.isCruising
                          ? 'bg-emerald-500/85 border-emerald-200 text-black'
                          : 'bg-black/70 hover:bg-black/85 border-white/15 text-slate-300'
                      }`}
                      title="Toggle Auto-Gas Assist [V]"
                    >
                      <Zap className="w-3 h-3 shrink-0" />
                      <span>{stats.isCruising ? 'Auto Gas' : 'Manual'}</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    haptic(10);
                    onResetCar();
                  }}
                  className="hidden xs:flex h-9 px-2.5 rounded-xl bg-black/60 hover:bg-black/80 active:scale-95 border border-white/15 text-amber-300 text-[10px] font-bold items-center justify-center gap-1 shadow-lg cursor-pointer"
                  title="Respawn Car [R]"
                  aria-label="Respawn Car"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Car</span>
                </button>
              </div>
            </div>

            {/* DRIVING RIGHT THUMB ZONE: Ergonomic Stacked Power-Ups + Gas / Brake Pedals */}
            <div className="flex flex-col items-end gap-2">
              {/* Upper Action Row: Drift + Nitro + Beast */}
              <div className="flex items-center gap-2">
                {onToggleBeastMode && (
                  <button
                    id="hud-touch-beast-btn"
                    type="button"
                    onClick={() => {
                      haptic(20);
                      onToggleBeastMode();
                    }}
                    className={`min-w-[52px] h-11 px-2.5 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 shadow-xl active:scale-95 transition-all cursor-pointer ${
                      stats.isBeastMode
                        ? 'bg-gradient-to-r from-rose-600 to-amber-500 border-amber-200 text-white animate-pulse'
                        : (stats.beastEnergy || 0) >= 20
                        ? 'bg-amber-600/45 border-amber-400/60 text-amber-100'
                        : 'bg-black/60 border-white/10 text-slate-500 opacity-60'
                    }`}
                    aria-label="Beast Overdrive"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Beast</span>
                  </button>
                )}

                <button
                  id="control-drift-btn"
                  type="button"
                  {...driftHold}
                  className={`min-w-[58px] h-11 px-3 rounded-xl backdrop-blur-xl border text-[11px] font-bold flex items-center justify-center shadow-xl transition-transform touch-none select-none cursor-pointer ${
                    pressedKey.handbrake
                      ? 'bg-amber-500 border-amber-200 text-black scale-95'
                      : 'bg-amber-500/25 border-amber-400/55 text-amber-100'
                  }`}
                  aria-label="Handbrake Drift"
                >
                  Drift
                </button>

                <button
                  id="hud-boost-btn"
                  type="button"
                  {...nitroHold}
                  onClick={onQuickBoost}
                  className={`min-w-[60px] h-11 px-3 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 shadow-xl transition-transform touch-none select-none cursor-pointer ${
                    pressedKey.nitro
                      ? 'bg-sky-400 border-white text-black scale-95'
                      : 'bg-sky-600/80 border-sky-300/60 text-white'
                  }`}
                  aria-label="Nitro Boost"
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>Nitro</span>
                </button>
              </div>

              {/* Lower Pedal Row: Big BRAKE + Oversized GAS Pedal */}
              <div className="flex items-end gap-2 sm:gap-2.5">
                <button
                  id="control-brake-btn"
                  type="button"
                  {...brakeHold}
                  className={`w-16 h-16 sm:w-17 sm:h-16 rounded-2xl border-2 flex flex-col items-center justify-center shadow-2xl transition-transform touch-none select-none cursor-pointer ${
                    pressedKey.backward
                      ? 'bg-rose-600 border-rose-200 text-white scale-95'
                      : 'bg-rose-950/85 border-rose-500/65 text-rose-100'
                  }`}
                  aria-label="Brake or Reverse"
                >
                  <ChevronDown className="w-6 h-6 stroke-[2.5]" />
                  <span className="text-[10px] font-bold tracking-wide">Brake</span>
                </button>

                <button
                  id="control-gas-btn"
                  type="button"
                  {...gasHold}
                  className={`w-20 h-18 sm:w-20 sm:h-17 rounded-2xl border-2 flex flex-col items-center justify-center shadow-2xl transition-transform touch-none select-none cursor-pointer ${
                    pressedKey.forward
                      ? 'bg-emerald-400 border-white text-black scale-95'
                      : 'bg-gradient-to-t from-emerald-600 to-emerald-500 border-emerald-300/80 text-white'
                  }`}
                  aria-label="Gas Accelerate"
                >
                  <ChevronUp className="w-7 h-7 stroke-[3] -mb-0.5" />
                  <span className="text-xs font-black tracking-wide">GAS</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* =====================================================================
          NATIVE MOBILE APP MENU / PAUSE BOTTOM SHEET
         ===================================================================== */}
      {showAppMenu && (
        <div
          className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-md flex items-end sm:items-center justify-center pointer-events-auto"
          onClick={() => setShowAppMenu(false)}
        >
          <div
            className="w-full sm:max-w-md max-h-[86dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0c1018] border-t sm:border border-white/15 p-5 pb-safe shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Sheet Drag Handle */}
            <div className="w-10 h-1.5 bg-white/20 rounded-full mx-auto sm:hidden" />

            {/* App Header */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Apex Horizon: Nepal"
                  width={44}
                  height={44}
                  className="w-11 h-11 rounded-2xl border border-white/15 shadow-md"
                />
                <div>
                  <h2 className="text-base font-bold text-white font-display leading-tight">
                    Apex Horizon: Nepal
                  </h2>
                  <p className="text-xs text-slate-400">{stats.district}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAppMenu(false)}
                className="min-w-[44px] min-h-[44px] rounded-2xl bg-white/10 hover:bg-white/15 text-white flex items-center justify-center cursor-pointer"
                aria-label="Close Menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Install App Row (Auto-hidden once installed in standalone mode) */}
            <PWAInstallButton variant="menu-row" />

            {/* Mobile Control Mode Selector (Touch Pads / Thumbstick / Tilt Gyro) */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-400">Driving Controls</div>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-white/5 border border-white/10">
                {(
                  [
                    { id: 'buttons', label: 'Touch Pads', icon: Gamepad2 },
                    { id: 'joystick', label: 'Joystick', icon: Compass },
                    { id: 'tilt', label: 'Tilt Gyro', icon: Smartphone },
                  ] as const
                ).map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectControlStyle(id)}
                    className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-semibold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      controlStyle === id
                        ? 'bg-rose-600 text-white shadow'
                        : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Graphics Quality Selector (Low-End / Balanced / High-End / Ultra 4K) */}
            {onChangeQuality && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-400 flex items-center gap-1.5">
                    <Monitor className="w-3.5 h-3.5 text-rose-400" />
                    <span>Graphics Quality</span>
                  </span>
                  <span className="text-[11px] font-semibold text-amber-300">
                    {GRAPHICS_PRESETS[quality]?.tagline}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-white/5 border border-white/10">
                  {(['low', 'medium', 'high', 'ultra'] as GraphicQuality[]).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => {
                        haptic(10);
                        onChangeQuality(tier);
                      }}
                      className={`min-h-[42px] px-1.5 py-2 rounded-xl text-[11px] font-bold flex flex-col items-center justify-center transition-all cursor-pointer ${
                        quality === tier
                          ? 'bg-rose-600 text-white shadow'
                          : 'text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      <span>{GRAPHICS_PRESETS[tier].label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Primary Game Destinations Grid */}
            <div className="grid grid-cols-2 gap-2">
              {onOpenVsRace && (
                <button
                  type="button"
                  onClick={() => {
                    setShowAppMenu(false);
                    onOpenVsRace();
                  }}
                  className="col-span-2 min-h-[56px] px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500/25 via-rose-500/20 to-sky-500/20 hover:from-amber-500/35 hover:to-sky-500/30 border border-amber-400/60 text-left flex items-center justify-between gap-2.5 cursor-pointer shadow-lg"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Swords className="w-5 h-5 text-amber-300 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-black text-white truncate">
                        Politician VS Race · Y. S. Jagan vs. Chandrababu
                      </div>
                      <div className="text-[11px] text-amber-200/90 truncate">
                        Head-to-Head 3D Grand Prix · Balen, KP Oli, Prachanda &amp; more
                      </div>
                    </div>
                  </div>
                  <span className="px-2 py-1 rounded-lg bg-amber-400 text-black text-[10px] font-black uppercase shrink-0">
                    VS Race
                  </span>
                </button>
              )}

              {onOpenCharacters && (
                <button
                  type="button"
                  onClick={() => {
                    setShowAppMenu(false);
                    onOpenCharacters();
                  }}
                  className="col-span-2 min-h-[54px] px-3.5 py-2.5 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-left flex items-center justify-between gap-2.5 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Users className="w-5 h-5 text-amber-300 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        Politicians &amp; Drivers · {activeCharacter.name}
                      </div>
                      <div className="text-[11px] text-amber-200/80 truncate">
                        Switch Y. S. Jagan, Chandrababu, Balen, KP Oli &amp; more
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-amber-300 shrink-0">Change</span>
                </button>
              )}

              {(onOpenSettings || onOpenSpecs) && (
                <button
                  type="button"
                  onClick={() => {
                    setShowAppMenu(false);
                    (onOpenSettings || onOpenSpecs)?.();
                  }}
                  className="min-h-[52px] px-3.5 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-left flex items-center gap-2.5 cursor-pointer"
                >
                  <Sliders className="w-4 h-4 text-rose-400 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-white">Garage</div>
                    <div className="text-[11px] text-slate-400">Paint &amp; Tuning</div>
                  </div>
                </button>
              )}

              {onOpenMissions && (
                <button
                  type="button"
                  onClick={() => {
                    setShowAppMenu(false);
                    onOpenMissions();
                  }}
                  className="min-h-[52px] px-3.5 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-left flex items-center gap-2.5 cursor-pointer"
                >
                  <Target className="w-4 h-4 text-amber-400 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-white">Missions</div>
                    <div className="text-[11px] text-slate-400">Nepal Contracts</div>
                  </div>
                </button>
              )}

              {onOpenLeaderboard && (
                <button
                  type="button"
                  onClick={() => {
                    setShowAppMenu(false);
                    onOpenLeaderboard();
                  }}
                  className="min-h-[52px] px-3.5 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-left flex items-center gap-2.5 cursor-pointer"
                >
                  <Trophy className="w-4 h-4 text-amber-300 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-white">Leaderboard</div>
                    <div className="text-[11px] text-slate-400">Lap Records</div>
                  </div>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setShowAppMenu(false);
                  onStartCircuit();
                }}
                className="min-h-[52px] px-3.5 py-2.5 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-left flex items-center gap-2.5 cursor-pointer"
              >
                <Flag className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-emerald-200">Time Attack</div>
                  <div className="text-[11px] text-emerald-300/80">Start Circuit</div>
                </div>
              </button>
            </div>

            {/* Visit Nepal Landmarks & Walk-In Buildings */}
            {onEnterBuilding && landmarkBuildings.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-400 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-amber-400" />
                    <span>Visit Nepal Buildings (Walk Inside)</span>
                  </span>
                  <span className="text-[11px] text-amber-300 font-semibold">
                    All City Doors Open
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {landmarkBuildings.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        haptic(12);
                        setShowAppMenu(false);
                        onEnterBuilding(b, true);
                      }}
                      className={`min-h-[48px] px-3 py-2 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                        stats.activeBuilding?.id === b.id
                          ? 'bg-amber-500/25 border-amber-400 text-amber-100'
                          : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
                      }`}
                    >
                      <DoorOpen className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-white truncate">{b.name}</div>
                        <div className="text-[10px] text-slate-400 truncate">{b.district}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Environment & Vehicle Quick Toggles */}
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={onToggleTimeOfDay}
                className="w-full min-h-[46px] flex items-center justify-between px-3.5 py-2 rounded-2xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  {timeOfDay === 'daylight' ? (
                    <Sun className="w-4 h-4 text-amber-300" />
                  ) : timeOfDay === 'sunset' ? (
                    <Sun className="w-4 h-4 text-orange-400" />
                  ) : (
                    <Moon className="w-4 h-4 text-sky-300" />
                  )}
                  <span className="font-medium">Time of Day</span>
                </span>
                <span className="text-slate-300 font-semibold">
                  {timeOfDay === 'daylight'
                    ? 'Himalayan Day'
                    : timeOfDay === 'sunset'
                    ? 'Golden Hour Sunset'
                    : 'Kathmandu Night'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleWeather}
                className="w-full min-h-[46px] flex items-center justify-between px-3.5 py-2 rounded-2xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <CloudRain className="w-4 h-4 text-sky-400" />
                  <span className="font-medium">Weather</span>
                </span>
                <span className="capitalize text-slate-300 font-semibold">{stats.weather}</span>
              </button>

              <button
                type="button"
                onClick={onToggleTune}
                className="w-full min-h-[46px] flex items-center justify-between px-3.5 py-2 rounded-2xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Gauge className="w-4 h-4 text-amber-400" />
                  <span className="font-medium">Handling Spec</span>
                </span>
                <span className="capitalize text-slate-300 font-semibold">{stats.vehicleTune}</span>
              </button>

              <button
                type="button"
                onClick={onToggleRadio}
                className="w-full min-h-[46px] flex items-center justify-between px-3.5 py-2 rounded-2xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Radio className="w-4 h-4 text-rose-400" />
                  <span className="font-medium">Himalaya FM Radio</span>
                </span>
                <span className="text-slate-300 font-semibold truncate max-w-[130px]">
                  {stats.isRadioPlaying ? stats.radioStation : 'Off'}
                </span>
              </button>

              {onToggleCruise && (
                <button
                  type="button"
                  onClick={onToggleCruise}
                  className="w-full min-h-[46px] flex items-center justify-between px-3.5 py-2 rounded-2xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Zap className="w-4 h-4 text-emerald-400" />
                    <span className="font-medium">Auto-Cruise</span>
                  </span>
                  <span className={stats.isCruising ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                    {stats.isCruising ? 'On' : 'Off'}
                  </span>
                </button>
              )}

              <div className="grid grid-cols-3 gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onToggleMute();
                  }}
                  className="min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
                  <span>{isMuted ? 'Muted' : 'Sound'}</span>
                </button>

                {onHonkHorn && (
                  <button
                    type="button"
                    onClick={onHonkHorn}
                    className="min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Horn</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onResetCar();
                    setShowAppMenu(false);
                  }}
                  className="min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 text-xs font-medium text-amber-300 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Respawn</span>
                </button>
              </div>

              {onToggleRotateScreen && (
                <button
                  type="button"
                  onClick={() => {
                    onToggleRotateScreen();
                    setShowAppMenu(false);
                  }}
                  className="w-full min-h-[46px] flex items-center justify-between px-3.5 py-2 rounded-2xl bg-white/5 hover:bg-white/10 text-xs text-slate-200 cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Maximize2 className="w-4 h-4 text-sky-400" />
                    <span className="font-medium">Fullscreen Landscape</span>
                  </span>
                  <span className="text-sky-300 font-semibold">Enter</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowAppMenu(false)}
              className="w-full min-h-[48px] rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm transition-colors cursor-pointer"
            >
              Resume Driving
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
