import { motion } from "framer-motion";
import { Check, FileText, Send, Settings, Upload, Zap } from "lucide-react";
import SectionHeader from "../ui/SectionHeader";

const STEPS = [
  {
    number: "01",
    icon: Upload,
    iconBg: "bg-[#635bff]/10 text-[#635bff]",
    title: "Upload your resume",
    description:
      "Drop your PDF. Our AI extracts your skills, experience, and links in seconds — zero forms to fill out.",
    preview: (
      <div className="mt-6 rounded-xl border border-[#e6e8f0] bg-[#f8fafc] p-3.5">
        <div className="flex items-center justify-between text-xs font-semibold text-[#0a2540]">
          <span className="inline-flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5 text-[#635bff]" /> resume_2025.pdf
          </span>
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white">
            <Check className="h-2.5 w-2.5" strokeWidth={3} />
          </span>
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#e6e8f0]">
          <div className="h-full w-full rounded-full bg-emerald-500" />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {["REACT", "TYPESCRIPT", "NODE.JS", "3 YRS EXP"].map((skill) => (
            <span
              key={skill}
              className="rounded-md border border-[#e6e8f0] bg-white px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#425466]"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>
    ),
  },
  {
    number: "02",
    icon: Settings,
    iconBg: "bg-indigo-50 text-indigo-600",
    title: "Pick your role & connect Gmail",
    description:
      "Select your target category, connect Gmail securely with Google OAuth 2.0, and you're done. Under 3 minutes.",
    preview: (
      <div className="mt-6 space-y-2.5 rounded-xl border border-[#e6e8f0] bg-[#f8fafc] p-3.5">
        <div className="flex items-center justify-between rounded-lg border border-[#635bff]/30 bg-white px-3 py-2 text-xs font-semibold text-[#0a2540]">
          <span className="inline-flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-[#635bff] fill-current" /> Software Developer
          </span>
          <Check className="h-3.5 w-3.5 text-[#635bff]" />
        </div>
        <div className="flex items-center justify-between rounded-lg border border-[#e6e8f0] bg-white px-3 py-2 text-xs">
          <span className="font-medium text-[#425466]">you@gmail.com</span>
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
            CONNECTED
          </span>
        </div>
      </div>
    ),
  },
  {
    number: "03",
    icon: Send,
    iconBg: "bg-emerald-50 text-emerald-600",
    title: "Wake up to interview invites",
    description:
      "Review and approve personalized emails every morning. Reach recruiters who just posted jobs and track replies.",
    preview: (
      <div className="mt-6 space-y-2 rounded-xl border border-[#e6e8f0] bg-[#f8fafc] p-3.5">
        {[
          { company: "TechCorp", badge: "REPLIED", cls: "bg-amber-50 text-amber-700" },
          { company: "DataFlow", badge: "OPENED", cls: "bg-[#635bff]/10 text-[#635bff]" },
          { company: "CloudBase", badge: "DELIVERED", cls: "bg-emerald-50 text-emerald-700" },
        ].map((row) => (
          <div
            key={row.company}
            className="flex items-center justify-between rounded-lg border border-[#e6e8f0] bg-white px-3 py-1.5 text-xs"
          >
            <span className="font-semibold text-[#0a2540]">{row.company}</span>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${row.cls}`}>
              {row.badge}
            </span>
          </div>
        ))}
      </div>
    ),
  },
];

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-t border-[#e6e8f0]/70 bg-[#f8fafc]/60 py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeader
          eyebrow="HOW IT WORKS"
          title="3 minutes to set up. 600+ applications every month."
          subtitle="No forms, no job boards, no copy-pasting. Just results."
        />

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="relative flex flex-col justify-between rounded-2xl border border-[#e6e8f0] bg-white p-7 shadow-sm transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${step.iconBg}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-4xl font-bold tracking-tight text-[#e6e8f0] select-none">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-6 text-lg font-bold tracking-tight text-[#0a2540]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#425466]">
                    {step.description}
                  </p>
                </div>

                {step.preview}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
