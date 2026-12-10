import React, { useState, useEffect } from 'react';
import { Activity, ChevronLeft, ChevronRight, Gauge, Compass, Sliders } from 'lucide-react';
import { SuspensionTelemetry } from '../gameTypes';

interface TelemetrySidebarProps {
  speedKmh: number;
  gear: number;
  rpm?: number;
  driftAngleDeg?: number;
  lateralG?: number;
  suspension?: SuspensionTelemetry;
  isDrifting: boolean;
  isBoosting: boolean;
  airtime: number;
}

export function TelemetrySidebar({
  speedKmh,
  gear,
  rpm: propRpm,
  driftAngleDeg = 0,
  lateralG = 0,
  suspension = { fl: 44, fr: 44, rl: 48, rr: 48 },
  isDrifting,
  isBoosting,
  airtime,
}: TelemetrySidebarProps) {
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 840;
    }
    return false;
  });

  // Keyboard shortcut [G] to toggle the real-time telemetry sidebar
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'KeyG') {
        setCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Compute fallback RPM if not explicitly supplied
  const gearMinSpeed = gear <= 1 ? 0 : (gear - 1) * 50;
  const gearMaxSpeed = Math.max(1, gear) * 58;
  const gearFraction = Math.min(
    1,
    Math.max(0, (speedKmh - gearMinSpeed) / Math.max(25, gearMaxSpeed - gearMinSpeed))
  );
  const currentRpm =
    propRpm ??
    Math.min(
      8800,
      speedKmh <= 0 ? 1000 : Math.round(2200 + gearFraction * 6200 + (isBoosting ? 600 : 0))
    );

  const rpmRatio = Math.min(1, Math.max(0, (currentRpm - 1000) / 7800));
  const isRedline = currentRpm >= 8000;

  // Gear display string
  const gearDisplay = speedKmh < -0.5 || gear === 0 ? 'R' : speedKmh === 0 ? 'N' : String(gear);

  // Drift angle clamped (-60 deg to +60 deg)
  const clampedDrift = Math.max(-60, Math.min(60, driftAngleDeg));
  const absDrift = Math.abs(clampedDrift);

  // Semicircular Drift Arc Math (Center: 80, 62, Radius: 48)
  // Angle mapping: -60° -> -90° (left), 0° -> 0° (top center), +60° -> +90° (right)
  const driftNeedleAngle = (clampedDrift / 60) * 82;

  const getDamperColor = (val: number) => {
    if (airtime > 0.1) return 'bg-cyan-400 shadow-[0_0_6px_#06b6d4]';
    if (val >= 78) return 'bg-rose-500 shadow-[0_0_8px_#f43f5e]';
    if (val >= 60) return 'bg-amber-400 shadow-[0_0_6px_#f59e0b]';
    return 'bg-emerald-400 shadow-[0_0_6px_#10b981]';
  };

  if (collapsed) {
    return (
      <aside
        aria-label="Collapsed Vehicle Dynamics Telemetry Sidebar"
        className="pointer-events-auto self-start my-auto z-20"
      >
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="flex flex-col items-center gap-2 px-2.5 py-3.5 rounded-2xl bg-[#090c12]/85 hover:bg-[#090c12] backdrop-blur-xl border border-white/15 hover:border-cyan-400/50 text-slate-300 hover:text-white shadow-2xl transition-all cursor-pointer group"
          title="Expand Real-Time Telemetry Sidebar [G]"
        >
          <Activity className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
          <span className="text-[10px] font-mono font-bold tracking-widest uppercase [writing-mode:vertical-lr] rotate-180 text-slate-300">
            TELEMETRY [G]
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
        </button>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Real-Time Vehicle Dynamics Telemetry Sidebar"
      className="pointer-events-auto self-start my-auto z-20 w-[212px] sm:w-[228px] rounded-2xl bg-[#090c12]/85 backdrop-blur-xl border border-white/15 shadow-2xl p-3 space-y-3 select-none text-[#eceef2] animate-lb-row-slide"
    >
      {/* Sidebar Header & Collapse Toggle */}
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <div className="flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-[11px] font-display font-bold tracking-wider uppercase text-white">
            Live Dynamics
          </span>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-mono text-slate-400 hover:text-white transition-colors cursor-pointer"
          title="Collapse Telemetry Sidebar [G]"
        >
          <span>[G]</span>
          <ChevronLeft className="w-3 h-3" />
        </button>
      </div>

      {/* 1. Engine RPM Tachometer & Sequential Gear Module */}
      <div className="p-2.5 rounded-xl bg-black/50 border border-white/10 space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
              <Gauge className="w-3 h-3 text-cyan-400" />
              <span>ENGINE RPM</span>
            </div>
            <div className="flex items-baseline gap-1 mt-0.5 font-mono tabular-nums">
              <span
                className={`text-lg font-black leading-none ${
                  isRedline ? 'text-rose-400' : 'text-white'
                }`}
              >
                {currentRpm.toLocaleString()}
              </span>
              <span className="text-[10px] text-slate-400">/ 8,800</span>
            </div>
          </div>

          {/* Sequential Gear Readout Badge */}
          <div
            className={`px-2.5 py-1 rounded-lg border font-mono tabular-nums text-right ${
              gearDisplay === 'R'
                ? 'bg-rose-500/15 border-rose-400/50 text-rose-300'
                : isRedline
                ? 'bg-amber-500/15 border-amber-400/50 text-amber-300'
                : 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300'
            }`}
          >
            <div className="text-[9px] text-slate-400 leading-none">GEAR</div>
            <div className="text-base font-black leading-tight">{gearDisplay}</div>
          </div>
        </div>

        {/* 14-Segment Dynamic Tachometer Strip */}
        <div className="flex items-center gap-0.5 pt-0.5">
          {Array.from({ length: 14 }).map((_, idx) => {
            const threshold = (idx + 1) / 14;
            const isLit = rpmRatio >= threshold - 0.04;
            let barClass = 'bg-cyan-400 shadow-[0_0_5px_#06b6d4]';
            if (idx >= 11) {
              barClass = 'bg-rose-500 shadow-[0_0_8px_#f43f5e]';
            } else if (idx >= 8) {
              barClass = 'bg-amber-400 shadow-[0_0_6px_#f59e0b]';
            }
            return (
              <div
                key={idx}
                className={`h-2 flex-1 rounded-[2px] transition-colors duration-75 ${
                  isLit ? barClass : 'bg-white/10'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* 2. 4-Corner Suspension Compression Matrix (FL, FR, RL, RR) */}
      <div className="p-2.5 rounded-xl bg-black/50 border border-white/10 space-y-2">
        <div className="flex items-center justify-between text-[10px] font-mono">
          <span className="text-slate-400 flex items-center gap-1">
            <Sliders className="w-3 h-3 text-emerald-400" />
            <span>SUSPENSION TRAVEL</span>
          </span>
          <span className={airtime > 0.1 ? 'text-cyan-300 font-bold' : 'text-emerald-300 font-bold'}>
            {airtime > 0.1 ? 'UNLOADED' : 'ACTIVE 4WD'}
          </span>
        </div>

        <div className="grid grid-cols-3 items-center gap-2 pt-0.5">
          {/* Left Side Dampers (FL & RL) */}
          <div className="space-y-2 font-mono tabular-nums">
            <div>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-slate-400">FL</span>
                <span className="text-white font-bold">{Math.round(suspension.fl)}%</span>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mt-0.5">
                <div
                  className={`h-full transition-all duration-75 ${getDamperColor(suspension.fl)}`}
                  style={{ width: `${Math.min(100, Math.max(4, suspension.fl))}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-slate-400">RL</span>
                <span className="text-white font-bold">{Math.round(suspension.rl)}%</span>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mt-0.5">
                <div
                  className={`h-full transition-all duration-75 ${getDamperColor(suspension.rl)}`}
                  style={{ width: `${Math.min(100, Math.max(4, suspension.rl))}%` }}
                />
              </div>
            </div>
          </div>

          {/* Center Top-Down Chassis Vector Diagram */}
          <div className="flex items-center justify-center">
            <svg viewBox="0 0 48 72" className="w-10 h-14 overflow-visible">
              {/* Four Tires */}
              <rect
                x="3"
                y="10"
                width="6"
                height="14"
                rx="2"
                fill={suspension.fl > 72 ? '#f59e0b' : '#10b981'}
                opacity="0.85"
              />
              <rect
                x="39"
                y="10"
                width="6"
                height="14"
                rx="2"
                fill={suspension.fr > 72 ? '#f59e0b' : '#10b981'}
                opacity="0.85"
              />
              <rect
                x="3"
                y="48"
                width="6"
                height="15"
                rx="2"
                fill={suspension.rl > 72 ? '#f59e0b' : '#10b981'}
                opacity="0.85"
              />
              <rect
                x="39"
                y="48"
                width="6"
                height="15"
                rx="2"
                fill={suspension.rr > 72 ? '#f59e0b' : '#10b981'}
                opacity="0.85"
              />
              {/* Chassis Silhouette & Axles */}
              <line x1="9" y1="17" x2="39" y2="17" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
              <line x1="9" y1="55" x2="39" y2="55" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
              <line x1="24" y1="17" x2="24" y2="55" stroke="rgba(6,182,212,0.45)" strokeWidth="1.5" />
              <path
                d="M14 8 L34 8 L37 22 L37 58 L33 65 L15 65 L11 58 L11 22 Z"
                fill="rgba(6,182,212,0.12)"
                stroke="rgba(6,182,212,0.55)"
                strokeWidth="1.2"
              />
            </svg>
          </div>

          {/* Right Side Dampers (FR & RR) */}
          <div className="space-y-2 font-mono tabular-nums">
            <div>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-slate-400">FR</span>
                <span className="text-white font-bold">{Math.round(suspension.fr)}%</span>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mt-0.5">
                <div
                  className={`h-full transition-all duration-75 ${getDamperColor(suspension.fr)}`}
                  style={{ width: `${Math.min(100, Math.max(4, suspension.fr))}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-slate-400">RR</span>
                <span className="text-white font-bold">{Math.round(suspension.rr)}%</span>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mt-0.5">
                <div
                  className={`h-full transition-all duration-75 ${getDamperColor(suspension.rr)}`}
                  style={{ width: `${Math.min(100, Math.max(4, suspension.rr))}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Bidirectional Drift Angle Arc Gauge (-60° to +60°) */}
      <div className="p-2.5 rounded-xl bg-black/50 border border-white/10 space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-mono tabular-nums">
          <span className="text-slate-400 flex items-center gap-1">
            <Compass className="w-3 h-3 text-amber-400" />
            <span>SLIP / DRIFT ANGLE</span>
          </span>
          <div className="flex items-center gap-1.5">
            {absDrift >= 8.0 && speedKmh >= 12 && airtime <= 0.05 && (
              <span className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-amber-500/25 text-amber-300 border border-amber-500/40 animate-pulse tracking-tight">
                SKID MARK
              </span>
            )}
            <span
              className={`font-bold ${
                isDrifting || absDrift >= 8.0 ? 'text-amber-300' : 'text-slate-300'
              }`}
            >
              {clampedDrift > 0 ? `+${clampedDrift.toFixed(1)}°` : `${clampedDrift.toFixed(1)}°`}
            </span>
          </div>
        </div>

        {/* SVG Bidirectional Protractor Gauge */}
        <div className="relative w-full h-[64px] flex items-center justify-center">
          <svg viewBox="0 0 160 72" className="w-full h-full overflow-visible">
            {/* Protractor Base Arc (-82 deg to +82 deg from top vertical) */}
            <path
              d="M 22 60 A 58 58 0 0 1 138 60"
              fill="none"
              stroke="rgba(255, 255, 255, 0.12)"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Active Skid Trail Threshold Arcs beyond ±8.0° */}
            <path
              d="M 22 60 A 58 58 0 0 1 70 7"
              fill="none"
              stroke="rgba(245, 158, 11, 0.18)"
              strokeWidth="6"
            />
            <path
              d="M 90 7 A 58 58 0 0 1 138 60"
              fill="none"
              stroke="rgba(245, 158, 11, 0.18)"
              strokeWidth="6"
            />
            {/* Tick Marks: -60, -30, 0, +30, +60 */}
            {[-60, -30, 0, 30, 60].map((deg) => {
              const rad = ((deg / 60) * 82 - 90) * (Math.PI / 180);
              const x1 = 80 + 52 * Math.cos(rad);
              const y1 = 60 + 52 * Math.sin(rad);
              const x2 = 80 + 62 * Math.cos(rad);
              const y2 = 60 + 62 * Math.sin(rad);
              return (
                <line
                  key={deg}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={deg === 0 ? '#06b6d4' : 'rgba(255,255,255,0.3)'}
                  strokeWidth={deg === 0 ? 2 : 1.2}
                />
              );
            })}

            {/* Skid Mark Threshold Ticks at ±8.0° */}
            {[-8, 8].map((deg) => {
              const rad = ((deg / 60) * 82 - 90) * (Math.PI / 180);
              const x1 = 80 + 50 * Math.cos(rad);
              const y1 = 60 + 50 * Math.sin(rad);
              const x2 = 80 + 63 * Math.cos(rad);
              const y2 = 60 + 63 * Math.sin(rad);
              return (
                <line
                  key={`thresh-${deg}`}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#f59e0b"
                  strokeWidth={1.8}
                />
              );
            })}

            {/* Dynamic Slip Needle */}
            <g
              transform={`rotate(${driftNeedleAngle} 80 60)`}
              className="transition-transform duration-75 ease-out"
            >
              <line
                x1="80"
                y1="60"
                x2="80"
                y2="10"
                stroke={absDrift >= 8.0 ? '#f59e0b' : '#06b6d4'}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle
                cx="80"
                cy="10"
                r="2.5"
                fill={absDrift >= 8.0 ? '#fbbf24' : '#22d3ee'}
              />
            </g>
            <circle cx="80" cy="60" r="4.5" fill="#090c12" stroke="#ffffff" strokeWidth="1.5" />
          </svg>
        </div>

        {/* Bottom Slip & Lateral G Footer */}
        <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-slate-400 pt-0.5 border-t border-white/10">
          <span>
            LAT G: <strong className="text-cyan-300">{lateralG.toFixed(2)} G</strong>
          </span>
          <span
            className={
              absDrift >= 8.0 && speedKmh >= 12 && airtime <= 0.05
                ? 'text-amber-300 font-bold'
                : isDrifting
                ? 'text-amber-300 font-bold'
                : 'text-slate-400'
            }
          >
            {absDrift >= 8.0 && speedKmh >= 12 && airtime <= 0.05
              ? 'RUBBER TRAIL (8°+)'
              : isDrifting
              ? 'DRIFT LOCK'
              : 'GRIP'}
          </span>
        </div>
      </div>
    </aside>
  );
}
