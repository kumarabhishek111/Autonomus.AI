import { Link } from "react-router-dom";
import { Linkedin, Twitter } from "lucide-react";
import Logo from "../ui/Logo";

const PRODUCT_LINKS = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Pricing", href: "/#pricing" },
  { label: "FAQ", href: "/#faq" },
];

const COMPANY_LINKS = [
  { label: "Log in", to: "/login" },
  { label: "Get Started", to: "/signup" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Support", href: "/#faq" },
];

const LEGAL_LINKS = [
  { label: "Privacy Policy", to: "/privacy" },
  { label: "Terms of Service", to: "/terms" },
  { label: "OAuth & Security", href: "/#faq" },
];

export default function Footer() {
  return (
    <footer className="bg-[#0a2540] border-t border-white/10 text-slate-300">
      <div className="mx-auto max-w-7xl px-6 py-14 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Logo darkBackground />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Automate your job applications with AI. Upload your resume, connect your Gmail
              securely via OAuth 2.0, and let our agent draft personalized recruiter emails for
              your approval every day.
            </p>

            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Autonomus.AI on X"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Twitter className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Autonomus.AI on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* PRODUCT */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-bold tracking-widest uppercase text-white">PRODUCT</h3>
            <ul className="mt-4 space-y-3 text-sm">
              {PRODUCT_LINKS.map((item) => (
                <li key={item.label}>
                  <a href={item.href} className="text-slate-400 transition-colors hover:text-white">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* COMPANY */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-bold tracking-widest uppercase text-white">COMPANY</h3>
            <ul className="mt-4 space-y-3 text-sm">
              {COMPANY_LINKS.map((item) => (
                <li key={item.label}>
                  {item.to ? (
                    <Link to={item.to} className="text-slate-400 transition-colors hover:text-white">
                      {item.label}
                    </Link>
                  ) : (
                    <a
                      href={item.href}
                      className="text-slate-400 transition-colors hover:text-white"
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* LEGAL */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-bold tracking-widest uppercase text-white">LEGAL</h3>
            <ul className="mt-4 space-y-3 text-sm">
              {LEGAL_LINKS.map((item) => (
                <li key={item.label}>
                  {item.to ? (
                    <Link to={item.to} className="text-slate-400 transition-colors hover:text-white">
                      {item.label}
                    </Link>
                  ) : (
                    <a
                      href={item.href}
                      className="text-slate-400 transition-colors hover:text-white"
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-400 sm:flex-row">
          <p>© 2026 Autonomus.AI. All rights reserved.</p>
          <p>Built for job seekers, by job seekers.</p>
        </div>
      </div>
    </footer>
  );
}
