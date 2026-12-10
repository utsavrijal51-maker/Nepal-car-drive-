import { CheckCircle2, GitBranch } from 'lucide-react';
import { motion } from 'motion/react';
import { PROCESS_STEPS } from '../data/siteData';

export function ProcessSection() {
  return (
    <section id="process" className="py-20 md:py-28 border-t border-[#1e2330] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-2xl mx-auto space-y-3 mb-16"
        >
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-400 font-semibold">
            <GitBranch className="w-3.5 h-3.5" />
            Execution Methodology
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold font-display text-white tracking-tight">
            How ideas become production reality.
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            A transparent four-phase delivery cycle that eliminates guesswork, minimizes revisions, and guarantees on-time deployment.
          </p>
        </motion.div>

        {/* Process Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {PROCESS_STEPS.map((step, idx) => (
            <motion.div
              key={step.number}
              id={`process-step-${step.number}`}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="bg-[#11141b] border border-[#1f2535] hover:border-slate-500/50 rounded-2xl p-6 flex flex-col justify-between space-y-5 transition-all duration-200 hover:-translate-y-1 relative"
            >
              <div className="space-y-4">
                {/* Step Top badge */}
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xl font-bold text-blue-400">
                    {step.number}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#161a25] border border-[#242b3d] text-slate-400 uppercase">
                    {step.phase}
                  </span>
                </div>

                {/* Step Title */}
                <h3 className="text-lg font-bold font-display text-white leading-snug">
                  {step.title}
                </h3>

                {/* Step Description */}
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-sans">
                  {step.description}
                </p>
              </div>

              {/* Step Deliverables */}
              <div className="pt-4 border-t border-[#1a1f2c] space-y-2">
                <div className="text-[11px] font-mono text-slate-500 uppercase tracking-wider">
                  Deliverables:
                </div>
                {step.deliverables.map((del, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate">{del}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom SLA callout */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-30px' }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="mt-12 text-center"
        >
          <div className="inline-flex flex-wrap items-center justify-center gap-6 px-6 py-3 rounded-xl bg-[#12151d] border border-[#1e2332] text-xs text-slate-400">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              Weekly milestone previews on private staging
            </span>
            <span className="text-slate-600 hidden sm:inline">|</span>
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-400"></span>
              Full repository transfer & clean documentation
            </span>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
