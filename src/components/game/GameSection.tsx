import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Gamepad2,
  Sparkles,
  Zap,
  Maximize2,
  Minimize2,
  Cpu,
  Monitor,
  Volume2,
  Trophy,
  Compass,
  Gauge,
} from 'lucide-react';
import { CarGame } from './CarGame';

export function GameSection() {
  const [isMaximized, setIsMaximized] = useState(false);

  return (
    <section id="game" className="py-20 md:py-28 border-t border-[#1e2330] relative overflow-hidden">
      
      {/* Background radial ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-blue-600/10 blur-[130px] pointer-events-none rounded-full"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10"
        >
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold">
              <Gamepad2 className="w-3.5 h-3.5" />
              Open-World 3D Simulation • 4K WebGL
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold font-display text-white tracking-tight">
              Apex Horizon 4K: Open-World Metropolis
            </h2>
            <p className="text-slate-400 max-w-2xl text-sm sm:text-base leading-relaxed">
              Explore an expansive 500m² open-world metropolis with complete 360° driving freedom. Roam across 5 distinct districts—downtown cyber skyscrapers, scenic ocean pier, container stunt docks, airborne mega-ramps, radar speed traps, and holographic collectibles with real-time GPS radar navigation.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="expand-4k-game-mode-btn"
              type="button"
              onClick={() => setIsMaximized(!isMaximized)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#141824] hover:bg-[#1c2234] border border-[#252d42] text-xs font-semibold text-white transition-all shadow-sm active:scale-95"
            >
              {isMaximized ? (
                <>
                  <Minimize2 className="w-4 h-4 text-slate-400" />
                  <span>Exit Fullscreen</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-4 h-4 text-cyan-400" />
                  <span>Fullscreen 4K Immersion</span>
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* The 4K Car Game Stage */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.6 }}
          className="relative"
        >
          <CarGame
            isMaximized={isMaximized}
            onToggleMaximize={() => setIsMaximized((prev) => !prev)}
          />
        </motion.div>

        {/* Feature Highlights Grid */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="bg-[#10131b] border border-[#1e2434] rounded-xl p-4.5 space-y-2">
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-semibold">
              <Compass className="w-4 h-4" />
              <span>500m² Open World Grid</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              5 distinct interconnected city districts featuring high-rise cyber towers, container shipyards, sandy ocean beaches, and arterial highways.
            </p>
          </div>

          <div className="bg-[#10131b] border border-[#1e2434] rounded-xl p-4.5 space-y-2">
            <div className="flex items-center gap-2 text-blue-400 text-xs font-mono font-semibold">
              <Zap className="w-4 h-4" />
              <span>360° Physics & Drift</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Full 360-degree heading navigation, reverse gear, handbrake drift mechanics with tire screech, and airborne physics when launching off stunt ramps.
            </p>
          </div>

          <div className="bg-[#10131b] border border-[#1e2434] rounded-xl p-4.5 space-y-2">
            <div className="flex items-center gap-2 text-purple-400 text-xs font-mono font-semibold">
              <Gauge className="w-4 h-4" />
              <span>Hi-Fi HUD & Tactical Radar</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Calibrated radial SVG speedometer, sequential gear indicator with shift-light LEDs, dynamic RPM tachometer, and a 360° radar sweep mini-map with dual zoom modes.
            </p>
          </div>

          <div className="bg-[#10131b] border border-[#1e2434] rounded-xl p-4.5 space-y-2">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-mono font-semibold">
              <Monitor className="w-4 h-4" />
              <span>4K Ultra & Day/Night</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Toggle between Midnight Cyberpunk, Golden Sunset, and Daylight atmospheres with up to 2.5x high-DPI supersampling and Web Audio synthesizer.
            </p>
          </div>

        </div>

      </div>
    </section>
  );
}
