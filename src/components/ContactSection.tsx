import { useState, useEffect, FormEvent } from 'react';
import { Send, Check, Copy, Mail, Sparkles, Clock, MessageSquare, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ContactSectionProps {
  prefilledScope: string;
  prefilledCost: number | null;
}

export function ContactSection({ prefilledScope, prefilledCost }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [budget, setBudget] = useState(prefilledCost ? `$${prefilledCost.toLocaleString()}` : '$5,000 - $10,000');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [ticketId, setTicketId] = useState('');

  useEffect(() => {
    if (prefilledScope) {
      setMessage((prev) => (prev ? `${prev}\n\n${prefilledScope}` : prefilledScope));
    }
  }, [prefilledScope]);

  useEffect(() => {
    if (prefilledCost) {
      setBudget(`$${prefilledCost.toLocaleString()} (from Estimator)`);
    }
  }, [prefilledCost]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    const mockId = `STUDIO-${Math.floor(1000 + Math.random() * 9000)}`;
    setTicketId(mockId);
    setSubmitted(true);
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('hello@modernwebstudio.dev');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <section id="contact" className="py-20 md:py-28 border-t border-[#1e2330] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: Direct Contact & Guarantees */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 space-y-6"
          >
            
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-400 font-semibold">
                <Mail className="w-3.5 h-3.5" />
                Initiate Collaboration
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold font-display text-white tracking-tight">
                Let's engineer something remarkable.
              </h2>
              <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
                Whether you need a high-velocity MVP, an accessible design system, or a technical architecture audit, we are ready to build.
              </p>
            </div>

            {/* Email copy card */}
            <div className="bg-[#11141b] border border-[#1f2535] rounded-2xl p-5 space-y-3">
              <div className="text-xs font-mono text-slate-400">DIRECT INQUIRIES</div>
              <div className="flex items-center justify-between gap-3 bg-[#0d1017] p-3 rounded-xl border border-[#1b212e]">
                <div className="flex items-center gap-2 text-sm font-mono text-white select-all">
                  <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>hello@modernwebstudio.dev</span>
                </div>
                <button
                  id="copy-studio-email-btn"
                  type="button"
                  onClick={handleCopyEmail}
                  className="p-2 rounded-lg bg-[#181d28] hover:bg-[#202736] text-slate-300 hover:text-white border border-[#262f40] transition-colors"
                  title="Copy email to clipboard"
                >
                  {copiedEmail ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Guarantees */}
            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 text-xs sm:text-sm text-slate-300">
                <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 mt-0.5">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-white">Guaranteed &lt;24 Hour Response</div>
                  <div className="text-slate-400 text-xs mt-0.5">
                    We review all project briefs within one business day with concrete feasibility feedback.
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 text-xs sm:text-sm text-slate-300">
                <div className="p-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 mt-0.5">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-white">Non-Disclosure Agreement Ready</div>
                  <div className="text-slate-400 text-xs mt-0.5">
                    Mutual NDA executed immediately upon request prior to architectural discussions.
                  </div>
                </div>
              </div>
            </div>

          </motion.div>

          {/* Right Column: Interactive Form */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 bg-[#11141b] border border-[#202636] rounded-2xl p-6 sm:p-8 relative"
          >
            
            <AnimatePresence mode="wait">
            {submitted ? (
              <motion.div
                key="submitted-state"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                id="contact-success-state"
                className="py-12 px-4 text-center space-y-5"
              >
                <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold font-display text-white">
                    Project Brief Received!
                  </h3>
                  <p className="text-sm text-slate-400 max-w-md mx-auto">
                    Thank you, <span className="text-white font-medium">{name}</span>. We have logged your request under reference ticket{' '}
                    <span className="font-mono text-blue-400 font-semibold">{ticketId}</span>.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#0d1017] border border-[#1c2230] text-xs text-slate-300 max-w-md mx-auto text-left font-mono">
                  <div>Status: Queued for Lead Engineer Review</div>
                  <div>Target Contact: {email}</div>
                  <div>Scope Budget: {budget}</div>
                </div>
                <button
                  id="reset-contact-form-btn"
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                    setMessage('');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#171b26] hover:bg-[#202636] border border-[#262f40] text-xs font-semibold text-slate-300 transition-colors"
                >
                  Submit Another Inquiry
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="contact-form-container"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <form
                  id="project-contact-form"
                  onSubmit={handleSubmit}
                  className="space-y-4"
                >
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label htmlFor="contact-name" className="text-xs font-mono uppercase tracking-wider text-slate-400">
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Maya Lin"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#0c0e14] border border-[#1f2638] text-white text-sm focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label htmlFor="contact-email" className="text-xs font-mono uppercase tracking-wider text-slate-400">
                      Work Email *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="maya@company.com"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#0c0e14] border border-[#1f2638] text-white text-sm focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Company / Product */}
                  <div className="space-y-1.5">
                    <label htmlFor="contact-company" className="text-xs font-mono uppercase tracking-wider text-slate-400">
                      Company / Organization
                    </label>
                    <input
                      id="contact-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="e.g. Horizon Labs"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#0c0e14] border border-[#1f2638] text-white text-sm focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>

                  {/* Budget Selector */}
                  <div className="space-y-1.5">
                    <label htmlFor="contact-budget" className="text-xs font-mono uppercase tracking-wider text-slate-400">
                      Target Budget Tier
                    </label>
                    <select
                      id="contact-budget"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#0c0e14] border border-[#1f2638] text-white text-sm focus:outline-none focus:border-blue-500 transition-colors"
                    >
                      <option value="$3,000 - $5,000">$3,000 – $5,000 USD</option>
                      <option value="$5,000 - $10,000">$5,000 – $10,000 USD</option>
                      <option value="$10,000 - $25,000">$10,000 – $25,000 USD</option>
                      <option value="$25,000+">$25,000+ Enterprise</option>
                      {prefilledCost && (
                        <option value={`$${prefilledCost.toLocaleString()} (from Estimator)`}>
                          ${prefilledCost.toLocaleString()} (Calculated in Scope Estimator)
                        </option>
                      )}
                    </select>
                  </div>
                </div>

                {/* Scope / Message */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="contact-message" className="text-xs font-mono uppercase tracking-wider text-slate-400">
                      Project Details / Scope Brief *
                    </label>
                    {prefilledScope && (
                      <span className="text-[11px] font-mono text-emerald-400">
                        ✓ Scope prefilled from estimator
                      </span>
                    )}
                  </div>
                  <textarea
                    id="contact-message"
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about what you are looking to build, desired timeline, key user workflows, or paste your project brief..."
                    className="w-full px-4 py-3 rounded-xl bg-[#0c0e14] border border-[#1f2638] text-white text-sm focus:outline-none focus:border-blue-500 transition-colors font-mono leading-relaxed"
                  ></textarea>
                </div>

                {/* Submit button */}
                <button
                  id="submit-contact-form-btn"
                  type="submit"
                  className="w-full py-3.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-md active:scale-[0.99]"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Project Brief</span>
                </button>

                <p className="text-center text-[11px] text-slate-500">
                  Strictly confidential. No spam, ever.
                </p>

                </form>
              </motion.div>
            )}
            </AnimatePresence>

          </motion.div>

        </div>

      </div>
    </section>
  );
}
