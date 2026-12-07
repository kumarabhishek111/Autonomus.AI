import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Clock,
  Mail,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import SectionHeader from "../ui/SectionHeader";

const DISCOVERY_JOBS = [
  {
    initials: "Te",
    role: "Senior React Developer",
    meta: "TechCorp · 2m ago",
    tag: "SOFTWARE DEV",
    tagClass: "bg-[#635bff]/20 text-indigo-200 border-[#635bff]/30",
  },
  {
    initials: "Da",
    role: "ML Engineer",
    meta: "DataFlow AI · 5m ago",
    tag: "AI/ML",
    tagClass: "bg-cyan-500/20 text-cyan-200 border-cyan-400/30",
  },
  {
    initials: "Gr",
    role: "Marketing Manager",
    meta: "GrowthLabs · 8m ago",
    tag: "MARKETING",
    tagClass: "bg-amber-500/20 text-amber-200 border-amber-400/30",
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="mx-auto max-w-7xl px-6 py-20 md:py-28">
      <SectionHeader
        eyebrow="FEATURES"
        title="Your entire job search, running on autopilot"
        subtitle="Three AI systems that find, personalize, and deliver 600+ applications every month — from your own inbox."
      />

      {/* Asymmetric 2-Column Bento Grid */}
      <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Card: Full-Height Dark Navy Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-6 flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0a2540] bg-grid-dark p-7 sm:p-8 text-white shadow-xl"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#635bff]/20 text-indigo-300 border border-[#635bff]/30">
                <Search className="h-5 w-5" />
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-bold tracking-wider text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                LIVE
              </span>
            </div>

            <h3 className="mt-6 text-2xl font-bold tracking-[-0.02em]">
              Smart Job Discovery
            </h3>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
              Every day, our AI scans 2,400+ curated job listings and extracts roles with verified
              recruiter contacts. That&apos;s 72,000+ jobs analyzed every month — so you never miss
              an opportunity.
            </p>

            {/* Embedded Live Job Feed Preview */}
            <div className="mt-6 space-y-2.5">
              {DISCOVERY_JOBS.map((job) => (
                <div
                  key={job.role}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3.5 py-3 backdrop-blur-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-xs font-bold text-white">
                      {job.initials}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-white">{job.role}</div>
                      <div className="truncate text-xs text-slate-400">{job.meta}</div>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wider ${job.tagClass}`}
                  >
                    {job.tag}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 3-Metric Card Footer */}
          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
            <div>
              <div className="text-lg sm:text-xl font-bold">72,000+</div>
              <div className="mt-0.5 text-xs text-slate-400">Jobs scanned monthly</div>
            </div>
            <div>
              <div className="text-lg sm:text-xl font-bold">7</div>
              <div className="mt-0.5 text-xs text-slate-400">Job categories</div>
            </div>
            <div>
              <div className="text-lg sm:text-xl font-bold text-emerald-400">Real-time</div>
              <div className="mt-0.5 text-xs text-slate-400">New jobs every hour</div>
            </div>
          </div>
        </motion.div>

        {/* Right Column: Two Stacked Light Cards */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          {/* Top-Right Card: AI-Powered Personalization */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="flex-1 rounded-2xl border border-[#e6e8f0] bg-white p-7 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#635bff]/10 text-[#635bff]">
                <Sparkles className="h-5 w-5" />
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#635bff]/10 px-2.5 py-1 text-[11px] font-bold text-[#635bff]">
                <Zap className="h-3 w-3 fill-current" /> AI
              </span>
            </div>

            <h3 className="mt-5 text-[18px] font-semibold tracking-[-0.01em] text-[#0a2540]">
              AI-Powered Personalization
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-[#425466]">
              Zero templates. Each of your emails is written from scratch — matching your real
              skills to the exact job description. 98% unique content rate.
            </p>

            {/* Generic vs Autonomus.AI Visual Comparison Widget */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-rose-200/70 bg-rose-50/50 p-3.5">
                <div className="text-[10px] font-bold tracking-wider text-rose-500">GENERIC</div>
                <div className="mt-2.5 space-y-2">
                  <div className="h-2 w-4/5 rounded bg-rose-200/70" />
                  <div className="h-2 w-full rounded bg-rose-200/60" />
                  <div className="h-2 w-3/5 rounded bg-rose-200/50" />
                </div>
              </div>

              <div className="rounded-xl border border-[#635bff]/25 bg-[#635bff]/[0.04] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold tracking-wider text-[#635bff]">
                    AUTONOMUS.AI
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                    <Check className="h-3 w-3" /> 98% unique
                  </span>
                </div>
                <div className="mt-2.5 space-y-2">
                  <div className="h-2 w-11/12 rounded bg-[#635bff]/25" />
                  <div className="h-2 w-full rounded bg-[#635bff]/20" />
                  <div className="h-2 w-4/5 rounded bg-[#635bff]/15" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Bottom-Right Card: Sent From Your Email */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.14 }}
            className="flex-1 rounded-2xl border border-[#e6e8f0] bg-white p-7 shadow-sm transition-shadow hover:shadow-md"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Mail className="h-5 w-5" />
            </span>

            <h3 className="mt-5 text-[18px] font-semibold tracking-[-0.01em] text-[#0a2540]">
              Sent From Your Email
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-[#425466]">
              Every approved email leaves from your Gmail via Google OAuth 2.0 and lands in the
              recruiter&apos;s Primary inbox. No middleman — replies come straight to you.
            </p>

            {/* Email Flow Diagram */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 rounded-xl border border-[#e6e8f0] bg-[#f8fafc] px-4 py-4">
              <span className="rounded-full border border-[#e6e8f0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0a2540] shadow-xs">
                you@gmail.com
              </span>
              <span className="flex items-center gap-1 text-emerald-500">
                <span className="h-0.5 w-5 border-t-2 border-dotted border-emerald-400" />
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700">
                <Check className="h-3.5 w-3.5" /> Primary inbox
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-5 text-xs font-medium text-[#425466]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" /> OAuth 2.0 encrypted
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#635bff]" /> Human-like timing
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
