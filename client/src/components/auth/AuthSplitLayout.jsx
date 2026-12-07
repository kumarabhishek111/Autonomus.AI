import { Check, Star, TrendingUp } from "lucide-react";
import Logo from "../ui/Logo";

/**
 * Shared split-screen layout matching the reference /login and /signup pages.
 * `panelSide="right"` is used for Login; `panelSide="left"` is used for Signup.
 */
export default function AuthSplitLayout({ panelSide = "right", children }) {
  const darkPanel = (
    <aside className="hidden lg:flex flex-col justify-between bg-[#0a2540] bg-grid-dark p-12 text-white relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#635bff]/25 blur-3xl"
      />

      <div className="relative">
        <Logo darkBackground />
      </div>

      {panelSide === "right" ? (
        /* Login Right Panel: "Your AI agent has been busy." */
        <div className="relative my-auto space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <TrendingUp className="h-3.5 w-3.5" /> Live Agent Activity
          </span>
          <h2 className="text-3xl font-bold tracking-tight leading-snug">
            Your AI agent has been busy.
          </h2>
          <p className="text-sm leading-relaxed text-slate-300 max-w-md">
            Log in to review AI-personalized recruiter drafts, track delivery status, and monitor
            incoming interview invites.
          </p>

          <div className="space-y-3 pt-2 max-w-sm">
            {[
              { label: "Emails sent this month", value: "547", accent: "text-white" },
              { label: "Primary inbox delivery", value: "98%", accent: "text-emerald-400" },
              { label: "Interviews landed", value: "12", accent: "text-amber-400" },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3.5"
              >
                <span className="text-sm text-slate-300">{row.label}</span>
                <span className={`text-lg font-bold ${row.accent}`}>{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Signup Left Panel: 4 Feature Bullets + Priya Sharma Testimonial */
        <div className="relative my-auto space-y-8">
          <div>
            <h2 className="text-3xl font-bold tracking-tight leading-snug">
              Start landing interviews on autopilot.
            </h2>
            <ul className="mt-6 space-y-3.5 text-sm text-slate-200">
              {[
                "Upload your PDF resume once — zero repetitive forms",
                "AI writes personalized emails tailored to each job",
                "Connect Gmail securely with Google OAuth 2.0",
                "Review and approve every email before it sends",
              ].map((bullet) => (
                <li key={bullet} className="flex items-center gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#635bff] text-white">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
            <div className="flex items-center gap-1 text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-current" />
              ))}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-200">
              &ldquo;600+ applications went out in my first month. I got 8 interview calls without
              writing a single email.&rdquo;
            </p>
            <div className="mt-4 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#635bff]/30 text-xs font-bold text-indigo-200">
                PS
              </span>
              <div>
                <div className="text-sm font-semibold text-white">Priya Sharma</div>
                <div className="text-xs text-slate-400">
                  Frontend Developer · Landed role at Razorpay
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="relative text-xs text-slate-400">
        © 2026 Autonomus.AI · Protected with Google OAuth 2.0 & JWT
      </div>
    </aside>
  );

  const formPanel = (
    <main className="flex flex-col justify-center bg-white px-6 py-12 sm:px-12 lg:px-16">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 lg:hidden">
          <Logo />
        </div>
        {children}
      </div>
    </main>
  );

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {panelSide === "left" ? (
        <>
          {darkPanel}
          {formPanel}
        </>
      ) : (
        <>
          {formPanel}
          {darkPanel}
        </>
      )}
    </div>
  );
}
