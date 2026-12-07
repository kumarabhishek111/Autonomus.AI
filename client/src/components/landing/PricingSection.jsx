import { ArrowRight, Check, Sparkles } from "lucide-react";
import SectionHeader from "../ui/SectionHeader";
import Button from "../ui/Button";

const PLANS = [
  {
    name: "Starter",
    tagline: "300 applications every month",
    price: "₹799",
    cta: "Start Free Trial",
    featured: false,
    features: [
      "300 applications/month (10/day)",
      "1 job category",
      "AI-personalized emails",
      "Email support",
    ],
  },
  {
    name: "Pro",
    tagline: "600+ applications every month",
    price: "₹1,199",
    cta: "Start Pro Trial",
    featured: true,
    badge: "POPULAR",
    features: [
      "600+ applications/month (20/day)",
      "3 job categories",
      "Advanced AI personalization",
      "Priority support",
      "Application analytics",
      "Portfolio & GitHub links",
    ],
  },
  {
    name: "Enterprise",
    tagline: "Unlimited applications, zero limits",
    price: "₹2,499",
    cta: "Contact Sales",
    featured: false,
    features: [
      "Unlimited applications/month",
      "All job categories",
      "Custom email templates",
      "Dedicated account manager",
      "API access",
      "White-label options",
    ],
  },
];

export default function PricingSection() {
  return (
    <section
      id="pricing"
      className="border-t border-[#e6e8f0]/70 bg-[#f8fafc]/60 py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeader
          eyebrow="PRICING"
          title="Less than ₹2 per application"
          subtitle="One subscription. Hundreds of personalized applications. No hidden fees, cancel anytime."
        />

        <div className="mt-14 grid grid-cols-1 items-center gap-6 lg:grid-cols-3">
          {PLANS.map((plan) => {
            const isPro = plan.featured;
            return (
              <div
                key={plan.name}
                className={`relative overflow-hidden rounded-2xl p-8 transition-all duration-200 ${
                  isPro
                    ? "bg-[#0a2540] text-white shadow-2xl ring-1 ring-[#635bff]/50 lg:py-11"
                    : "border border-[#e6e8f0] bg-white text-[#0a2540] shadow-sm hover:shadow-md"
                }`}
              >
                {/* Top gradient accent bar on highlighted Pro card */}
                {isPro && (
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#635bff] via-indigo-400 to-cyan-400" />
                )}

                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xl font-bold tracking-tight">{plan.name}</h3>
                  {plan.badge && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#635bff] px-3 py-1 text-[11px] font-bold tracking-wider text-white">
                      <Sparkles className="h-3 w-3" /> {plan.badge}
                    </span>
                  )}
                </div>

                <p className={`mt-1.5 text-sm ${isPro ? "text-slate-300" : "text-[#425466]"}`}>
                  {plan.tagline}
                </p>

                <div className="mt-6 flex items-baseline gap-1.5">
                  <span className="text-4xl font-bold tracking-[-0.025em]">{plan.price}</span>
                  <span className={`text-sm font-medium ${isPro ? "text-slate-400" : "text-[#425466]"}`}>
                    /mo
                  </span>
                </div>

                <ul className="mt-7 space-y-3.5 text-sm">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                          isPro
                            ? "bg-[#635bff]/20 text-indigo-300"
                            : "bg-emerald-50 text-emerald-600"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </span>
                      <span className={isPro ? "text-slate-200" : "text-[#425466]"}>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  <Button
                    to="/signup"
                    variant={isPro ? "white" : "dark"}
                    size="lg"
                    className="w-full"
                  >
                    {plan.cta} <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-10 text-center text-sm font-medium text-[#425466]">
          7-day money-back guarantee · No questions asked
        </p>
      </div>
    </section>
  );
}
