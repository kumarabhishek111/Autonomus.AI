import { Link } from "react-router-dom";

const VARIANTS = {
  primary:
    "bg-[#635bff] text-white shadow-lg shadow-[#635bff]/20 hover:bg-[#5249f5]",
  dark: "bg-[#0a2540] text-white shadow-sm hover:bg-[#143456]",
  white: "bg-white text-[#0a2540] shadow-lg hover:bg-slate-50",
  outline:
    "border border-[#e6e8f0] bg-white text-[#0a2540] shadow-sm hover:border-[#cbd5e1] hover:bg-slate-50/70",
  glass:
    "border border-[#e6e8f0] bg-white/60 backdrop-blur-sm text-[#0a2540] shadow-sm hover:bg-white",
};

const SIZES = {
  sm: "px-4 py-2 text-[13px]",
  md: "px-5 py-3 text-[15.2px]",
  lg: "px-6 py-3.5 text-[15.2px]",
};

/**
 * Reusable button primitive that renders as a React Router Link, anchor, or native button.
 */
export default function Button({
  children,
  variant = "primary",
  size = "md",
  pill = false,
  to,
  href,
  className = "",
  ...props
}) {
  const radius = pill ? "rounded-full" : "rounded-xl";
  const classes = `inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 cursor-pointer ${radius} ${VARIANTS[variant]} ${SIZES[size]} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
