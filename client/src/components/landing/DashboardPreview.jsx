import { motion } from "framer-motion";
import { CheckCircle2, Mail, Send, Zap } from "lucide-react";

const KPIS = [
  { label: "SENT THIS MONTH", value: "547", color: "text-[#0a2540]" },
  { label: "DELIVERED", value: "98%", color: "text-emerald-600" },
  { label: "INTERVIEWS", value: "12", color: "text-amber-500" },
];

const RECENT_ACTIVITY = [
  {
    initials: "TE",
    avatarBg: "bg-indigo-50 text-[#635bff]",
    role: "Senior React Dev",
    meta: "TechCorp · 2m ago",
    status: "Delivered",
    statusClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  },
  {
    initials: "DA",
    avatarBg: "bg-purple-50 text-purple-700",
    role: "Full Stack Eng",
    meta: "DataFlow · 8m ago",
    status: "Opened",
    statusClass: "bg-[#635bff]/10 text-[#635bff] border-[#635bff]/20",
  },
  {
    initials: "CL",
    avatarBg: "bg-amber-50 text-amber-700",
    role: "Frontend Lead",
    meta: "CloudBase · 14m ago",
    status: "Replied",
    statusClass: "bg-amber-50 text-amber-700 border-amber-200/80",
  },
];

const FLOATING_BADGES = [
  {
    icon: CheckCircle2,
    iconBg: "bg-emerald-50 text-emerald-600",
    text: "18 applications sent this morning",
    position: "sm:-top-4 sm:-left-6",
    delay: 0,
  },
  {
    icon: Send,
    iconBg: "bg-[#635bff]/10 text-[#635bff]",
    text: "98% landed in Primary inbox",
    position: "sm:top-1/2 sm:-right-6 sm:-translate-y-1/2",
    delay: 0.4,
  },
  {
    icon: Mail,
    iconBg: "bg-amber-50 text-amber-600",
    text: '"Let\'s schedule an interview..."',
    position: "sm:-bottom-4 sm:-left-5",
    delay: 0.8,
  },
];

export default function DashboardPreview() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.15 }}
      className="relative mx-auto w-full max-w-[520px]"
    >
      {/* Main macOS-style dashboard frame */}
      <div className="rounded-3xl border border-[#e6e8f0] bg-white p-5 sm:p-6 shadow-[0_24px_60px_-15px_rgba(10,37,64,0.14)]">
        {/* Window Top Bar */}
        <div className="flex items-center justify-between border-b border-[#e6e8f0]/80 pb-4">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </div>

          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0a2540]">
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#635bff] text-white">
              <Zap className="h-3 w-3 fill-current" />
            </span>
            <span>Autonomus.AI</span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            LIVE
          </span>
        </div>

        {/* 3-Column KPI Strip */}
        <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-3">
          {KPIS.map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-2xl border border-[#e6e8f0]/80 bg-[#f8fafc] px-3 py-3.5 text-center sm:text-left"
            >
              <div className="text-[9px] sm:text-[10px] font-bold tracking-wider text-[#425466]">
                {kpi.label}
              </div>
              <div className={`mt-1 text-xl sm:text-2xl font-bold tracking-tight ${kpi.color}`}>
                {kpi.value}
              </div>
            </div>
          ))}
        </div>

        {/* Recent Activity Feed */}
        <div className="mt-5">
          <div className="text-[10px] font-bold tracking-widest uppercase text-[#425466]">
            RECENT ACTIVITY
          </div>

          <div className="mt-3 space-y-2.5">
            {RECENT_ACTIVITY.map((item) => (
              <div
                key={item.role}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#e6e8f0]/80 bg-white px-3.5 py-3 transition-colors hover:border-[#cbd5e1]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${item.avatarBg}`}
                  >
                    {item.initials}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[13px] sm:text-sm font-semibold text-[#0a2540]">
                      {item.role}
                    </div>
                    <div className="truncate text-[11px] sm:text-xs text-[#425466]">{item.meta}</div>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${item.statusClass}`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Floating badges: stacked neatly below card on mobile (<640px) to prevent 375px overflow, floating on sm+ */}
      <div className="mt-3 flex flex-col gap-2 sm:mt-0">
        {FLOATING_BADGES.map((badge) => {
          const Icon = badge.icon;
          return (
            <motion.div
              key={badge.text}
              animate={{ y: [0, -4, 0] }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
                delay: badge.delay,
              }}
              className={`sm:absolute ${badge.position} z-10 flex items-center gap-2.5 rounded-2xl border border-[#e6e8f0] bg-white/95 backdrop-blur-md px-3.5 py-2.5 shadow-lg shadow-[#0a2540]/8`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${badge.iconBg}`}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
              <span className="text-xs font-semibold text-[#0a2540] whitespace-nowrap">
                {badge.text}
              </span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
