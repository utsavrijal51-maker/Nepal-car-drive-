import { useState } from 'react';
import { Calculator, Check, Copy, ArrowDown, Sparkles, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { PROJECT_TYPES, FEATURE_ADDONS, TIMELINE_OPTIONS } from '../data/siteData';

interface ProjectEstimatorProps {
  onApplyToContact: (summary: string, estimatedCost: number) => void;
}

export function ProjectEstimator({ onApplyToContact }: ProjectEstimatorProps) {
  const [selectedType, setSelectedType] = useState<string>(PROJECT_TYPES[0].id);
  const [selectedAddons, setSelectedAddons] = useState<string[]>(['auth-roles']);
  const [selectedTimeline, setSelectedTimeline] = useState<'standard' | 'accelerated' | 'phased'>('standard');
  const [copiedBrief, setCopiedBrief] = useState(false);

  const activeType = PROJECT_TYPES.find((t) => t.id === selectedType) || PROJECT_TYPES[0];
  const activeTimeline = TIMELINE_OPTIONS.find((t) => t.id === selectedTimeline) || TIMELINE_OPTIONS[0];

  const toggleAddon = (addonId: string) => {
    setSelectedAddons((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  // Cost calculation
  const addonsCost = selectedAddons.reduce((total, id) => {
    const addon = FEATURE_ADDONS.find((a) => a.id === id);
    return total + (addon ? addon.price : 0);
  }, 0);

  const rawSubtotal = activeType.basePrice + addonsCost;
  const totalCost = Math.round(rawSubtotal * activeTimeline.multiplier);

  // Timeline calculation
  const addonDays = selectedAddons.reduce((total, id) => {
    const addon = FEATURE_ADDONS.find((a) => a.id === id);
    return total + (addon ? addon.additionalDays : 0);
  }, 0);

  const baseDays = activeType.baseDurationWeeks * 5;
  const rawTotalDays = baseDays + addonDays;
  const adjustedTotalDays = Math.max(10, Math.round(rawTotalDays / activeTimeline.multiplier));
  const estimatedWeeks = (adjustedTotalDays / 5).toFixed(1);

  // Formatted brief text
  const generateBriefText = () => {
    const chosenAddonNames = selectedAddons
      .map((id) => FEATURE_ADDONS.find((a) => a.id === id)?.label)
      .filter(Boolean)
      .join(', ');

    return `PROJECT SCOPE ESTIMATE
--------------------------------
• Project Type: ${activeType.label}
• Timeline Pace: ${activeTimeline.label}
• Estimated Duration: ~${estimatedWeeks} weeks (${adjustedTotalDays} business days)
• Included Add-on Modules: ${chosenAddonNames || 'None'}
• Estimated Investment: $${totalCost.toLocaleString()} USD
--------------------------------
Generated via Modern Web Studio Interactive Scope Builder`;
  };

  const handleCopyBrief = () => {
    navigator.clipboard.writeText(generateBriefText());
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2500);
  };

  const handleTransferToContact = () => {
    onApplyToContact(generateBriefText(), totalCost);
    const contactElem = document.getElementById('contact');
    if (contactElem) {
      contactElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="estimator" className="py-20 md:py-28 border-t border-[#1e2330] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-2xl mx-auto space-y-3 mb-14"
        >
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-400 font-semibold">
            <Calculator className="w-3.5 h-3.5" />
            Interactive Scope & Investment Calculator
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold font-display text-white tracking-tight">
            Transparent pricing. Instant estimates.
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Configure your technical deliverables to see real-time scope estimates, sprint durations, and investment tiers. No hidden charges.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Configuration Form Controls */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-7 space-y-8 bg-[#11141b] border border-[#1f2535] rounded-2xl p-6 sm:p-8"
          >
            
            {/* Step 1: Project Type */}
            <div className="space-y-3">
              <label className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600/30 text-blue-400 inline-flex items-center justify-center text-xs">1</span>
                Select Core Archetype
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PROJECT_TYPES.map((type) => {
                  const isSelected = type.id === selectedType;
                  return (
                    <button
                      key={type.id}
                      id={`estimator-type-${type.id}`}
                      type="button"
                      onClick={() => setSelectedType(type.id)}
                      className={`text-left p-4 rounded-xl border transition-all ${
                        isSelected
                          ? 'bg-[#182030] border-blue-500 text-white shadow-sm'
                          : 'bg-[#131620] border-[#202636] text-slate-300 hover:border-[#2f394d]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-sm font-display">{type.label}</span>
                        {isSelected && <Check className="w-4 h-4 text-blue-400" />}
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                        {type.description}
                      </p>
                      <div className="mt-3 text-xs font-mono text-blue-400 flex items-center justify-between">
                        <span>Base from ${type.basePrice.toLocaleString()}</span>
                        <span className="text-slate-500">~{type.baseDurationWeeks} wks</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Add-on Modules */}
            <div className="space-y-3 pt-4 border-t border-[#1a1f2c]">
              <label className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600/30 text-blue-400 inline-flex items-center justify-center text-xs">2</span>
                Optional Modular Add-ons
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {FEATURE_ADDONS.map((addon) => {
                  const isSelected = selectedAddons.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      id={`estimator-addon-${addon.id}`}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      className={`text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                        isSelected
                          ? 'bg-[#151d2c] border-blue-500/60 text-white'
                          : 'bg-[#131620] border-[#1e2433] text-slate-400 hover:border-[#2a3346]'
                      }`}
                    >
                      <div
                        className={`w-4 h-4 mt-0.5 rounded border flex items-center justify-center shrink-0 ${
                          isSelected ? 'bg-blue-600 border-blue-500 text-white' : 'border-[#2f374a] bg-[#1a1f2b]'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-medium text-slate-200 truncate">{addon.label}</span>
                          <span className="text-xs font-mono text-blue-400">+${addon.price}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5 leading-snug line-clamp-1">
                          {addon.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Timeline Pace */}
            <div className="space-y-3 pt-4 border-t border-[#1a1f2c]">
              <label className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600/30 text-blue-400 inline-flex items-center justify-center text-xs">3</span>
                Desired Sprint Velocity
              </label>

              <div className="grid grid-cols-3 gap-2">
                {TIMELINE_OPTIONS.map((opt) => {
                  const isSelected = selectedTimeline === opt.id;
                  return (
                    <button
                      key={opt.id}
                      id={`estimator-timeline-${opt.id}`}
                      type="button"
                      onClick={() => setSelectedTimeline(opt.id)}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        isSelected
                          ? 'bg-[#182030] border-blue-500 text-white'
                          : 'bg-[#131620] border-[#1e2433] text-slate-400 hover:border-[#2b3346]'
                      }`}
                    >
                      <span className="text-xs font-semibold block">{opt.label}</span>
                      <span className="text-[10px] font-mono text-slate-400 mt-1 block">
                        {opt.multiplier === 1 ? 'Standard Pace' : opt.multiplier > 1 ? '+25% Priority' : '-5% Flexible'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

          </motion.div>

          {/* Live Summary Calculation Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="lg:col-span-5 bg-[#121622] border border-[#232b3d] rounded-2xl p-6 sm:p-8 space-y-6 lg:sticky lg:top-24 shadow-2xl"
          >
            
            <div className="flex items-center justify-between pb-4 border-b border-[#1f2738]">
              <span className="text-xs font-mono uppercase tracking-wider text-blue-400 font-semibold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Live Scope Calculation
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Guaranteed Flat Rate
              </span>
            </div>

            {/* Estimated Price Tag */}
            <div className="space-y-1">
              <div className="text-xs font-mono text-slate-400">ESTIMATED INVESTMENT TIER</div>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-bold font-display text-white">
                  ${totalCost.toLocaleString()}
                </span>
                <span className="text-xs font-mono text-slate-400">USD</span>
              </div>
              <p className="text-xs text-slate-400">
                Includes all milestones, staging deployment, QA testing, and 30 days support.
              </p>
            </div>

            {/* Sprint Duration & Milestones */}
            <div className="p-4 rounded-xl bg-[#0c0e15] border border-[#1b212f] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Estimated Duration:</span>
                <span className="font-mono font-bold text-white text-sm">
                  ~{estimatedWeeks} Weeks ({adjustedTotalDays} days)
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Core Architecture:</span>
                <span className="font-mono text-slate-300">{activeType.label}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Selected Add-ons:</span>
                <span className="font-mono text-blue-400 font-semibold">{selectedAddons.length} Modules</span>
              </div>
            </div>

            {/* Inventory Checklist */}
            <div className="space-y-2 text-xs text-slate-300">
              <div className="font-mono text-slate-500 text-[11px] uppercase tracking-wider">
                Included in this scope:
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Production TypeScript code with strict linting</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Private staging environment with live previews</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Lighthouse 95+ performance optimization</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-2">
              <button
                id="estimator-apply-contact-btn"
                type="button"
                onClick={handleTransferToContact}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-all shadow-md active:scale-[0.99]"
              >
                <span>Prefill Inquiry with this Scope</span>
                <ArrowDown className="w-4 h-4" />
              </button>

              <button
                id="estimator-copy-brief-btn"
                type="button"
                onClick={handleCopyBrief}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#171b26] hover:bg-[#202636] text-slate-300 hover:text-white border border-[#273044] text-xs font-medium transition-colors"
              >
                {copiedBrief ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied Brief to Clipboard!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Structured Scope Brief</span>
                  </>
                )}
              </button>
            </div>

          </motion.div>

        </div>

      </div>
    </section>
  );
}
