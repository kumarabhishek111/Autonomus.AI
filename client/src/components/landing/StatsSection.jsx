import { Mail, Target, TrendingUp, Users } from "lucide-react";
import AnimatedCounter from "../ui/AnimatedCounter";

const STATS = [
  {
    icon: Mail,
    iconColor: "text-indigo-400",
    target: 180000,
    suffix: "+",
    label: "Applications sent",
    caption: "Personalized emails delivered so far",
  },
  {
    icon: Target,
    iconColor: "text-emerald-400",
    target: 2000,
    suffix: "+",
    label: "Interviews landed",
    caption: "And counting this month",
  },
  {
    icon: Users,
    iconColor: "text-purple-400",
    target: 600,
    suffix: "+",
    label: "Monthly per user",
    caption: "Avg. applications per subscriber",
  },
  {
    icon: TrendingUp,
    iconColor: "text-amber-400",
    target: 98,
    suffix: "%",
    label: "Inbox delivery",
    caption: "Land in Primary, not Spam",
  },
];

export default function StatsSection() {
  return (
    <section
      aria-label="Platform statistics"
      className="bg-[#0a2540] bg-grid-dark py-20 md:py-24 text-white"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur-sm transition-colors hover:bg-white/[0.08]"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                  <Icon className={`h-5 w-5 ${stat.iconColor}`} />
                </span>

                <div className="mt-5 text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  <AnimatedCounter target={stat.target} suffix={stat.suffix} />
                </div>

                <div className="mt-2 text-sm font-semibold text-white">{stat.label}</div>
                <div className="mt-1 text-xs text-slate-400">{stat.caption}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
