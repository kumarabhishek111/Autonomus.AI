import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Clock, Mail, ShieldCheck } from "lucide-react";
import Button from "../ui/Button";
import DashboardPreview from "./DashboardPreview";

const ROTATING_PHRASES = [
  "while you sleep",
  "on autopilot",
  "every single month",
  "effortlessly",
];

const TRUST_INDICATORS = [
  { icon: ShieldCheck, text: "Sent from your Gmail", color: "text-emerald-500" },
  { icon: Clock, text: "Setup in 3 minutes", color: "text-[#635bff]" },
  { icon: Mail, text: "Lands in Primary inbox", color: "text-amber-500" },
];

export default function HeroSection() {
  const [phraseIndex, setPhraseIndex] = useState(0);

  // Cycle the purple hero phrase every 2.6 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % ROTATING_PHRASES.length);
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  return (
    <section id="home" className="relative overflow-hidden bg-white">
      {/* Subtle ambient radial glows (lavender + mint) matching reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 h-[460px] w-[460px] rounded-full bg-[#635bff]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 right-0 h-[420px] w-[420px] rounded-full bg-emerald-400/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-6 py-12 md:py-20 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Copy & CTAs */}
          <div className="lg:col-span-6">
            {/* Pulsing Social Proof Badge */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#e6e8f0] bg-white/90 px-3.5 py-1.5 text-[13px] font-medium text-[#0a2540] shadow-sm"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span>2,000+ interviews landed this month</span>
            </motion.div>

            {/* Hero H1 with rotating phrase */}
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="mt-6 text-[40px] sm:text-[52px] lg:text-[56px] xl:text-[64px] font-bold leading-[1.1] tracking-[-0.035em] text-[#0a2540]"
            >
              <span className="block">600 job applications</span>
              <span className="block min-h-[1.15em] text-[#635bff]">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={ROTATING_PHRASES[phraseIndex]}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28 }}
                    className="inline-block"
                  >
                    {ROTATING_PHRASES[phraseIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="mt-6 max-w-xl text-[17px] md:text-[18px] leading-relaxed text-[#425466]"
            >
              Your AI agent sends{" "}
              <strong className="font-semibold text-[#0a2540]">
                personalized emails from your Gmail
              </strong>{" "}
              to recruiters who just posted jobs — so you wake up to interview invites, not job
              boards.
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.15 }}
              className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5"
            >
              <Button to="/signup" variant="primary" size="lg">
                Start Free — 7 Day Trial
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button href="#how-it-works" variant="glass" size="lg">
                See how it works
              </Button>
            </motion.div>

            {/* Trust Indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-[13px] font-medium text-[#425466]"
            >
              {TRUST_INDICATORS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.text} className="inline-flex items-center gap-2">
                    <Icon className={`h-4 w-4 ${item.color}`} />
                    <span>{item.text}</span>
                  </div>
                );
              })}
            </motion.div>
          </div>

          {/* Right Column: Dashboard Preview */}
          <div className="lg:col-span-6 lg:pl-4">
            <DashboardPreview />
          </div>
        </div>
      </div>
    </section>
  );
}
