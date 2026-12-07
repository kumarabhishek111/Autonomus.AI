import { Link } from "react-router-dom";
import { Zap } from "lucide-react";

/**
 * Brand logo with purple lightning badge and Autonomus.AI wordmark.
 * Supports `darkBackground` for dark #0a2540 surfaces like the footer.
 */
export default function Logo({ darkBackground = false, onClick }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      className="inline-flex items-center gap-2.5 group focus:outline-none"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#635bff] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
        <Zap className="h-4 w-4 fill-current" strokeWidth={2.2} />
      </span>
      <span
        className={`text-[18px] font-bold tracking-tight ${
          darkBackground ? "text-white" : "text-[#0a2540]"
        }`}
      >
        Autonomus<span className="text-[#635bff]">.AI</span>
      </span>
    </Link>
  );
}
