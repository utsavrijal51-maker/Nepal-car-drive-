import React, { useState } from 'react';
import {
  Globe,
  Sparkles,
  ExternalLink,
  Copy,
  Check,
  X,
  Trophy,
  Flame,
  Zap,
  Briefcase,
  ShieldCheck,
  Terminal,
} from 'lucide-react';

interface WiningFreeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenHire?: () => void;
  onOpenReel?: () => void;
  onApplyGoldSpec?: () => void;
  onRefillNitro?: () => void;
}

export function WiningFreeModal({
  isOpen,
  onClose,
  onOpenHire,
  onOpenReel,
  onApplyGoldSpec,
  onRefillNitro,
}: WiningFreeModalProps) {
  const [copied, setCopied] = useState(false);
  const [testInput, setTestInput] = useState('');
  const [testFeedback, setTestFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText('https://wining.free.je');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = testInput.trim().toLowerCase();
    if (clean === 'apexhorizon' || clean === 'apex horizon' || clean === 'apex') {
      setTestFeedback('✨ Verified: ApexHorizon keyword recognized! Hypercar Nitrous & Gold Spec Unlocked.');
      if (onApplyGoldSpec) onApplyGoldSpec();
      if (onRefillNitro) onRefillNitro();
    } else if (clean === 'wining.free' || clean === 'wining free' || clean === 'wining') {
      setTestFeedback('✨ Verified: wining.free / wining free keyword recognized! Gold Supercar Perk Unlocked.');
      if (onApplyGoldSpec) onApplyGoldSpec();
      if (onRefillNitro) onRefillNitro();
    } else if (clean === 'hire' || clean === 'hire me' || clean === 'utsav' || clean === 'utsav rijal') {
      setTestFeedback('💼 Opening Developer Hire Profile...');
      setTimeout(() => {
        if (onOpenHire) onOpenHire();
      }, 500);
    } else {
      setTestFeedback(`Typed "${testInput}" – Try typing "apexhorizon", "wining.free", or "hire"!`);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wining-free-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xl animate-in fade-in duration-200 select-none"
    >
      <div className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto bg-gradient-to-b from-[#0e1626] to-[#070b14] border border-cyan-500/40 rounded-3xl p-5 sm:p-7 shadow-[0_0_50px_rgba(6,182,212,0.25)] text-white space-y-5">
        
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close wining.free modal"
          className="absolute top-5 right-5 p-2 rounded-2xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Badge */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-mono font-bold tracking-wider">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>VERIFIED PORTAL: wining.free / wining free</span>
          </div>

          <h2
            id="wining-free-title"
            className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white flex items-center gap-2.5 flex-wrap"
          >
            <span>wining.free</span>
            <span className="text-cyan-400">•</span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">
              wining free
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
            Apex Horizon 4K official web simulation portal. Written, calibrated, and hosted for 
            high-performance 3D racing by <strong className="text-cyan-300">Utsav Rijal</strong>.
          </p>
        </div>

        {/* Direct Link & Domain Card */}
        <div className="p-4 rounded-2xl bg-black/60 border border-white/10 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-400">
            <span className="flex items-center gap-1.5 text-cyan-400 font-semibold">
              <Globe className="w-4 h-4" /> Live Domain URL:
            </span>
            <span className="px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-800/40 text-cyan-300 text-[11px]">
              Active & Indexed
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-900/90 border border-cyan-500/30 text-sm font-mono text-emerald-300">
            <span className="truncate select-all">https://wining.free.je</span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-sans flex items-center gap-1.5 transition-all cursor-pointer"
                title="Copy Link"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <a
                href="https://wining.free.je"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-sans font-bold flex items-center gap-1 transition-all"
              >
                <span>Visit</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Keyword Recognition / Interactive Write Bar */}
        <div className="p-4 rounded-2xl bg-cyan-950/30 border border-cyan-500/20 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-300 font-bold">
            <Terminal className="w-4 h-4 text-cyan-400" />
            <span>Write &quot;wining.free&quot;, &quot;wining free&quot;, or &quot;hire&quot; to test:</span>
          </div>

          <form onSubmit={handleTestSubmit} className="flex gap-2">
            <input
              type="text"
              value={testInput}
              onChange={(e) => setTestInput(e.target.value)}
              placeholder="Write wining.free or wining free..."
              className="flex-1 px-3.5 py-2 rounded-xl bg-black/60 border border-white/15 focus:border-cyan-400 focus:outline-none text-white text-xs font-mono placeholder:text-slate-500"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-xs font-bold transition-all cursor-pointer shadow-lg shadow-cyan-600/20"
            >
              Verify
            </button>
          </form>

          {testFeedback && (
            <p className="text-xs font-mono text-amber-300 animate-in fade-in duration-150">
              {testFeedback}
            </p>
          )}
        </div>

        {/* Keyword Perks & Unlocks */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-bold font-mono">
              <Trophy className="w-4 h-4" />
              <span>Gold Edition Paint</span>
            </div>
            <p className="text-[11px] text-slate-300">
              Apply high-gloss metallic Apex Gold paint & gold underglow optics to your vehicle.
            </p>
            {onApplyGoldSpec && (
              <button
                type="button"
                onClick={onApplyGoldSpec}
                className="mt-1 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-mono font-bold transition-all cursor-pointer w-full text-center"
              >
                Apply Gold Spec
              </button>
            )}
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
            <div className="flex items-center gap-2 text-cyan-300 text-xs font-bold font-mono">
              <Flame className="w-4 h-4 text-cyan-400" />
              <span>Instant Nitro Refill</span>
            </div>
            <p className="text-[11px] text-slate-300">
              Instantly charge your nitrous oxide reservoir to 100% boost pressure.
            </p>
            {onRefillNitro && (
              <button
                type="button"
                onClick={onRefillNitro}
                className="mt-1 px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-xs font-mono font-bold transition-all cursor-pointer w-full text-center"
              >
                Refill 100% Nitro
              </button>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10">
          <div className="text-xs text-slate-400 font-mono">
            Creator: <span className="text-white font-semibold">Utsav Rijal</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap sm:flex-nowrap">
            {onOpenReel && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenReel();
                }}
                className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-gradient-to-r from-pink-600/30 to-purple-600/30 hover:from-pink-600/50 hover:to-purple-600/50 border border-pink-400/50 text-pink-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-pink-600/20"
              >
                <Flame className="w-3.5 h-3.5 text-pink-400" />
                <span>Watch Promo Reel</span>
              </button>
            )}

            {onOpenHire && (
              <button
                type="button"
                onClick={onOpenHire}
                className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-400/40 text-indigo-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Hire Developer</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs font-mono tracking-wider transition-all cursor-pointer shadow-lg shadow-cyan-600/30"
            >
              Resume Game
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
