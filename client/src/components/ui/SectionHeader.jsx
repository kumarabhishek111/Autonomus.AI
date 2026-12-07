/**
 * Consistent section title block with flanking eyebrow lines, H2 heading, and subtitle.
 */
export default function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = "center",
  dark = false,
}) {
  const isCentered = align === "center";

  return (
    <div className={isCentered ? "mx-auto max-w-2xl text-center" : "max-w-xl text-left"}>
      {eyebrow && (
        <div
          className={`inline-flex items-center gap-3 text-[11px] font-bold tracking-[0.18em] uppercase text-[#635bff] ${
            isCentered ? "justify-center" : ""
          }`}
        >
          <span className="h-[1px] w-6 bg-[#635bff]/40" />
          <span>{eyebrow}</span>
          {isCentered && <span className="h-[1px] w-6 bg-[#635bff]/40" />}
        </div>
      )}

      <h2
        className={`mt-4 text-[30px] md:text-[44px] font-bold tracking-[-0.03em] leading-[1.1] ${
          dark ? "text-white" : "text-[#0a2540]"
        }`}
      >
        {title}
      </h2>

      {subtitle && (
        <p
          className={`mt-4 text-base md:text-[17px] leading-relaxed ${
            dark ? "text-slate-300" : "text-[#425466]"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
