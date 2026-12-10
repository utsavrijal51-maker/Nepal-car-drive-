import React, { useState } from 'react';
import {
  Briefcase,
  Mail,
  Copy,
  Check,
  X,
  Code2,
  Sparkles,
  ExternalLink,
  Laptop,
  Cpu,
  Globe,
} from 'lucide-react';

interface HireDeveloperModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenWiningFree?: () => void;
}

export function HireDeveloperModal({
  isOpen,
  onClose,
  onOpenWiningFree,
}: HireDeveloperModalProps) {
  const [copied, setCopied] = useState(false);
  const email = 'utsavrijal51@gmail.com';

  if (!isOpen) return null;

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hire-developer-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xl animate-in fade-in duration-200 select-none"
    >
      <div className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto bg-gradient-to-b from-[#11162b] to-[#080c18] border border-indigo-500/40 rounded-3xl p-5 sm:p-7 shadow-[0_0_50px_rgba(99,102,241,0.25)] text-white space-y-5">
        
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close hire modal"
          className="absolute top-5 right-5 p-2 rounded-2xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Profile Header */}
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-400 p-0.5 shadow-xl flex items-center justify-center shrink-0">
            <div className="w-full h-full bg-[#0d1222] rounded-[14px] flex items-center justify-center font-display font-black text-2xl text-transparent bg-clip-text bg-gradient-to-br from-cyan-300 to-indigo-300">
              UR
            </div>
          </div>

          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-mono font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              AVAILABLE FOR HIRE & CONTRACTS
            </div>
            <h2 id="hire-developer-title" className="text-2xl sm:text-3xl font-black font-display text-white">
              Utsav Rijal
            </h2>
            <p className="text-xs sm:text-sm text-indigo-200/90 font-medium">
              Lead 3D WebGL, Simulation &amp; Full-Stack Frontend Engineer
            </p>
          </div>
        </div>

        {/* About & Expertise */}
        <div className="p-4 rounded-2xl bg-black/50 border border-white/10 space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
          <p>
            Creator of <strong className="text-cyan-300 font-semibold">Apex Horizon 4K</strong> (hosted at{' '}
            <span className="text-emerald-300 font-mono">wining.free.je</span>). Specializing in crafting high-fps interactive 3D WebGL experiences, real-time procedural Web Audio engines, and scalable responsive web architectures.
          </p>
        </div>

        {/* Engineering Capabilities Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <div className="flex items-center gap-2 text-cyan-300 font-bold font-mono">
              <Laptop className="w-4 h-4 text-cyan-400" />
              <span>3D WebGL &amp; Physics</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Three.js, custom vertex/fragment shaders, raycasting, dynamic vehicle suspension dynamics, and camera rigs.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <div className="flex items-center gap-2 text-indigo-300 font-bold font-mono">
              <Cpu className="w-4 h-4 text-indigo-400" />
              <span>Procedural Audio &amp; DSP</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Web Audio API, real-time RPM-based multi-oscillator synthesis, harmonic filtering, and exhaust acoustics.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <div className="flex items-center gap-2 text-purple-300 font-bold font-mono">
              <Code2 className="w-4 h-4 text-purple-400" />
              <span>Frontend Architecture</span>
            </div>
            <p className="text-[11px] text-slate-400">
              React 19, TypeScript, Tailwind CSS, Vite, high-performance animation loops, state machines, and micro-interactions.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <div className="flex items-center gap-2 text-emerald-300 font-bold font-mono">
              <Globe className="w-4 h-4 text-emerald-400" />
              <span>Deployment &amp; SEO</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Technical SEO, OpenGraph cards, PWA service workers, JSON-LD Schema.org, and cross-platform optimization.
            </p>
          </div>
        </div>

        {/* Contact Email Action Bar */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/60 to-purple-950/60 border border-indigo-500/30 space-y-3">
          <div className="text-xs font-mono text-indigo-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-bold">
              <Mail className="w-4 h-4 text-indigo-400" /> Direct Contact:
            </span>
            <span className="text-[11px] text-slate-400">Response time &lt; 24h</span>
          </div>

          <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-black/60 border border-white/10 font-mono text-sm text-cyan-300">
            <span className="truncate select-all">{email}</span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-sans flex items-center gap-1.5 transition-all cursor-pointer"
                title="Copy Email"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <a
                href={`mailto:${email}?subject=Project%20Inquiry%20from%20Apex%20Horizon%20wining.free`}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-sans font-bold flex items-center gap-1 transition-all"
              >
                <span>Email</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10">
          {onOpenWiningFree && (
            <button
              type="button"
              onClick={onOpenWiningFree}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-mono underline cursor-pointer"
            >
              ← Back to wining.free portal
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono text-xs font-bold transition-all cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
