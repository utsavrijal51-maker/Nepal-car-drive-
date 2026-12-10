import { useMemo } from 'react';
import { Flag, Zap, MapPin } from 'lucide-react';
import { CIRCUIT_CHECKPOINTS, SPEED_TRAPS } from '../openWorldMap';

interface CodTopCompassProps {
  playerHeading: number; // in radians
  playerX: number;
  playerZ: number;
  district?: string;
  raceActive?: boolean;
  raceCheckpoint?: number;
  totalCheckpoints?: number;
}

const CARDINALS: { [deg: number]: { label: string; isMajor: boolean; color?: string } } = {
  0: { label: 'N', isMajor: true, color: 'text-red-400 font-black' },
  45: { label: 'NE', isMajor: false, color: 'text-cyan-300 font-bold' },
  90: { label: 'E', isMajor: true, color: 'text-amber-300 font-black' },
  135: { label: 'SE', isMajor: false, color: 'text-cyan-300 font-bold' },
  180: { label: 'S', isMajor: true, color: 'text-amber-300 font-black' },
  225: { label: 'SW', isMajor: false, color: 'text-cyan-300 font-bold' },
  270: { label: 'W', isMajor: true, color: 'text-amber-300 font-black' },
  315: { label: 'NW', isMajor: false, color: 'text-cyan-300 font-bold' },
};

