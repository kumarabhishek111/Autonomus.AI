import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import SectionHeader from "../ui/SectionHeader";

const FAQ_ITEMS = [
  {
    number: "01",
    question: "How does Autonomus.AI find jobs?",
    answer:
      "You can add jobs directly in your dashboard or browse curated opportunities from permitted job sources. Our AI matches your resume skills against each job description and prepares targeted outreach drafts.",
  },
  {
    number: "02",
    question: "Will recruiters know I used an AI tool?",
    answer:
      "No. Emails are sent directly from your own Gmail address via Google OAuth 2.0, and each message is drafted from scratch around your real experience and the specific job description—never copied from generic templates.",
  },
  {
    number: "03",
    question: "Is it safe to connect my Gmail account?",
    answer:
      "Yes. Autonomus.AI uses official Google OAuth 2.0—we never ask for your Gmail password or app passwords. You explicitly review and approve emails before they are sent, and you can revoke access anytime from your Google Account settings.",
  },
  {
    number: "04",
    question: "How many applications are sent per month?",
    answer:
      "Starter supports up to 300 applications/month (10/day) and Pro supports 600+/month (20/day). Built-in daily sending limits and duplicate-recipient protection keep your account safe and compliant.",
  },
  {
    number: "05",
    question: "Can I choose what kind of jobs to apply to?",
    answer:
      "Yes! You select your target job categories and roles in your dashboard, and you can edit or skip any AI-generated draft before approving it for delivery.",
  },
  {
    number: "06",
    question: "What if I want to stop applications?",
    answer:
      "You are always in control. Because emails require your review/approval and follow daily sending limits, you can pause sending or cancel your subscription anytime with a single click.",
  },
  {
    number: "07",
    question: "Do applications include my portfolio or GitHub?",
    answer:
      "Yes. When you upload your PDF resume, we extract your contact details, GitHub, LinkedIn, and portfolio links so you can edit them once and naturally include them in relevant recruiter emails.",
  },
];

export default function FaqSection() {
  // Single-open accordion; item 01 starts expanded just like the reference site
  const [openIndex, setOpenIndex] = useState(0);

  const toggleItem = (index) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section id="faq" className="mx-auto max-w-4xl px-6 py-20 md:py-28">
      <SectionHeader
        eyebrow="FAQ"
        title="Got questions?"
        subtitle="Here's everything you need to know before your first 600 applications go out."
      />

      <div className="mt-12 space-y-3">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.number}
              className={`rounded-2xl border transition-colors ${
                isOpen
                  ? "border-[#635bff]/35 bg-[#f8fafc]/80 shadow-sm"
                  : "border-[#e6e8f0] bg-white hover:border-[#cbd5e1]"
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleItem(idx)}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span
                    className={`text-xs font-bold tracking-wider ${
                      isOpen ? "text-[#635bff]" : "text-slate-400"
                    }`}
                  >
                    {item.number}
                  </span>
                  <span className="text-[15px] sm:text-base font-semibold text-[#0a2540]">
                    {item.question}
                  </span>
                </div>

                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    isOpen
                      ? "bg-[#635bff] text-white"
                      : "border border-[#e6e8f0] bg-white text-[#425466]"
                  }`}
                >
                  {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-5 pl-14 text-sm leading-relaxed text-[#425466]">
                      {item.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
