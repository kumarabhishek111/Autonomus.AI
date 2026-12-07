import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

export default function LegalPage({ type = "privacy" }) {
  const isPrivacy = type === "privacy";

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0a2540]">
      <Navbar />
      <main className="flex-1 pt-[72px]">
        <div className="mx-auto max-w-3xl px-6 py-16 md:py-24">
          <span className="text-xs font-bold uppercase tracking-widest text-[#635bff]">
            Legal
          </span>
          <h1 className="mt-2 text-3xl md:text-4xl font-bold tracking-tight">
            {isPrivacy ? "Privacy Policy" : "Terms of Service"}
          </h1>
          <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#425466]">
            {isPrivacy ? (
              <>
                <p>
                  Autonomus.AI stores only the account, resume, and application tracking data required
                  to prepare and manage your job outreach.
                </p>
                <p>
                  Gmail access is granted exclusively through Google OAuth 2.0 with explicit user
                  consent. We never ask for or store your Gmail password, and you can disconnect
                  your account at any time.
                </p>
              </>
            ) : (
              <>
                <p>
                  By using Autonomus.AI, you agree to review generated emails before sending, respect
                  daily sending limits, and send outreach only for legitimate job applications.
                </p>
                <p>
                  Automated scraping of third-party platforms that prohibit scraping is not
                  supported. Use manually added jobs or permitted job APIs.
                </p>
              </>
            )}
          </div>
          <Link
            to="/"
            className="mt-8 inline-block text-sm font-semibold text-[#635bff] hover:underline"
          >
            ← Back to Home
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
