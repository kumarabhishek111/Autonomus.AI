const METRICS = [
  { value: "10,000+", label: "Applications sent" },
  { value: "2,400+", label: "Jobs scanned daily" },
  { value: "500+", label: "Active users" },
  { value: "98%", label: "Delivery rate" },
  { value: "15%", label: "Interview rate" },
  { value: "3 min", label: "Setup time" },
];

export default function MetricMarquee() {
  // Duplicate array twice so CSS translateX(-50%) creates a seamless infinite loop
  const items = [...METRICS, ...METRICS];

  return (
    <section
      aria-label="Platform metrics"
      className="relative overflow-hidden border-y border-[#e6e8f0] bg-white py-5"
    >
      {/* Left & right soft white edge fades */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 sm:w-28 bg-gradient-to-r from-white to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 sm:w-28 bg-gradient-to-l from-white to-transparent"
      />

      <div className="animate-marquee-left items-center">
        {items.map((metric, idx) => (
          <div key={`${metric.label}-${idx}`} className="flex items-center">
            <div className="flex items-baseline gap-2.5 px-6 sm:px-8 whitespace-nowrap">
              <span className="text-lg sm:text-xl font-bold tracking-tight text-[#0a2540]">
                {metric.value}
              </span>
              <span className="text-sm font-medium text-[#425466]">{metric.label}</span>
            </div>
            <span className="h-1.5 w-1.5 rounded-full bg-[#e6e8f0]" />
          </div>
        ))}
      </div>
    </section>
  );
}
