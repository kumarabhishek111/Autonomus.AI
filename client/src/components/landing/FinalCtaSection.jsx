import { ArrowRight } from "lucide-react";
import Button from "../ui/Button";

export default function FinalCtaSection() {
  return (
    <section className="mx-auto max-w-7xl px-6 pb-20 md:pb-28">
      <div className="relative overflow-hidden rounded-3xl bg-[#0a2540] bg-grid-dark px-6 py-16 sm:px-12 sm:py-20 text-center text-white shadow-2xl">
        {/* Radial indigo glow inside CTA container */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-[340px] w-[520px] -translate-x-1/2 rounded-full bg-[#635bff]/25 blur-3xl"
        />

        <div className="relative mx-auto max-w-2xl">
          <h2 className="text-[30px] md:text-[44px] font-bold tracking-[-0.025em] leading-[1.2] text-white">
            Your next interview is 600 applications away
          </h2>
          <p className="mt-4 text-base md:text-lg leading-relaxed text-slate-300">
            Most users get their first interview invite within 7 days. Set up in 3 minutes, and let
            your AI agent do the rest.
          </p>

          <div className="mt-8 flex justify-center">
            <Button to="/signup" variant="white" size="lg">
              Get Started Free <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <p className="mt-5 text-xs sm:text-sm text-slate-400">
            No credit card required · 7-day free trial · Cancel anytime
          </p>
        </div>
      </div>
    </section>
  );
}
