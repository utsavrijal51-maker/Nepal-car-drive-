import { useEffect } from 'react';
import { X, CheckCircle2, Layers, Calendar, User, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { Project } from '../types';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
  onInquire: (projectName: string) => void;
}

export function ProjectModal({ project, onClose, onInquire }: ProjectModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (project) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <motion.div
      id="project-modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        id="project-modal-card"
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="bg-[#11141c] border border-[#232a3b] rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl relative my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1d2332] bg-[#0d1017]">
          <div className="flex items-center gap-3">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: project.accentColor }}
            ></span>
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
              {project.categoryLabel}
            </span>
            <span className="text-slate-600">/</span>
            <span className="text-xs text-slate-400 font-mono">{project.year}</span>
          </div>

          <button
            id="close-project-modal-btn"
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#191e2b] border border-[#262f42] text-slate-400 hover:text-white hover:bg-[#20283a] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[80vh] overflow-y-auto">
          
          {/* Main Title & Client */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h3 className="text-2xl sm:text-3xl font-bold font-display text-white">
                {project.title}
              </h3>
              <div className="flex items-center gap-2 text-xs font-mono bg-[#161a25] px-3 py-1 rounded-full border border-[#242b3c] text-slate-300">
                <User className="w-3.5 h-3.5 text-blue-400" />
                <span>Client: {project.client}</span>
              </div>
            </div>
            <p className="text-base text-slate-300 leading-relaxed font-sans">
              {project.tagline}
            </p>
          </div>

          {/* Key Metrics Banner */}
          <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-[#0c0e14] border border-[#1d2332]">
            {project.metrics.map((m, idx) => (
              <div key={idx} className="text-center">
                <div className="text-xl sm:text-2xl font-bold font-display text-white" style={{ color: project.accentColor }}>
                  {m.value}
                </div>
                <div className="text-[11px] text-slate-400 font-medium">{m.label}</div>
              </div>
            ))}
          </div>

          {/* Architectural Analysis: Challenge & Solution */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#141822] p-4 rounded-xl border border-[#212738] space-y-2">
              <h4 className="text-xs font-mono uppercase tracking-wider text-amber-400 flex items-center gap-1.5 font-semibold">
                <Layers className="w-3.5 h-3.5" />
                The Engineering Challenge
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {project.challenge}
              </p>
            </div>

            <div className="bg-[#141822] p-4 rounded-xl border border-[#212738] space-y-2">
              <h4 className="text-xs font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-1.5 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                The Implemented Solution
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {project.solution}
              </p>
            </div>
          </div>

          {/* Measurable Verified Impact */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
              Verified Business & Technical Outcomes
            </h4>
            <div className="space-y-2">
              {project.impact.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300 bg-[#141824] p-3 rounded-lg border border-[#1f2637]"
                >
                  <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tech Stack Pills */}
          <div className="space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
              Technologies & Standards
            </h4>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-1 rounded-md text-xs font-mono bg-[#161a25] border border-[#262e40] text-slate-300"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-[#0e1118] border-t border-[#1d2332]">
          <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
            <Calendar className="w-3.5 h-3.5" />
            <span>Delivered in {project.year}</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="modal-inquire-similar-btn"
              type="button"
              onClick={() => {
                onInquire(project.title);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold transition-colors shadow-sm"
            >
              <span>Build Something Similar</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </motion.div>
    </motion.div>
  );
}
