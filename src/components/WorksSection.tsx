import { useState } from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Project, ProjectCategory } from '../types';
import { PROJECTS } from '../data/siteData';

interface WorksSectionProps {
  onSelectProject: (project: Project) => void;
}

const CATEGORIES: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Works' },
  { id: 'web-apps', label: 'Web Applications' },
  { id: 'design-systems', label: 'Design Systems' },
  { id: 'interactive', label: 'Interactive Systems' },
  { id: 'platforms', label: 'Platforms' },
];

export function WorksSection({ onSelectProject }: WorksSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('all');

  const filteredProjects = activeCategory === 'all'
    ? PROJECTS
    : PROJECTS.filter((p) => p.category === activeCategory);

  return (
    <section id="works" className="py-20 md:py-28 border-t border-[#1e2330] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-400 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
              Selected Work Portfolio
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold font-display text-white tracking-tight">
              Engineered with precision.
            </h2>
            <p className="text-slate-400 max-w-xl text-sm sm:text-base leading-relaxed">
              Explore recent production applications, accessible design systems, and spatial interfaces built for performance at scale.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 flex-wrap bg-[#11141c] p-1.5 rounded-xl border border-[#202636]">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                id={`filter-btn-${cat.id}`}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activeCategory === cat.id
                    ? 'bg-blue-600 text-white shadow-sm font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#181d28]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Project Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => (
              <motion.div
                key={project.id}
                id={`project-card-${project.id}`}
                layout
                initial={{ opacity: 0, y: 24, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: '-40px' }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.45, delay: (index % 3) * 0.08 }}
                onClick={() => onSelectProject(project)}
                className="group bg-[#11141b] border border-[#202636] hover:border-slate-500/50 rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between hover:shadow-xl hover:-translate-y-1 cursor-pointer relative overflow-hidden"
              >
                {/* Subtle top accent highlight bar */}
                <div
                  className="absolute top-0 left-0 right-0 h-1 transition-opacity opacity-75 group-hover:opacity-100"
                  style={{ backgroundColor: project.accentColor }}
                ></div>

                <div className="space-y-4">
                  {/* Meta header */}
                  <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                    <span className="px-2.5 py-1 rounded-md bg-[#161a24] border border-[#242b3c] text-slate-300">
                      {project.categoryLabel}
                    </span>
                    <span>{project.year}</span>
                  </div>

                  {/* Title & Tagline */}
                  <div>
                    <h3 className="text-xl font-bold font-display text-white group-hover:text-blue-300 transition-colors flex items-center justify-between">
                      <span>{project.title}</span>
                      <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                      {project.tagline}
                    </p>
                  </div>

                  {/* Key Metrics Chips */}
                  <div className="grid grid-cols-3 gap-2 py-2 border-y border-[#1b212e] my-3">
                    {project.metrics.map((metric, i) => (
                      <div key={i} className="text-center">
                        <div className="text-sm font-bold font-display text-white" style={{ color: project.accentColor }}>
                          {metric.value}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">{metric.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Tech Pills */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {project.technologies.slice(0, 3).map((tech) => (
                      <span
                        key={tech}
                        className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#141822] text-slate-400 border border-[#1e2433]"
                      >
                        {tech}
                      </span>
                    ))}
                    {project.technologies.length > 3 && (
                      <span className="px-1.5 py-0.5 rounded text-[11px] font-mono text-slate-500">
                        +{project.technologies.length - 3}
                      </span>
                    )}
                  </div>
                </div>

                {/* Bottom Action */}
                <div className="mt-6 pt-3 border-t border-[#181d28] flex items-center justify-between text-xs font-semibold text-blue-400 group-hover:text-blue-300">
                  <span>View Architecture Study</span>
                  <span className="text-slate-500 group-hover:translate-x-1 transition-transform">&rarr;</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Bottom prompt for custom project */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-12 p-6 rounded-2xl bg-[#131620] border border-[#222838] flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3 text-sm text-slate-300 text-center sm:text-left">
            <Sparkles className="w-5 h-5 text-amber-400 shrink-0 hidden sm:block" />
            <span>
              Looking for a custom architecture or technical feasibility assessment for your product?
            </span>
          </div>
          <a
            href="#estimator"
            className="px-4 py-2 rounded-lg bg-[#1c2230] hover:bg-[#252c3d] text-white text-xs sm:text-sm font-medium border border-[#2e374c] transition-colors whitespace-nowrap"
          >
            Calculate Project Scope &rarr;
          </a>
        </motion.div>

      </div>
    </section>
  );
}
