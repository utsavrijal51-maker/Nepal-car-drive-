import { useState, useMemo } from 'react';
import { Flame, Wind, Trophy } from 'lucide-react';

interface SpeedometerClusterProps {
  speedKmh: number;
  gear: number;
  distanceKm: number;
  isBoosting: boolean;
  isDrifting: boolean;
  driftPoints: number;
  airtime: number;
  maxSpeed?: number;
}

export function SpeedometerCluster({
  speedKmh,
  gear,
  distanceKm,
  isBoosting,
  isDrifting,
  driftPoints,
  airtime,
  maxSpeed = 340,
}: SpeedometerClusterProps) {
  const [useMph, setUseMph] = useState(false);

  // Dynamic max speed scaling for Beast Mode (480 km/h)
  const effectiveMaxSpeed = speedKmh > 310 ? 480 : maxSpeed;

  // Speed conversion: KM/H or MPH
  const displaySpeed = useMph ? Math.round(speedKmh * 0.621371) : Math.round(speedKmh);
  const displayUnit = useMph ? 'MPH' : 'KM/H';

  // Normalize speed fraction (0 to 1)
  const speedRatio = Math.min(1, Math.max(0, speedKmh / effectiveMaxSpeed));

  // Determine Gear Status: 0 is Reverse 'R', 0 speed without throttle is 'N', otherwise 1-6
  let gearLabel: string;
  let gearColorClass: string;
  let gearBgClass: string;

  if (speedKmh < -0.5 || gear === 0) {
    gearLabel = 'R';
    gearColorClass = 'text-rose-400';
    gearBgClass = 'border-rose-500/50 bg-rose-500/10 shadow-[0_0_15px_rgba(244,63,94,0.3)]';
  } else if (speedKmh === 0) {
    gearLabel = 'N';
    gearColorClass = 'text-emerald-400';
    gearBgClass = 'border-emerald-500/40 bg-emerald-500/10 shadow-[0_0_12px_rgba(16,185,129,0.25)]';
  } else {
    gearLabel = gear.toString();
    gearColorClass = 'text-cyan-400';
    gearBgClass = 'border-cyan-500/50 bg-cyan-500/10 shadow-[0_0_15px_rgba(6,182,212,0.3)]';
  }

  // Calculate RPM (1,000 idle up to 8,800 redline)
  // Each gear covers ~55 km/h
  const gearMinSpeed = gear <= 1 ? 0 : (gear - 1) * 50;
  const gearMaxSpeed = gear * 58;
  const gearSpeedRange = Math.max(25, gearMaxSpeed - gearMinSpeed);
  const speedInGear = Math.max(0, speedKmh - gearMinSpeed);
  const gearFraction = Math.min(1, speedInGear / gearSpeedRange);
  const currentRpm = Math.min(
    8800,
    speedKmh <= 0 ? 1000 : Math.round(2200 + gearFraction * 6200 + (isBoosting ? 600 : 0))
  );

  // Shift LED indicators (6 LEDs)
  // LEDs 1-3: Green (normal RPM)
  // LEDs 4-5: Amber (high RPM)
  // LED 6: Red (shift warning - flashes!)
  const rpmRatio = (currentRpm - 1000) / 7800;
  const activeLeds = Math.min(6, Math.max(0, Math.floor(rpmRatio * 6.8)));
  const isShiftWarning = currentRpm >= 8200;

  // SVG Gauge Math
  // Center: (110, 110), Radius: 82
  // Arc: starts at 135 deg (bottom-left) to 405 deg (45 deg, bottom-right) = 270 deg sweep
  const cx = 110;
  const cy = 110;
  const r = 82;
  const arcLength = 2 * Math.PI * r * (270 / 360); // approx 386.4
  const strokeOffset = arcLength * (1 - speedRatio);

  // Generate Major and Minor Gauge Ticks
  const ticks = useMemo(() => {
    const list = [];
    const totalTicks = 34; // Every 10 km/h up to 340
    for (let i = 0; i <= totalTicks; i++) {
      const tickSpeed = i * 10;
      const fraction = tickSpeed / maxSpeed;
      // Angle in radians: 135 deg (3*PI/4) to 405 deg (9*PI/4)
      const angle = (135 + fraction * 270) * (Math.PI / 180);
      const isMajor = tickSpeed % 40 === 0;
      const isMedium = tickSpeed % 20 === 0 && !isMajor;

      const outerR = r + 4;
      const innerR = isMajor ? r - 8 : isMedium ? r - 5 : r - 3;

      const x1 = cx + outerR * Math.cos(angle);
      const y1 = cy + outerR * Math.sin(angle);
      const x2 = cx + innerR * Math.cos(angle);
      const y2 = cy + innerR * Math.sin(angle);

      // Label coordinate for major ticks
      const labelR = r - 17;
      const lx = cx + labelR * Math.cos(angle);
      const ly = cy + labelR * Math.sin(angle);

      const isActive = tickSpeed <= speedKmh;
      const isRedline = tickSpeed >= 260;

      list.push({
        id: i,
        speed: tickSpeed,
        x1,
        y1,
        x2,
        y2,
        lx,
        ly,
        isMajor,
        isActive,
        isRedline,
      });
    }
    return list;
  }, [maxSpeed, speedKmh]);

  // Needle angle in degrees
  const needleAngle = 135 + speedRatio * 270;

  // Arc color transition based on speed
  let arcStroke = '#00f0ff';
  if (speedKmh > 260) {
    arcStroke = '#ff0055';
  } else if (speedKmh > 180) {
    arcStroke = '#f59e0b';
  }

  return (
    <div className="relative bg-black/85 backdrop-blur-xl border border-white/15 rounded-3xl p-3 sm:p-4 shadow-2xl flex flex-col items-center select-none overflow-hidden group">
      {/* Subtle Carbon-Fiber Tech Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/15 via-transparent to-black pointer-events-none" />

      {/* Top Shift Indicator Light Bar */}
      <div className="w-full flex items-center justify-between gap-1.5 px-2 pb-2 border-b border-white/10 z-10">
        <div className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-[10px] font-mono font-bold tracking-widest text-slate-300">TELEMETRY</span>
        </div>

        {/* 6-Segment Shift Light Bar */}
        <div className="flex items-center gap-1 bg-black/60 px-2 py-0.5 rounded-full border border-white/10">
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const isLit = idx < activeLeds;
            let ledColor = 'bg-emerald-500 shadow-[0_0_6px_#10b981]';
            if (idx >= 3 && idx < 5) ledColor = 'bg-amber-400 shadow-[0_0_6px_#f59e0b]';
            if (idx === 5) ledColor = 'bg-rose-500 shadow-[0_0_8px_#f43f5e]';

            const flashAnim = isShiftWarning && idx === 5 ? 'animate-ping' : '';

            return (
              <div
                key={idx}
                className={`w-2.5 h-1 rounded-sm transition-colors duration-75 ${
                  isLit ? `${ledColor} ${flashAnim}` : 'bg-white/15'
                }`}
              />
            );
          })}
        </div>

        {/* RPM readout */}
        <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
          <span className={`font-bold ${currentRpm > 7500 ? 'text-rose-400' : 'text-slate-300'}`}>
            {currentRpm.toLocaleString()}
          </span>
          <span className="text-[8px] text-slate-500">RPM</span>
        </div>
      </div>

      {/* Main Radial SVG Gauge Cluster */}
      <div className="relative w-[210px] h-[190px] sm:w-[220px] sm:h-[195px] flex items-center justify-center z-10">
        <svg viewBox="0 0 220 220" className="w-full h-full overflow-visible">
          <defs>
            {/* Outer Glow Filter */}
            <filter id="gauge-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Dynamic Speed Sweep Gradient */}
            <linearGradient id="speed-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00e5ff" />
              <stop offset="60%" stopColor="#3b82f6" />
              <stop offset="85%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#ff0055" />
            </linearGradient>
          </defs>

          {/* Background Track Arc */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="8"
            strokeDasharray={`${arcLength} 600`}
            strokeLinecap="round"
            transform={`rotate(135 ${cx} ${cy})`}
          />

          {/* Active Speed Arc with Glow */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="url(#speed-grad)"
            strokeWidth="8"
            strokeDasharray={`${arcLength} 600`}
            strokeDashoffset={strokeOffset}
            strokeLinecap="round"
            transform={`rotate(135 ${cx} ${cy})`}
            filter="url(#gauge-glow)"
            className="transition-[stroke-dashoffset] duration-75 ease-out"
          />

          {/* Calibrated Tick Marks */}
          {ticks.map((t) => (
            <g key={t.id}>
              <line
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke={
                  t.isActive
                    ? t.isRedline
                      ? '#ff0055'
                      : '#00f0ff'
                    : t.isRedline
                    ? 'rgba(255, 0, 85, 0.35)'
                    : 'rgba(255, 255, 255, 0.25)'
                }
                strokeWidth={t.isMajor ? 2.2 : 1.2}
                className="transition-colors duration-100"
              />
              {t.isMajor && (
                <text
                  x={t.lx}
                  y={t.ly}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="8"
                  fontFamily="monospace"
                  fontWeight="bold"
                  fill={t.isActive ? '#ffffff' : 'rgba(255, 255, 255, 0.4)'}
                >
                  {t.speed}
                </text>
              )}
            </g>
          ))}

          {/* Dynamic Laser Needle */}
          <g transform={`rotate(${needleAngle} ${cx} ${cy})`} className="transition-transform duration-75 ease-out">
            <line
              x1={cx}
              y1={cy}
              x2={cx + r + 2}
              y2={cy}
              stroke={arcStroke}
              strokeWidth="2.5"
              strokeLinecap="round"
              filter="url(#gauge-glow)"
            />
            <circle cx={cx + r} cy={cy} r="2" fill="#ffffff" />
          </g>

          {/* Center Hub Bezel */}
          <circle cx={cx} cy={cy} r="48" fill="#090b11" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="1.5" />
          <circle cx={cx} cy={cy} r="44" fill="#0c0f18" />
        </svg>

        {/* Cockpit Center Digital Readout Overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none pt-1">
          {/* Digital Speed Value */}
          <div className="flex items-baseline justify-center tracking-tighter">
            <span
              className={`text-4xl sm:text-5xl font-black font-mono leading-none ${
                speedKmh > 340
                  ? 'text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-rose-400 to-red-500 drop-shadow-[0_0_18px_rgba(244,63,94,0.9)] animate-pulse'
                  : speedKmh > 260
                  ? 'text-rose-400 drop-shadow-[0_0_14px_rgba(244,63,94,0.6)]'
                  : 'text-white drop-shadow-[0_0_12px_rgba(0,229,255,0.4)]'
              }`}
            >
              {displaySpeed}
            </span>
          </div>

          {speedKmh > 330 && (
            <div className="flex items-center gap-1 text-[8px] font-mono font-black text-amber-300 uppercase tracking-widest animate-pulse -mt-0.5">
              <span>⚡ BEAST</span>
            </div>
          )}

          {/* Unit Toggle Button */}
          <button
            type="button"
            onClick={() => setUseMph((prev) => !prev)}
            className="pointer-events-auto mt-0.5 px-2 py-0.5 rounded-md bg-white/10 hover:bg-cyan-500/20 text-[9px] font-mono font-bold text-cyan-400 border border-white/10 hover:border-cyan-400/40 transition-all active:scale-95"
            title="Click to toggle KM/H / MPH"
          >
            {displayUnit}
          </button>
        </div>
      </div>

      {/* Integrated Tactical Gear Box & Sub-Telemetry Cluster */}
      <div className="w-full flex items-center justify-between gap-3 mt-1 pt-2 border-t border-white/10 z-10">
        
        {/* Gear Indicator Hex Box */}
        <div className="flex items-center gap-2">
          <div
            className={`w-11 h-11 rounded-xl border flex flex-col items-center justify-center transition-all ${gearBgClass}`}
          >
            <span className="text-[8px] font-mono tracking-widest text-slate-400 font-bold uppercase leading-tight">
              GEAR
            </span>
            <span className={`text-xl font-black font-display leading-none ${gearColorClass}`}>
              {gearLabel}
            </span>
          </div>

          {/* Gear Info / Drive Mode */}
          <div className="flex flex-col text-left">
            <span className="text-[9px] font-mono text-slate-400 uppercase font-semibold">
              {gearLabel === 'R' ? 'REVERSE' : gearLabel === 'N' ? 'NEUTRAL' : 'SEQUENTIAL'}
            </span>
            <span className="text-[11px] font-mono font-bold text-white flex items-center gap-1">
              {isBoosting ? (
                <span className="text-cyan-400 flex items-center gap-0.5 animate-pulse">
                  <Flame className="w-3 h-3" /> NITRO
                </span>
              ) : (
                <span className="text-slate-300">AUTO-6</span>
              )}
            </span>
          </div>
        </div>

        {/* Trip Distance & Dynamic Status Badge */}
        <div className="flex flex-col items-end text-right">
          <div className="text-[10px] font-mono text-slate-400">
            TRIP <strong className="text-white font-bold">{distanceKm.toFixed(2)} KM</strong>
          </div>

          {/* Drift / Airborne Live Status */}
          {isDrifting ? (
            <div className="flex items-center gap-1 text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 border border-amber-500/40 px-1.5 py-0.5 rounded-md animate-pulse mt-0.5">
              <Wind className="w-3 h-3" />
              <span>DRIFT +{driftPoints}</span>
            </div>
          ) : airtime > 0.3 ? (
            <div className="flex items-center gap-1 text-[10px] font-mono font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/40 px-1.5 py-0.5 rounded-md mt-0.5">
              <Trophy className="w-3 h-3" />
              <span>AIR {airtime.toFixed(1)}s</span>
            </div>
          ) : (
            <div className="text-[9px] font-mono text-slate-500 mt-0.5">
              <span>TRACTION 100%</span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