export function CodTopCompass({
  playerHeading,
  playerX,
  playerZ,
  district = 'Kathmandu Durbar & Thamel',
  raceActive = false,
  raceCheckpoint = 0,
  totalCheckpoints = 12,
}: CodTopCompassProps) {
  // Normalize player heading: 0° is North (+Z), 90° East (+X), 180° South (-Z), 270° West (-X)
  const headingDeg = useMemo(() => {
    const deg = (Math.round((playerHeading * 180) / Math.PI) % 360 + 360) % 360;
    return deg;
  }, [playerHeading]);

  // Cardinal direction text for current center heading
  const currentCardinal = useMemo(() => {
    if (headingDeg >= 338 || headingDeg < 23) return 'N';
    if (headingDeg >= 23 && headingDeg < 68) return 'NE';
    if (headingDeg >= 68 && headingDeg < 113) return 'E';
    if (headingDeg >= 113 && headingDeg < 158) return 'SE';
    if (headingDeg >= 158 && headingDeg < 203) return 'S';
    if (headingDeg >= 203 && headingDeg < 248) return 'SW';
    if (headingDeg >= 248 && headingDeg < 293) return 'W';
    return 'NW';
  }, [headingDeg]);

  // Tape geometry parameters
  const tapeWidth = 320; // Width in pixels of visible compass tape
  const halfWidth = tapeWidth / 2;
  const fovDegrees = 110; // Total angular horizontal field of view visible on the ribbon
  const halfFov = fovDegrees / 2;
  const pxPerDeg = tapeWidth / fovDegrees; // ~2.9 pixels per degree

  // Pre-calculate visible tick marks around current heading
  const visibleTicks = useMemo(() => {
    const ticks: {
      deg: number;
      x: number;
      isCardinal: boolean;
      cardinalLabel?: string;
      cardinalColor?: string;
      isDegreeNum: boolean;
      isMajorTick: boolean;
    }[] = [];

    // Check ticks every 5 degrees
    for (let d = 0; d < 360; d += 5) {
      // Calculate angular difference in range [-180, 180]
      const diff = ((d - headingDeg + 540) % 360) - 180;
      if (Math.abs(diff) <= halfFov + 8) {
        const x = halfWidth + diff * pxPerDeg;
        const cardinal = CARDINALS[d];
        const isMajor = d % 15 === 0;
        const isDegreeNum = isMajor && !cardinal;

        ticks.push({
          deg: d,
          x,
          isCardinal: !!cardinal,
          cardinalLabel: cardinal?.label,
          cardinalColor: cardinal?.color,
          isDegreeNum,
          isMajorTick: isMajor,
        });
      }
    }
    return ticks;
  }, [headingDeg, halfFov, halfWidth, pxPerDeg]);

  // Active Race Checkpoint Waypoint projection on compass tape
  const checkpointPing = useMemo(() => {
    if (!raceActive || raceCheckpoint <= 0) return null;
    const cpIndex = raceCheckpoint - 1;
    const cp = CIRCUIT_CHECKPOINTS[cpIndex % CIRCUIT_CHECKPOINTS.length];
    if (!cp) return null;

    const dx = cp.x - playerX;
    const dz = cp.z - playerZ;
    const dist = Math.round(Math.hypot(dx, dz));
    const bearing = (Math.atan2(dx, dz) * 180 / Math.PI + 360) % 360;
    const diff = ((bearing - headingDeg + 540) % 360) - 180;

    const isVisibleOnTape = Math.abs(diff) <= halfFov;
    const x = halfWidth + diff * pxPerDeg;
    const isLeft = diff < -halfFov;

    return {
      index: raceCheckpoint,
      dist,
      isVisibleOnTape,
      x,
      isLeft,
    };
  }, [raceActive, raceCheckpoint, playerX, playerZ, headingDeg, halfFov, halfWidth, pxPerDeg]);

  // Nearby Speed Trap radar waypoint
  const nearestTrapPing = useMemo(() => {
    let nearest: { name: string; dist: number; x: number; isVisible: boolean } | null = null;
    let minDist = 140; // 140m radar detection radius

    for (const trap of SPEED_TRAPS) {
      const dx = trap.x - playerX;
      const dz = trap.z - playerZ;
      const dist = Math.round(Math.hypot(dx, dz));
      if (dist < minDist) {
        minDist = dist;
        const bearing = (Math.atan2(dx, dz) * 180 / Math.PI + 360) % 360;
        const diff = ((bearing - headingDeg + 540) % 360) - 180;
        if (Math.abs(diff) <= halfFov) {
          nearest = {
            name: trap.name,
            dist,
            x: halfWidth + diff * pxPerDeg,
            isVisible: true,
          };
        }
      }
    }
    return nearest;
  }, [playerX, playerZ, headingDeg, halfFov, halfWidth, pxPerDeg]);

  return (
    <div
      aria-label="COD Horizontal Navigation Compass Tape"
      className="flex flex-col items-center select-none pointer-events-none transition-all duration-150"
    >
      {/* Upper Tactical Heading & Bearing Badge */}
      <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/75 backdrop-blur-md border border-white/15 shadow-lg mb-0.5">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shadow-[0_0_6px_#f59e0b]" />
        <span className="text-xs font-mono font-black text-amber-300 tracking-wider tabular-nums">
          {headingDeg.toString().padStart(3, '0')}°
        </span>
        <span className="text-white/20 text-[10px]">•</span>
        <span
          className={`text-xs font-mono font-black tracking-widest ${
            currentCardinal === 'N'
              ? 'text-red-400 drop-shadow-[0_0_6px_rgba(248,113,113,0.8)]'
              : 'text-cyan-300'
          }`}
        >
          {currentCardinal}
        </span>
      </div>

      {/* Main COD Compass Tape Housing */}
      <div className="relative w-72 sm:w-80 md:w-88 h-10 flex items-center justify-center">
        {/* Tactical Outer Brackets */}
        <div className="absolute inset-y-0 left-0 w-3 border-l-2 border-y-2 border-white/25 rounded-l-md pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-3 border-r-2 border-y-2 border-white/25 rounded-r-md pointer-events-none" />

        {/* Center Reticle Fixed Caret Indicator */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center z-30 pointer-events-none">
          <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[6px] border-t-amber-400 drop-shadow-[0_0_5px_rgba(245,158,11,0.8)]" />
          <div className="w-0.5 h-3.5 bg-amber-400/90 shadow-[0_0_4px_#f59e0b]" />
        </div>

        {/* Scrolling Tape Container with Edge Fade Mask */}
        <div
          className="relative w-full h-full overflow-hidden flex items-center bg-black/60 backdrop-blur-md border-y border-white/10"
          style={{
            maskImage: 'linear-gradient(to right, transparent, black 16%, black 84%, transparent)',
            WebkitMaskImage: 'linear-gradient(to right, transparent, black 16%, black 84%, transparent)',
          }}
        >
          {/* Subtle horizontal baseline guide */}
          <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-white/10" />

          {/* Render All Dynamic Tick Marks & Cardinal Indicators */}
          {visibleTicks.map((t) => {
            if (t.isCardinal) {
              return (
                <div
                  key={`cardinal-${t.deg}`}
                  className="absolute top-1 -translate-x-1/2 flex flex-col items-center pointer-events-none"
                  style={{ left: `${t.x}px` }}
                >
                  <span className={`text-[11px] font-mono leading-none tracking-tight ${t.cardinalColor}`}>
                    {t.cardinalLabel}
                  </span>
                  <div
                    className={`w-[2px] h-3.5 mt-0.5 ${
                      t.deg === 0 ? 'bg-red-400 shadow-[0_0_5px_#f87171]' : 'bg-cyan-400/80 shadow-[0_0_4px_#22d3ee]'
                    }`}
                  />
                </div>
              );
            }

            if (t.isDegreeNum) {
              return (
                <div
                  key={`deg-${t.deg}`}
                  className="absolute top-1 -translate-x-1/2 flex flex-col items-center pointer-events-none"
                  style={{ left: `${t.x}px` }}
                >
                  <span className="text-[9px] font-mono text-slate-400 font-semibold leading-none tabular-nums">
                    {t.deg}
                  </span>
                  <div className="w-[1px] h-2.5 mt-1 bg-white/40" />
                </div>
              );
            }

            // Standard minor tick (every 5°)
            return (
              <div
                key={`tick-${t.deg}`}
                className="absolute top-4 -translate-x-1/2 w-[1px] h-1.5 bg-white/20 pointer-events-none"
                style={{ left: `${t.x}px` }}
              />
            );
          })}

          {/* Active Race Checkpoint Waypoint Ping on Compass Tape */}
          {checkpointPing && checkpointPing.isVisibleOnTape && (
            <div
              className="absolute top-0.5 -translate-x-1/2 flex flex-col items-center z-25 animate-pulse pointer-events-none"
              style={{ left: `${checkpointPing.x}px` }}
            >
              <div className="flex items-center gap-0.5 px-1 py-0.5 rounded bg-emerald-500/90 text-black font-black text-[8px] font-mono shadow-[0_0_8px_rgba(16,185,129,0.9)]">
                <Flag className="w-2.5 h-2.5 fill-black" />
                <span>CP{checkpointPing.index}</span>
              </div>
              <div className="w-[1.5px] h-3 bg-emerald-400 shadow-[0_0_6px_#10b981]" />
            </div>
          )}

          {/* Nearby Speed Trap Radar Ping on Compass Tape */}
          {nearestTrapPing && (
            <div
              className="absolute top-1 -translate-x-1/2 flex flex-col items-center z-20 pointer-events-none"
              style={{ left: `${nearestTrapPing.x}px` }}
            >
              <div className="flex items-center gap-0.5 px-1 py-0.5 rounded bg-amber-500/80 text-black font-black text-[7px] font-mono shadow-[0_0_6px_rgba(245,158,11,0.8)]">
                <Zap className="w-2 h-2 fill-black" />
                <span>RADAR</span>
              </div>
              <div className="w-[1px] h-2.5 bg-amber-400 shadow-[0_0_4px_#f59e0b]" />
            </div>
          )}
        </div>

        {/* Off-Screen Checkpoint Direction Indicators on Compass Tape Edges */}
        {checkpointPing && !checkpointPing.isVisibleOnTape && (
          <div
            className={`absolute top-1/2 -translate-y-1/2 z-30 flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-950/90 border border-emerald-400/80 text-emerald-300 font-mono text-[9px] font-black shadow-lg animate-pulse ${
              checkpointPing.isLeft ? 'left-1' : 'right-1'
            }`}
          >
            {checkpointPing.isLeft && <span>◀</span>}
            <Flag className="w-2.5 h-2.5 fill-emerald-400" />
            <span>{checkpointPing.dist}m</span>
            {!checkpointPing.isLeft && <span>▶</span>}
          </div>
        )}
      </div>

      {/* Sub-Compass Tactical District Banner */}
      <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 mt-0.5 rounded bg-black/40 backdrop-blur-sm border border-white/5 text-[9px] font-mono text-slate-400 uppercase tracking-widest">
        <span className="text-cyan-400 font-bold">SEC //</span>
        <span>{district}</span>
      </div>
    </div>
  );
}
