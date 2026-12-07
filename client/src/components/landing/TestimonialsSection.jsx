import { Star } from "lucide-react";

const ROW_ONE = [
  {
    name: "Priya Sharma",
    initials: "PS",
    avatarClass: "bg-indigo-100 text-[#635bff]",
    role: "Frontend Developer · Landed role at Razorpay",
    quote:
      "600+ applications went out in my first month. I got 8 interview calls without writing a single email. This is the unfair advantage every job seeker needs.",
  },
  {
    name: "Rahul Menon",
    initials: "RM",
    avatarClass: "bg-emerald-100 text-emerald-700",
    role: "Full Stack Developer · Hired at a Series B startup",
    quote:
      "Recruiters have no idea it's automated — because every email comes from my Gmail and reads like I spent 20 minutes writing it. Got 3 offers in 5 weeks.",
  },
  {
    name: "Ananya Reddy",
    initials: "AR",
    avatarClass: "bg-purple-100 text-purple-700",
    role: "AI/ML Engineer · Now at Flipkart",
    quote:
      "I went from mass-applying on job boards with 0 replies to 12 interview invites in one month. The AI personalizes every single email — it's not even close to a template.",
  },
];

const ROW_TWO = [
  {
    name: "Karthik Iyer",
    initials: "KI",
    avatarClass: "bg-cyan-100 text-cyan-700",
    role: "AI/ML Engineer · Joining a YC startup",
    quote:
      "It only targets AI/ML roles — not random dev jobs. Out of 600 applications last month, every single one was relevant. That kind of precision is impossible manually.",
  },
  {
    name: "Sneha Patel",
    initials: "SP",
    avatarClass: "bg-amber-100 text-amber-700",
    role: "Marketing Specialist · 3 offers in 4 weeks",
    quote:
      "Setup took 3 minutes. By the next morning, 20 personalized emails were already sent. Two weeks later, I had 3 interview calls lined up. Best ₹1,199 I ever spent.",
  },
  {
    name: "Arjun Das",
    initials: "AD",
    avatarClass: "bg-rose-100 text-rose-700",
    role: "Backend Developer · 4 offers in 6 weeks",
    quote:
      "Manually, I could send maybe 5 applications a day. Autonomus.AI sent 600+ in my first month — all personalized, all from my inbox. The math just makes sense.",
  },
];

function TestimonialCard({ item }) {
  return (
    <article className="mx-3 flex w-[330px] sm:w-[390px] shrink-0 flex-col justify-between rounded-2xl border border-[#e6e8f0] bg-white p-6 shadow-sm">
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-amber-400">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="h-4 w-4 fill-current" />
            ))}
          </div>
          <span className="font-serif text-4xl leading-none text-[#e6e8f0] select-none">”</span>
        </div>

        <p className="mt-3 text-[14.5px] leading-relaxed text-[#0a2540]">
          &ldquo;{item.quote}&rdquo;
        </p>
      </div>

      <div>
        <div className="my-5 border-t border-[#e6e8f0]" />
        <div className="flex items-center gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${item.avatarClass}`}
          >
            {item.initials}
          </span>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold text-[#0a2540]">{item.name}</div>
            <div className="truncate text-xs text-[#425466]">{item.role}</div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function TestimonialsSection() {
  const trackOne = [...ROW_ONE, ...ROW_ONE];
  const trackTwo = [...ROW_TWO, ...ROW_TWO];

  return (
    <section className="overflow-hidden bg-white py-20 md:py-28">
      {/* Split 2-Column Header */}
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-3 text-[11px] font-bold tracking-[0.18em] uppercase text-[#635bff]">
              <span className="h-[1px] w-6 bg-[#635bff]/40" />
              <span>TESTIMONIALS</span>
            </div>
            <h2 className="mt-4 text-[30px] md:text-[44px] font-bold tracking-[-0.03em] leading-[1.1] text-[#0a2540]">
              2,000+ interviews <span className="text-slate-400">and counting</span>
            </h2>
          </div>

          <p className="lg:col-span-5 text-base leading-relaxed text-[#425466]">
            Real results from real job seekers who switched from manual applications to 600+
            automated, personalized emails every month.
          </p>
        </div>
      </div>

      {/* Counter-Scrolling Marquee Rows with Edge Fade Masks */}
      <div className="marquee-pause relative mt-14 space-y-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 md:w-32 bg-gradient-to-r from-white to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 md:w-32 bg-gradient-to-l from-white to-transparent"
        />

        <div className="animate-marquee-left">
          {trackOne.map((item, idx) => (
            <TestimonialCard key={`row1-${item.name}-${idx}`} item={item} />
          ))}
        </div>

        <div className="animate-marquee-right">
          {trackTwo.map((item, idx) => (
            <TestimonialCard key={`row2-${item.name}-${idx}`} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
