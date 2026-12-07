import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Logo from "../ui/Logo";
import Button from "../ui/Button";

const NAV_LINKS = [
  { id: "home", label: "Home", href: "#home" },
  { id: "features", label: "Features", href: "#features" },
  { id: "how-it-works", label: "How it works", href: "#how-it-works" },
  { id: "pricing", label: "Pricing", href: "#pricing" },
  { id: "faq", label: "FAQ", href: "#faq" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);

  // Toggle frosted glass header once the user scrolls past top of page
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);

      // Highlight the nav pill corresponding to the section currently near top of viewport
      const offsets = NAV_LINKS.map(({ id }) => {
        const el = document.getElementById(id);
        if (!el) return { id, top: Infinity };
        return { id, top: Math.abs(el.getBoundingClientRect().top - 110) };
      });
      const closest = offsets.reduce((min, curr) => (curr.top < min.top ? curr : min), offsets[0]);
      if (closest && closest.top < Infinity) {
        setActiveId(closest.id);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scrolling while full-screen mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleNavClick = (id) => {
    setActiveId(id);
    setMobileOpen(false);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 h-[72px] transition-all duration-300 ${
          scrolled
            ? "bg-white/85 backdrop-blur-2xl border-b border-[#e6e8f0]/60 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6">
          {/* Left: Brand */}
          <Logo onClick={() => handleNavClick("home")} />

          {/* Center: Desktop Pill Nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 rounded-full border border-[#e6e8f0] bg-[#f8fafc]/80 p-1"
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => handleNavClick(item.id)}
                  className={`rounded-full px-3.5 py-1.5 text-[13px] transition-all duration-200 ${
                    isActive
                      ? "bg-white font-semibold text-[#0a2540] shadow-sm border border-[#e6e8f0]/70"
                      : "font-medium text-[#425466] hover:text-[#0a2540]"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right: Desktop Auth CTAs */}
          <div className="hidden md:flex items-center gap-2.5">
            <Button to="/login" variant="outline" size="sm" pill>
              Log in
            </Button>
            <Button to="/signup" variant="primary" size="sm" pill>
              Get Started <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>

          {/* Mobile Hamburger Trigger */}
          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#e6e8f0] bg-white text-[#0a2540] shadow-sm"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Full-Screen Mobile Overlay Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex flex-col bg-white p-6 md:hidden"
          >
            <div className="flex items-center justify-between">
              <Logo onClick={() => handleNavClick("home")} />
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#e6e8f0] text-[#0a2540]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-8 flex flex-col gap-2">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => handleNavClick(item.id)}
                  className={`rounded-xl px-4 py-3 text-base font-semibold transition-colors ${
                    activeId === item.id
                      ? "bg-[#635bff]/10 text-[#635bff]"
                      : "text-[#0a2540] hover:bg-slate-50"
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="my-6 border-t border-[#e6e8f0]" />

            <div className="flex flex-col gap-3">
              <Button
                to="/login"
                variant="outline"
                size="lg"
                pill
                onClick={() => setMobileOpen(false)}
                className="w-full"
              >
                Log in
              </Button>
              <Button
                to="/signup"
                variant="primary"
                size="lg"
                pill
                onClick={() => setMobileOpen(false)}
                className="w-full"
              >
                Get Started Free <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
