import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Briefcase, FileText, LayoutDashboard, LogOut, Mail, Sparkles } from "lucide-react";
import Logo from "../components/ui/Logo";
import Button from "../components/ui/Button";
import DashboardOverview from "../components/dashboard/DashboardOverview";
import ResumeManager from "../components/dashboard/ResumeManager";
import JobsBoard from "../components/dashboard/JobsBoard";
import AiEmailStudio from "../components/dashboard/AiEmailStudio";
import GmailOutreachPanel from "../components/dashboard/GmailOutreachPanel";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "resume", label: "Resume & Profile", icon: FileText },
  { id: "jobs", label: "Target Jobs", icon: Briefcase },
  { id: "ai-emails", label: "AI Emails", icon: Sparkles },
  { id: "gmail", label: "Gmail OAuth", icon: Mail },
];

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialTab = TABS.some((t) => t.id === searchParams.get("tab"))
    ? searchParams.get("tab")
    : "overview";

  const [activeTab, setActiveTab] = useState(initialTab);
  const [overview, setOverview] = useState(null);
  const [overviewError, setOverviewError] = useState("");

  const fetchOverview = useCallback(async () => {
    try {
      setOverviewError("");
      const data = await apiRequest("/dashboard/overview");
      setOverview(data);
    } catch (err) {
      setOverviewError(err.message);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const handleLogout = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0a2540]">
      <header className="border-b border-[#e6e8f0] bg-white">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-6">
          <Logo />
          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
              <div className="text-sm font-semibold text-[#0a2540]">{user?.fullName}</div>
              <div className="text-xs text-[#425466]">{user?.email}</div>
            </div>
            <Button variant="outline" size="sm" pill onClick={handleLogout}>
              <LogOut className="h-3.5 w-3.5" /> Log out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-wrap gap-2 border-b border-[#e6e8f0] pb-4">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
                  isActive
                    ? "bg-[#0a2540] text-white shadow-sm"
                    : "bg-white text-[#425466] border border-[#e6e8f0] hover:text-[#0a2540]"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {overviewError && activeTab === "overview" && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800">
            {overviewError}
          </div>
        )}

        <div className="mt-6">
          {activeTab === "overview" && (
            <DashboardOverview
              key={overview?.selectedCategories?.join(",") || "default"}
              overview={overview}
              onRefresh={fetchOverview}
              onSwitchTab={setActiveTab}
            />
          )}
          {activeTab === "resume" && <ResumeManager onResumeChange={fetchOverview} />}
          {activeTab === "jobs" && <JobsBoard onJobsChanged={fetchOverview} />}
          {activeTab === "ai-emails" && (
            <AiEmailStudio onEmailsChanged={fetchOverview} onSwitchTab={setActiveTab} />
          )}
          {activeTab === "gmail" && (
            <GmailOutreachPanel onActivityChanged={fetchOverview} onSwitchTab={setActiveTab} />
          )}
        </div>
      </main>
    </div>
  );
}
