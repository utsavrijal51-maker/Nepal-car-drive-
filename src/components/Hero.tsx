import { useState } from 'react';
import { ArrowRight, Code2, Sparkles, CheckCircle2, Copy, Check, Gamepad2 } from 'lucide-react';
import { motion } from 'motion/react';
import { SITE_METRICS } from '../data/siteData';

const SPECIALTIES = [
  { id: 'fullstack', label: 'Full-Stack Engineering', tag: 'React 19 & TypeScript', desc: 'Sub-second web applications with bulletproof type safety and reactive state architectures.' },
  { id: 'systems', label: 'Design Systems & Tokens', tag: 'WCAG AAA Accessible', desc: 'Centralized tokens and unified component ecosystems powering high-velocity engineering teams.' },
  { id: 'performance', label: 'Performance Architecture', tag: '99+ Core Web Vitals', desc: 'Surgical bundle reduction, virtualized rendering pipelines, and zero-stutter runtime framerates.' },
  { id: 'interactive', label: 'Interactive Creative Dev', tag: 'WebGL & Canvas', desc: 'Tactile micro-interactions, spatial graphics, and dynamic visual instruments for modern brands.' }
];

export function Hero() {
  const [activeSpecialty, setActiveSpecialty] = useState(0);
  const [copiedCli, setCopiedCli] = useState(false);

  const handleCopyInstall = () => {
    navigator.clipboard.writeText('npx modern-studio-stack init');
    setCopiedCli(true);
    setTimeout(() => setCopiedCli(false), 2000);
  };

  return (
    <section id="hero-section" className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
      {/* Subtle architectural grid background */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(#1e2430_1px,transparent_1px)] [background-size:24px_24px] opacity-40"></div>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-blue-900/10 via-transparent to-transparent -z-10 blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Main Headline & Mission Column */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            
            {/* Studio Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#151922] border border-[#262f40] text-xs font-medium text-slate-300"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
              <span className="font-mono text-blue-400 font-semibold">STUDIO v2.5</span>
              <span className="text-slate-500">|</span>
              <span>Engineering & Product Design Lab</span>
            </motion.div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#f3f4f6] font-display leading-[1.12]">
              Crafting high-performance <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-sky-200">
                web platforms & systems.
              </span>
            </h1>

            {/* Description */}
            <p className="text-lg text-[#9ca3af] leading-relaxed max-w-2xl">
              We partner with forward-thinking teams to build exceptionally fast, beautifully crafted 
              web applications, unified design token architectures, and bespoke digital experiences.
            </p>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                id="hero-play-game-btn"
                href="#game"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm transition-all shadow-lg shadow-cyan-600/25 hover:shadow-cyan-500/40 active:scale-[0.98]"
              >
                <Gamepad2 className="w-4 h-4" />
                <span>Play 4K Open World</span>
              </a>

              <a
                id="hero-explore-works-btn"
                href="#works"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#151821] hover:bg-[#1d222e] text-[#eceef2] border border-[#272e3d] font-semibold text-sm transition-all hover:border-slate-500 active:scale-[0.98]"
              >
                <span>Selected Works</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                id="hero-estimator-btn"
                href="#estimator"
                className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-transparent hover:bg-[#151821] text-slate-300 font-medium text-sm transition-all"
              >
                <Sparkles className="w-4 h-4 text-blue-400" />
                <span>Cost Estimator</span>
              </a>
            </div>

            {/* Quick CLI snippet / Developer stamp */}
            <div className="pt-2 flex items-center gap-3 text-xs text-slate-400 font-mono">
              <span className="text-slate-500">$</span>
              <span className="bg-[#12151c] px-3 py-1.5 rounded-md border border-[#202633] text-slate-300 select-all">
                npx modern-studio-stack init
              </span>
              <button
                id="copy-cli-command-btn"
                type="button"
                onClick={handleCopyInstall}
                className="p-1.5 rounded-md hover:bg-[#1c222e] text-slate-400 hover:text-white transition-colors"
                title="Copy initialization command"
              >
                {copiedCli ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </motion.div>

          {/* Interactive Specialty & Sandbox Preview Column */}
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="bg-[#11141b] border border-[#222836] rounded-2xl p-5 sm:p-6 shadow-xl space-y-5 relative">
              
              {/* Card Header with Terminal Dots */}
              <div className="flex items-center justify-between border-b border-[#1f2533] pb-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
                  <span className="text-xs font-mono text-slate-400 ml-2">architecture-preview.ts</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-blue-400 font-mono">
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Live Sandbox</span>
                </div>
              </div>

              {/* Specialty Selector Tabs */}
              <div className="grid grid-cols-2 gap-2">
                {SPECIALTIES.map((spec, index) => (
                  <button
                    key={spec.id}
                    id={`specialty-tab-${spec.id}`}
                    type="button"
                    onClick={() => setActiveSpecialty(index)}
                    className={`text-left p-2.5 rounded-xl border text-xs transition-all ${
                      activeSpecialty === index
                        ? 'bg-[#182030] border-blue-500/50 text-white font-medium'
                        : 'bg-[#13161f] border-[#1e2330] text-slate-400 hover:text-slate-200 hover:border-[#2b3345]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-[11px] truncate">{spec.label}</span>
                      {activeSpecialty === index && <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>}
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 block truncate">{spec.tag}</span>
                  </button>
                ))}
              </div>

              {/* Active Specialty Details Box */}
              <div className="bg-[#0c0e14] border border-[#1c2230] rounded-xl p-4 font-mono text-xs space-y-3">
                <div className="flex items-center justify-between text-slate-400 text-[11px]">
                  <span>// Discipline Specification</span>
                  <span className="text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Ready for deployment
                  </span>
                </div>
                <p className="text-slate-300 font-sans text-xs leading-relaxed">
                  {SPECIALTIES[activeSpecialty].desc}
                </p>
                <div className="pt-2 border-t border-[#181d28] grid grid-cols-3 gap-2 text-center">
                  <div className="bg-[#12151c] p-2 rounded-lg border border-[#1f2533]">
                    <span className="text-[10px] text-slate-500 block">TYPE SAFETY</span>
                    <span className="text-blue-400 font-semibold text-xs">Strict TS</span>
                  </div>
                  <div className="bg-[#12151c] p-2 rounded-lg border border-[#1f2533]">
                    <span className="text-[10px] text-slate-500 block">LIGHTHOUSE</span>
                    <span className="text-emerald-400 font-semibold text-xs">100 / 100</span>
                  </div>
                  <div className="bg-[#12151c] p-2 rounded-lg border border-[#1f2533]">
                    <span className="text-[10px] text-slate-500 block">RUNTIME</span>
                    <span className="text-amber-400 font-semibold text-xs">Edge Ready</span>
                  </div>
                </div>
              </div>

              {/* Client reassurance quote */}
              <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  Guaranteed sub-second loading
                </span>
                <a href="#about" className="text-blue-400 hover:underline">Read methodology &rarr;</a>
              </div>

            </div>
          </motion.div>

        </div>

        {/* Studio Metrics Row */}
        <motion.div
          id="metrics-bar"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.6, staggerChildren: 0.1 }}
          className="mt-16 sm:mt-20 pt-10 border-t border-[#1e2330] grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8"
        >
          {SITE_METRICS.map((metric, idx) => (
            <motion.div
              key={idx}
              id={`metric-item-${idx}`}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="space-y-1"
            >
              <div className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
                {metric.value}
              </div>
              <div className="text-xs sm:text-sm text-slate-400 font-medium">
                {metric.label}
              </div>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
}
