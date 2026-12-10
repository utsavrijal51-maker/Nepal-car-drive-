import React, { useState, useId } from 'react';
import {
  Sliders,
  Palette,
  Zap,
  Gauge,
  RotateCcw,
  X,
  Sparkles,
  Check,
  Flame,
  Shield,
  Activity,
  Layers,
  Volume2,
  Eye,
  Monitor,
} from 'lucide-react';
import {
  CarCustomization,
  DEFAULT_CAR_CUSTOMIZATION,
  CarColorPreset,
  GraphicQuality,
  GRAPHICS_PRESETS,
} from './gameTypes';
import { soundEngine } from './audioEngine';

interface SettingsMenuProps {
  isOpen: boolean;
  onClose: () => void;
  customization: CarCustomization;
  onUpdateCustomization: (updated: CarCustomization) => void;
  onResetDefaults: () => void;
  presets: CarColorPreset[];
  quality?: GraphicQuality;
  onChangeQuality?: (quality: GraphicQuality) => void;
}

export function hslToHex(h: number, s: number, l: number): string {
  l /= 100;
  const a = (s * Math.min(l, 1 - l)) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export function hexToHue(hex: string): number {
  let r = 0;
  let g = 0;
  let b = 0;
  if (hex.length === 4) {
    r = parseInt(hex[1] + hex[1], 16) / 255;
    g = parseInt(hex[2] + hex[2], 16) / 255;
    b = parseInt(hex[3] + hex[3], 16) / 255;
  } else if (hex.length >= 7) {
    r = parseInt(hex.slice(1, 3), 16) / 255;
    g = parseInt(hex.slice(3, 5), 16) / 255;
    b = parseInt(hex.slice(5, 7), 16) / 255;
  }
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  if (max === min) {
    h = 0;
  } else if (max === r) {
    h = (60 * ((g - b) / (max - min)) + 360) % 360;
  } else if (max === g) {
    h = (60 * ((b - r) / (max - min)) + 120) % 360;
  } else if (max === b) {
    h = (60 * ((r - g) / (max - min)) + 240) % 360;
  }
  return Math.round(h);
}

export function SettingsMenu({
  isOpen,
  onClose,
  customization,
  onUpdateCustomization,
  onResetDefaults,
  presets,
  quality = 'high',
  onChangeQuality,
}: SettingsMenuProps) {
  const [activeTab, setActiveTab] = useState<'tuning' | 'optics' | 'graphics' | 'dyno'>('tuning');
  const [bodyHue, setBodyHue] = useState<number>(() => hexToHue(customization.bodyColor));
  const [underglowHue, setUnderglowHue] = useState<number>(() => hexToHue(customization.underglowColor));
  const [isMinimized, setIsMinimized] = useState<boolean>(false);

  const accelInputId = useId();
  const handlingInputId = useId();
  const topSpeedInputId = useId();
  const brakingInputId = useId();
  const suspensionHeightId = useId();
  const suspensionStiffnessId = useId();
  const paintHueId = useId();
  const metallicId = useId();
  const roughnessId = useId();
  const underglowHueId = useId();

  if (!isOpen) return null;

  // Sound feedback helper
  const playTick = (pitch = 1.0) => {
    try {
      soundEngine.playMenuTick(pitch);
    } catch {}
  };

  // Handle Paint Hue Slider Change
  const handleBodyHueChange = (hue: number) => {
    setBodyHue(hue);
    playTick(1.0 + (hue / 360) * 0.5);
    const newHex = hslToHex(hue, 95, 52);
    const accentHex = hslToHex((hue + 25) % 360, 85, 38);
    onUpdateCustomization({
      ...customization,
      bodyColor: newHex,
      accentColor: accentHex,
    });
  };

  // Handle Underglow Hue Slider Change
  const handleUnderglowHueChange = (hue: number) => {
    setUnderglowHue(hue);
    playTick(1.2);
    const newHex = hslToHex(hue, 100, 52);
    onUpdateCustomization({
      ...customization,
      underglowColor: newHex,
    });
  };

  // Quick Tune Presets
  const applyTunePreset = (type: 'balanced' | 'drift' | 'hyper' | 'drag') => {
    playTick(1.4);
    if (type === 'balanced') {
      onUpdateCustomization({
        ...customization,
        accelMult: 1.0,
        handlingMult: 1.0,
        topSpeedMult: 1.0,
        brakingMult: 1.0,
        suspensionHeight: 1.0,
        suspensionStiffness: 1.0,
      });
    } else if (type === 'drift') {
      onUpdateCustomization({
        ...customization,
        accelMult: 1.35,
        handlingMult: 1.9,
        topSpeedMult: 0.95,
        brakingMult: 1.15,
        suspensionHeight: 0.85,
        suspensionStiffness: 1.25,
      });
    } else if (type === 'hyper') {
      onUpdateCustomization({
        ...customization,
        accelMult: 1.75,
        handlingMult: 1.45,
        topSpeedMult: 1.25,
        brakingMult: 1.5,
        suspensionHeight: 0.78,
        suspensionStiffness: 1.5,
      });
    } else if (type === 'drag') {
      onUpdateCustomization({
        ...customization,
        accelMult: 2.4,
        handlingMult: 0.7,
        topSpeedMult: 1.35,
        brakingMult: 1.6,
        suspensionHeight: 0.9,
        suspensionStiffness: 1.6,
      });
    }
  };

  // Quick Paint Preset
  const applyColorPreset = (preset: CarColorPreset) => {
    playTick(1.3);
    setBodyHue(hexToHue(preset.bodyColor));
    setUnderglowHue(hexToHue(preset.underglowColor));
    onUpdateCustomization({
      ...customization,
      bodyColor: preset.bodyColor,
      accentColor: preset.accentColor,
      underglowColor: preset.underglowColor,
      metalness: preset.metalness,
      roughness: preset.roughness,
    });
  };

  // Telemetry estimations
  const estHp = Math.round(750 + (customization.accelMult - 0.5) * 450);
  const estZeroToHundred = (2.9 / Math.sqrt(customization.accelMult)).toFixed(1);
  const estTopSpeedKmh = Math.round(345 * customization.topSpeedMult);
  const estLateralG = (1.1 * customization.handlingMult).toFixed(2);
  const estQuarterMile = (10.4 / Math.sqrt(customization.accelMult)).toFixed(1);

  // Stance Label
  const getStanceLabel = (height: number) => {
    if (height <= 0.82) return 'Slammed GT3 Race (Low Aero)';
    if (height >= 1.2) return 'Rally Safari (High Clearance)';
    return 'Sport Balanced (Factory Stance)';
  };

  return (
    <div
      id="game-settings-overlay"
      className="absolute inset-0 z-40 bg-black/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 select-none overflow-y-auto"
    >
      <div
        id="game-settings-modal"
        className={`w-full max-w-xl bg-[#0b0e14]/95 border border-cyan-500/30 rounded-3xl p-5 sm:p-6 shadow-[0_0_60px_rgba(6,182,212,0.18)] relative space-y-5 my-auto transition-all ${
          isMinimized ? 'opacity-40 hover:opacity-100 scale-95' : ''
        }`}
      >
        {/* Top Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-[10px] font-mono uppercase tracking-wider font-semibold">
              <Sliders className="w-3 h-3 text-cyan-400" />
              <span>Studio Garage & Dyno Laboratory</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black font-display tracking-tight text-white uppercase">
              Supercar Settings & Tuning
            </h2>
            <p className="text-xs text-slate-400">
              Fine-tune vehicle kinematics, ride stance, and PBR clearcoat optics. Drag canvas to orbit 360°.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsMinimized(!isMinimized)}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all cursor-pointer"
              title={isMinimized ? 'Expand Tuning Panel' : 'Inspect Car View'}
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              id="close-settings-btn"
              type="button"
              onClick={() => {
                playTick(0.8);
                onClose();
              }}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all cursor-pointer"
              title="Close Settings [Esc]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-black/60 border border-white/10 font-mono text-[11px] sm:text-xs">
          <button
            id="tab-tuning-btn"
            type="button"
            onClick={() => {
              playTick(1.1);
              setActiveTab('tuning');
            }}
            className={`py-2 px-2 rounded-xl flex items-center justify-center gap-1 font-bold transition-all cursor-pointer ${
              activeTab === 'tuning'
                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Gauge className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Tune</span>
          </button>

          <button
            id="tab-paint-btn"
            type="button"
            onClick={() => {
              playTick(1.1);
              setActiveTab('optics');
            }}
            className={`py-2 px-2 rounded-xl flex items-center justify-center gap-1 font-bold transition-all cursor-pointer ${
              activeTab === 'optics'
                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Palette className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Paint</span>
          </button>

          <button
            id="tab-graphics-btn"
            type="button"
            onClick={() => {
              playTick(1.1);
              setActiveTab('graphics');
            }}
            className={`py-2 px-2 rounded-xl flex items-center justify-center gap-1 font-bold transition-all cursor-pointer ${
              activeTab === 'graphics'
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Monitor className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Graphics</span>
          </button>

          <button
            id="tab-dyno-btn"
            type="button"
            onClick={() => {
              playTick(1.1);
              setActiveTab('dyno');
            }}
            className={`py-2 px-2 rounded-xl flex items-center justify-center gap-1 font-bold transition-all cursor-pointer ${
              activeTab === 'dyno'
                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Activity className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Dyno</span>
          </button>
        </div>

        {/* =================================================================== */}
        {/* TAB 1: KINEMATICS & PERFORMANCE TUNING */}
        {/* =================================================================== */}
        {activeTab === 'tuning' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {/* Quick Tuning Preset Chips */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                Quick Setup Presets
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => applyTunePreset('balanced')}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-left transition-all active:scale-95 cursor-pointer"
                >
                  <div className="font-bold text-cyan-300">Stock GT</div>
                  <div className="text-[10px] text-slate-400">1.0x Factory</div>
                </button>
                <button
                  type="button"
                  onClick={() => applyTunePreset('drift')}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-left transition-all active:scale-95 cursor-pointer"
                >
                  <div className="font-bold text-amber-300">Drift Spec</div>
                  <div className="text-[10px] text-slate-400">High Angle</div>
                </button>
                <button
                  type="button"
                  onClick={() => applyTunePreset('hyper')}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-left transition-all active:scale-95 cursor-pointer"
                >
                  <div className="font-bold text-purple-300">Apex Track</div>
                  <div className="text-[10px] text-slate-400">Laser Grip</div>
                </button>
                <button
                  type="button"
                  onClick={() => applyTunePreset('drag')}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-left transition-all active:scale-95 cursor-pointer"
                >
                  <div className="font-bold text-rose-400">Drag Missile</div>
                  <div className="text-[10px] text-slate-400">Max Torque</div>
                </button>
              </div>
            </div>

            {/* Slider 1: Acceleration Multiplier */}
            <div className="space-y-1.5 bg-black/40 border border-white/10 rounded-2xl p-3 sm:p-4">
              <div className="flex items-center justify-between text-xs font-mono">
                <label htmlFor={accelInputId} className="text-slate-200 font-bold flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>Acceleration & Torque Curve</span>
                </label>
                <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                  {Math.round(customization.accelMult * 100)}% ({customization.accelMult.toFixed(2)}x)
                </span>
              </div>
              <input
                id={accelInputId}
                type="range"
                min="0.5"
                max="2.5"
                step="0.05"
                value={customization.accelMult}
                onChange={(e) => {
                  playTick(0.9);
                  onUpdateCustomization({
                    ...customization,
                    accelMult: parseFloat(e.target.value),
                  });
                }}
                className="w-full h-2 rounded-lg bg-slate-800 appearance-none cursor-pointer accent-amber-400"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>0.5x (Touring Eco)</span>
                <span>1.0x (Stock V10)</span>
                <span>2.5x (Twin-Turbo Hyperdrive)</span>
              </div>
            </div>

            {/* Slider 2: Handling & Steering Agility */}
            <div className="space-y-1.5 bg-black/40 border border-white/10 rounded-2xl p-3 sm:p-4">
              <div className="flex items-center justify-between text-xs font-mono">
                <label htmlFor={handlingInputId} className="text-slate-200 font-bold flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  <span>Handling & Steering Sensitivity</span>
                </label>
                <span className="px-2 py-0.5 rounded-lg bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30">
                  {Math.round(customization.handlingMult * 100)}% ({customization.handlingMult.toFixed(2)}x)
                </span>
              </div>
              <input
                id={handlingInputId}
                type="range"
                min="0.5"
                max="2.5"
                step="0.05"
                value={customization.handlingMult}
                onChange={(e) => {
                  playTick(1.0);
                  onUpdateCustomization({
                    ...customization,
                    handlingMult: parseFloat(e.target.value),
                  });
                }}
                className="w-full h-2 rounded-lg bg-slate-800 appearance-none cursor-pointer accent-cyan-400"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>0.5x (Heavy Highway)</span>
                <span>1.0x (Standard Grip)</span>
                <span>2.5x (Formula Apex)</span>
              </div>
            </div>

            {/* Slider 3: Top Speed Multiplier */}
            <div className="space-y-1.5 bg-black/40 border border-white/10 rounded-2xl p-3 sm:p-4">
              <div className="flex items-center justify-between text-xs font-mono">
                <label htmlFor={topSpeedInputId} className="text-slate-200 font-bold flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-purple-400" />
                  <span>Top Speed Multiplier</span>
                </label>
                <span className="px-2 py-0.5 rounded-lg bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30">
                  {estTopSpeedKmh} KM/H ({customization.topSpeedMult.toFixed(2)}x)
                </span>
              </div>
              <input
                id={topSpeedInputId}
                type="range"
                min="0.8"
                max="1.35"
                step="0.05"
                value={customization.topSpeedMult}
                onChange={(e) => {
                  playTick(1.1);
                  onUpdateCustomization({
                    ...customization,
                    topSpeedMult: parseFloat(e.target.value),
                  });
                }}
                className="w-full h-2 rounded-lg bg-slate-800 appearance-none cursor-pointer accent-purple-400"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>275 KM/H (0.8x)</span>
                <span>345 KM/H (1.0x)</span>
                <span>465 KM/H (1.35x)</span>
              </div>
            </div>

            {/* Slider 4: Braking Force */}
            <div className="space-y-1.5 bg-black/40 border border-white/10 rounded-2xl p-3 sm:p-4">
              <div className="flex items-center justify-between text-xs font-mono">
                <label htmlFor={brakingInputId} className="text-slate-200 font-bold flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span>Braking & Traction Bite</span>
                </label>
                <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                  {Math.round(customization.brakingMult * 100)}% ({customization.brakingMult.toFixed(2)}x)
                </span>
              </div>
              <input
                id={brakingInputId}
                type="range"
                min="0.5"
                max="2.0"
                step="0.05"
                value={customization.brakingMult}
                onChange={(e) => {
                  playTick(0.9);
                  onUpdateCustomization({
                    ...customization,
                    brakingMult: parseFloat(e.target.value),
                  });
                }}
                className="w-full h-2 rounded-lg bg-slate-800 appearance-none cursor-pointer accent-emerald-400"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>0.5x (Gentle ABS)</span>
                <span>1.0x (Sport Rotors)</span>
                <span>2.0x (Carbon Ceramic Bite)</span>
              </div>
            </div>

            {/* Suspension Ride Height & Stance */}
            <div className="space-y-1.5 bg-black/40 border border-white/10 rounded-2xl p-3 sm:p-4">
              <div className="flex items-center justify-between text-xs font-mono">
                <label htmlFor={suspensionHeightId} className="text-slate-200 font-bold flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-blue-400" />
                  <span>Suspension Stance & Ride Height</span>
                </label>
                <span className="px-2 py-0.5 rounded-lg bg-blue-500/20 text-blue-300 font-bold border border-blue-500/30 text-[11px]">
                  {getStanceLabel(customization.suspensionHeight || 1.0)}
                </span>
              </div>
              <input
                id={suspensionHeightId}
                type="range"
                min="0.75"
                max="1.35"
                step="0.05"
                value={customization.suspensionHeight || 1.0}
                onChange={(e) => {
                  playTick(1.05);
                  onUpdateCustomization({
                    ...customization,
                    suspensionHeight: parseFloat(e.target.value),
                  });
                }}
                className="w-full h-2 rounded-lg bg-slate-800 appearance-none cursor-pointer accent-blue-400"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>0.75x (Slammed GT3)</span>
                <span>1.0x (Factory Stock)</span>
                <span>1.35x (Rally Safari)</span>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 2: OPTICS, PAINT & UNDERGLOW */}
        {/* =================================================================== */}
        {activeTab === 'optics' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {/* Quick Paint Color Presets */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                <span>Curated Livery Presets</span>
                <span className="text-cyan-300">{customization.bodyColor}</span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {presets.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyColorPreset(p)}
                    className="h-10 rounded-xl border border-white/20 p-1 flex flex-col items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-md relative cursor-pointer"
                    style={{ backgroundColor: p.bodyColor }}
                    title={p.name}
                  >
                    {customization.bodyColor.toLowerCase() === p.bodyColor.toLowerCase() && (
                      <span className="w-2.5 h-2.5 rounded-full bg-white shadow-lg shadow-black/80 ring-2 ring-black" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Continuous Spectrum Hue Slider */}
            <div className="space-y-2 bg-black/40 border border-white/10 rounded-2xl p-3 sm:p-4">
              <div className="flex items-center justify-between text-xs font-mono">
                <label htmlFor={paintHueId} className="text-slate-200 font-bold flex items-center gap-1.5">
                  <Palette className="w-4 h-4 text-pink-400" />
                  <span>Body Paint Spectrum (Hue Wheel)</span>
                </label>
                <div className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded-full border border-white/40 shadow-sm"
                    style={{ backgroundColor: customization.bodyColor }}
                  />
                  <span className="font-mono text-slate-300 font-bold">{bodyHue}°</span>
                </div>
              </div>

              <input
                id={paintHueId}
                type="range"
                min="0"
                max="360"
                step="1"
                value={bodyHue}
                onChange={(e) => handleBodyHueChange(parseInt(e.target.value, 10))}
                className="w-full h-3 rounded-lg appearance-none cursor-pointer"
                style={{
                  background:
                    'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)',
                }}
              />

              <div className="pt-1 flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Custom Precise Hex:</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={customization.bodyColor}
                    onChange={(e) => {
                      const hex = e.target.value;
                      setBodyHue(hexToHue(hex));
                      onUpdateCustomization({
                        ...customization,
                        bodyColor: hex,
                        accentColor: hex,
                      });
                    }}
                    className="w-7 h-7 rounded-lg bg-transparent border border-white/20 cursor-pointer overflow-hidden"
                  />
                  <input
                    type="text"
                    value={customization.bodyColor}
                    onChange={(e) => {
                      const hex = e.target.value;
                      if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
                        setBodyHue(hexToHue(hex));
                      }
                      onUpdateCustomization({
                        ...customization,
                        bodyColor: hex,
                      });
                    }}
                    className="w-20 px-2 py-1 rounded-lg bg-black/60 border border-white/20 text-center font-mono text-xs text-white"
                  />
                </div>
              </div>
            </div>

            {/* Metallic & Roughness Side-by-Side */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Metallic Sheen */}
              <div className="space-y-1.5 bg-black/40 border border-white/10 rounded-2xl p-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <label htmlFor={metallicId} className="text-slate-200 font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Metallic Lustre</span>
                  </label>
                  <span className="text-cyan-300 font-bold">{Math.round(customization.metalness * 100)}%</span>
                </div>
                <input
                  id={metallicId}
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.02"
                  value={customization.metalness}
                  onChange={(e) => {
                    playTick(1.0);
                    onUpdateCustomization({
                      ...customization,
                      metalness: parseFloat(e.target.value),
                    });
                  }}
                  className="w-full h-2 rounded-lg bg-slate-800 appearance-none cursor-pointer accent-cyan-400"
                />
              </div>

              {/* Clearcoat Roughness */}
              <div className="space-y-1.5 bg-black/40 border border-white/10 rounded-2xl p-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <label htmlFor={roughnessId} className="text-slate-200 font-bold flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Clearcoat Gloss</span>
                  </label>
                  <span className="text-emerald-300 font-bold">
                    {Math.round((1 - customization.roughness) * 100)}%
                  </span>
                </div>
                <input
                  id={roughnessId}
                  type="range"
                  min="0.04"
                  max="0.85"
                  step="0.02"
                  value={customization.roughness}
                  onChange={(e) => {
                    playTick(1.0);
                    onUpdateCustomization({
                      ...customization,
                      roughness: parseFloat(e.target.value),
                    });
                  }}
                  className="w-full h-2 rounded-lg bg-slate-800 appearance-none cursor-pointer accent-emerald-400"
                />
              </div>
            </div>

            {/* Neon Underglow Hue & Animation Mode */}
            <div className="space-y-2 bg-black/40 border border-white/10 rounded-2xl p-3 sm:p-4">
              <div className="flex items-center justify-between text-xs font-mono">
                <label htmlFor={underglowHueId} className="text-slate-200 font-bold flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-cyan-400" />
                  <span>Ground Neon Underglow</span>
                </label>
                <div className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded-full border border-white/40 shadow-sm"
                    style={{ backgroundColor: customization.underglowColor }}
                  />
                  <span className="font-mono text-slate-300 font-bold">{underglowHue}°</span>
                </div>
              </div>
              <input
                id={underglowHueId}
                type="range"
                min="0"
                max="360"
                step="1"
                value={underglowHue}
                onChange={(e) => handleUnderglowHueChange(parseInt(e.target.value, 10))}
                className="w-full h-2.5 rounded-lg appearance-none cursor-pointer"
                style={{
                  background:
                    'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)',
                }}
              />

              {/* Underglow Animation Modes */}
              <div className="pt-2 flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Underglow FX Mode:</span>
                <div className="flex items-center gap-1.5">
                  {(['solid', 'pulse', 'rainbow'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        playTick(1.2);
                        onUpdateCustomization({
                          ...customization,
                          underglowMode: mode,
                        });
                      }}
                      className={`px-2.5 py-1 rounded-lg uppercase text-[10px] font-bold border transition-all cursor-pointer ${
                        (customization.underglowMode || 'solid') === mode
                          ? 'bg-cyan-600 border-cyan-400 text-white shadow-md shadow-cyan-600/30'
                          : 'bg-black/40 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 3: GRAPHICS QUALITY (LOW-END TO ULTRA 4K) */}
        {/* =================================================================== */}
        {activeTab === 'graphics' && (
          <div className="space-y-3 animate-in fade-in duration-200">
            <div className="text-xs text-slate-300">
              Choose <strong className="text-white">Low-End</strong> for maximum FPS on budget phones, or <strong className="text-white">High-End / Ultra 4K</strong> for dynamic shadows, reflections, and full Himalayan draw distance.
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(['low', 'medium', 'high', 'ultra'] as GraphicQuality[]).map((tier) => {
                const cfg = GRAPHICS_PRESETS[tier];
                const isSelected = quality === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => {
                      playTick(1.2);
                      onChangeQuality?.(tier);
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all active:scale-[0.98] cursor-pointer space-y-2 ${
                      isSelected
                        ? 'bg-rose-600/20 border-rose-400 shadow-lg shadow-rose-900/20'
                        : 'bg-black/45 hover:bg-white/5 border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-white">{cfg.label}</span>
                      {isSelected && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold">
                          Active
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-amber-300 font-medium">{cfg.tagline}</div>
                    <div className="grid grid-cols-2 gap-1 pt-1 text-[10px] font-mono text-slate-400">
                      <span>Scale: {Math.round(cfg.pixelRatioCap * 100)}%</span>
                      <span>Shadows: {cfg.shadowsEnabled ? `${cfg.shadowMapSize}px` : 'Off'}</span>
                      <span>Traffic: {cfg.maxVisibleTraffic} cars</span>
                      <span>Draw: {cfg.maxDrawDistance}m</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 4: REAL-TIME DYNO CURVE */}
        {/* =================================================================== */}
        {activeTab === 'dyno' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="bg-black/60 border border-white/10 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  <span className="font-bold text-white uppercase">Dynamometer Output Chart</span>
                </div>
                <div className="flex items-center gap-3 text-[10px]">
                  <span className="flex items-center gap-1 text-cyan-400">
                    <span className="w-2 h-0.5 bg-cyan-400 inline-block" /> Horsepower
                  </span>
                  <span className="flex items-center gap-1 text-amber-400">
                    <span className="w-2 h-0.5 bg-amber-400 inline-block" /> Torque (Nm)
                  </span>
                </div>
              </div>

              {/* Dyno SVG Graph */}
              <div className="w-full h-36 bg-[#080b11] border border-white/10 rounded-xl p-2 relative overflow-hidden">
                <svg className="w-full h-full" viewBox="0 0 400 120" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="hpGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#00f0ff" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  {/* Grid Lines */}
                  <line x1="0" y1="30" x2="400" y2="30" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                  <line x1="0" y1="60" x2="400" y2="60" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                  <line x1="0" y1="90" x2="400" y2="90" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                  <line x1="100" y1="0" x2="100" y2="120" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                  <line x1="200" y1="0" x2="200" y2="120" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                  <line x1="300" y1="0" x2="300" y2="120" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />

                  {/* Dynamic Horsepower Curve */}
                  {(() => {
                    const mult = customization.accelMult;
                    const peakY = Math.max(10, 80 - mult * 32);
                    const hpPath = `M 10,110 Q 120,${peakY + 20} 240,${peakY} T 390,${peakY + 12}`;
                    const hpArea = `${hpPath} L 390,115 L 10,115 Z`;
                    const tqPath = `M 10,95 Q 80,${peakY + 10} 180,${peakY + 15} T 390,105`;
                    return (
                      <>
                        <path d={hpArea} fill="url(#hpGrad)" />
                        <path d={hpPath} fill="none" stroke="#00f0ff" strokeWidth="2.5" />
                        <path d={tqPath} fill="none" stroke="#ffaa00" strokeWidth="2" strokeDasharray="4 2" />
                      </>
                    );
                  })()}
                </svg>

                <div className="absolute bottom-1 left-3 right-3 flex justify-between text-[8px] font-mono text-slate-500">
                  <span>1,000 RPM</span>
                  <span>3,500 RPM</span>
                  <span>6,000 RPM</span>
                  <span>8,500 RPM (Redline)</span>
                </div>
              </div>

              {/* Extended Dyno Metrics */}
              <div className="grid grid-cols-3 gap-2 font-mono text-center text-xs">
                <div className="p-2 rounded-xl bg-black/40 border border-white/5">
                  <div className="text-[9px] text-slate-400">EST 1/4 MILE</div>
                  <div className="font-bold text-amber-300">{estQuarterMile}s</div>
                </div>
                <div className="p-2 rounded-xl bg-black/40 border border-white/5">
                  <div className="text-[9px] text-slate-400">EST WEIGHT</div>
                  <div className="font-bold text-slate-200">1,280 KG</div>
                </div>
                <div className="p-2 rounded-xl bg-black/40 border border-white/5">
                  <div className="text-[9px] text-slate-400">DRIVETRAIN</div>
                  <div className="font-bold text-cyan-300">AWD TORQUE-VECTOR</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Live Dyno Telemetry Metrics Bar */}
        <div className="grid grid-cols-4 gap-2 text-center font-mono text-xs bg-black/60 border border-white/10 rounded-2xl p-3">
          <div>
            <div className="text-[9px] text-slate-400 uppercase">Power Output</div>
            <div className="text-sm font-bold text-white">{estHp} HP</div>
          </div>
          <div>
            <div className="text-[9px] text-slate-400 uppercase">0-100 KM/H</div>
            <div className="text-sm font-bold text-amber-300">{estZeroToHundred}s</div>
          </div>
          <div>
            <div className="text-[9px] text-slate-400 uppercase">Top Velocity</div>
            <div className="text-sm font-bold text-cyan-300">{estTopSpeedKmh} KM/H</div>
          </div>
          <div>
            <div className="text-[9px] text-slate-400 uppercase">Lateral Grip</div>
            <div className="text-sm font-bold text-emerald-300">{estLateralG} G</div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            id="reset-factory-tuning-btn"
            type="button"
            onClick={() => {
              playTick(0.8);
              onResetDefaults();
            }}
            className="py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white font-mono text-xs font-semibold flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Factory</span>
          </button>

          <button
            id="apply-and-drive-btn"
            type="button"
            onClick={() => {
              playTick(1.2);
              onClose();
            }}
            className="flex-1 py-3 px-5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyan-600/30 active:scale-98 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Apply & Resume Drive [Esc]</span>
          </button>
        </div>
      </div>
    </div>
  );
}
