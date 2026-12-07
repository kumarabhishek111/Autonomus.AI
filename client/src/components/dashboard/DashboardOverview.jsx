import { useState } from "react";
import {
  Briefcase,
  Check,
  CheckCircle2,
  Eye,
  FileText,
  Mail,
  MessageSquare,
  Send,
  ShieldAlert,
  Sparkles,
  Trophy,
} from "lucide-react";
import Button from "../ui/Button";
import { apiRequest } from "../../services/api";

const STATUS_BADGE_MAP = {
  draft: "bg-slate-100 text-slate-700 border-slate-200",
  approved: "bg-indigo-50 text-[#635bff] border-[#635bff]/20",
  sent: "bg-emerald-50 text-emerald-700 border-emerald-200",
  opened: "bg-purple-50 text-purple-700 border-purple-200",
  replied: "bg-amber-50 text-amber-700 border-amber-200",
  interview: "bg-emerald-100 text-emerald-800 border-emerald-300",
};

export default function DashboardOverview({ overview, onRefresh, onSwitchTab }) {
  const stats = overview?.stats || {
    totalApplications: 0,
    emailsSent: 0,
    emailsOpened: 0,
    recruiterReplies: 0,
    interviews: 0,
    interviewRate: 0,
    jobsSaved: 0,
  };
  const availableCategories = overview?.availableCategories || [];
  const [selectedCategories, setSelectedCategories] = useState(
    overview?.selectedCategories || []
  );
  const [savingCats, setSavingCats] = useState(false);
  const [catMessage, setCatMessage] = useState("");
  const [statusNotice, setStatusNotice] = useState("");

  const toggleCategory = (cat) => {
    setCatMessage("");
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSaveCategories = async () => {
    setSavingCats(true);
    setCatMessage("");
    try {
      await apiRequest("/dashboard/categories", {
        method: "PUT",
        body: JSON.stringify({ categories: selectedCategories }),
      });
      setCatMessage("Target job categories saved.");
      onRefresh?.();
    } catch (err) {
      setCatMessage(err.message);
    } finally {
      setSavingCats(false);
    }
  };

  const handleStatusChange = async (appId, status) => {
    setStatusNotice("");
    try {
      await apiRequest(`/dashboard/applications/${appId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setStatusNotice(`Application status updated to "${status}".`);
      onRefresh?.();
    } catch (err) {
      setStatusNotice(err.message);
    }
  };

  const kpiCards = [
    {
      label: "Total Applications",
      value: stats.totalApplications,
      sub: `${stats.jobsSaved} target jobs saved`,
      icon: Briefcase,
      iconBg: "bg-[#635bff]/10 text-[#635bff]",
    },
    {
      label: "Emails Sent",
      value: stats.emailsSent,
      sub: "Approved & delivered",
      icon: Send,
      iconBg: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Emails Opened",
      value: stats.emailsOpened,
      sub: "Tracked where supported",
      icon: Eye,
      iconBg: "bg-purple-50 text-purple-600",
    },
    {
      label: "Recruiter Replies",
      value: stats.recruiterReplies,
      sub: "Direct inbox responses",
      icon: MessageSquare,
      iconBg: "bg-amber-50 text-amber-600",
    },
    {
      label: "Interviews",
      value: stats.interviews,
      sub: `${stats.interviewRate}% interview rate`,
      icon: Trophy,
      iconBg: "bg-emerald-100 text-emerald-700",
    },
  ];

  const resumeStatus = overview?.resumeStatus || { uploaded: false };
  const gmailStatus = overview?.gmailStatus || { connected: false };
  const recentActivity = overview?.recentActivity || [];
  const history = overview?.applicationHistory || [];

  return (
    <div className="space-y-6">
      {/* 1. Analytics KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[#e6e8f0] bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#425466]">{card.label}</span>
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-xl ${card.iconBg}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 text-3xl font-bold tracking-tight text-[#0a2540]">
                {card.value}
              </div>
              <div className="mt-1 text-xs text-[#425466]">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* 2. Resume Management & Gmail Connection Status */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Resume Status */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#e6e8f0] bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#635bff]/10 text-[#635bff]">
                <FileText className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-[#0a2540]">Resume Management</h2>
                {resumeStatus.uploaded ? (
                  <p className="mt-1 text-sm text-[#425466]">
                    Active file: <strong className="text-[#0a2540]">{resumeStatus.fileName}</strong>{" "}
                    ({resumeStatus.skillsCount} skills extracted)
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-[#425466]">
                    No PDF resume uploaded yet. Upload one so AI can personalize your outreach.
                  </p>
                )}
              </div>
            </div>
            <span
              className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                resumeStatus.uploaded
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {resumeStatus.uploaded ? "READY" : "MISSING"}
            </span>
          </div>

          <div className="mt-5">
            <Button variant="outline" size="sm" onClick={() => onSwitchTab("resume")}>
              {resumeStatus.uploaded ? "Edit or Replace Resume" : "Upload Resume Now"}
            </Button>
          </div>
        </div>

        {/* Gmail Connection Status */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#e6e8f0] bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  gmailStatus.connected
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-amber-50 text-amber-600"
                }`}
              >
                {gmailStatus.connected ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <ShieldAlert className="h-5 w-5" />
                )}
              </span>
              <div>
                <h2 className="text-base font-bold text-[#0a2540]">Gmail Connection Status</h2>
                {gmailStatus.connected ? (
                  <p className="mt-1 text-sm text-[#425466]">
                    Connected via Google OAuth 2.0 as{" "}
                    <strong className="text-[#0a2540]">{gmailStatus.gmailEmail}</strong>
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-[#425466]">
                    Connect your Gmail securely with Google OAuth 2.0 (never share passwords).
                  </p>
                )}
              </div>
            </div>

            <span
              className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                gmailStatus.connected
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {gmailStatus.connected ? "CONNECTED" : "DISCONNECTED"}
            </span>
          </div>

          <div className="mt-5">
            <Button variant="outline" size="sm" onClick={() => onSwitchTab("gmail")}>
              <Mail className="h-3.5 w-3.5" />
              {gmailStatus.connected ? "Manage Gmail OAuth" : "Connect Gmail (Phase 8)"}
            </Button>
          </div>
        </div>
      </div>

      {/* 3. Job Category Selection */}
      <div className="rounded-2xl border border-[#e6e8f0] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0a2540]">Target Job Categories</h2>
            <p className="mt-1 text-xs text-[#425466]">
              Select the roles you want Autonomus.AI to focus on.
            </p>
          </div>
          <Button
            type="button"
            variant="dark"
            size="sm"
            disabled={savingCats}
            onClick={handleSaveCategories}
          >
            {savingCats ? "Saving..." : "Save Categories"}
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          {availableCategories.map((cat) => {
            const active = selectedCategories.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => toggleCategory(cat)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "border-[#635bff] bg-[#635bff] text-white shadow-xs"
                    : "border-[#e6e8f0] bg-[#f8fafc] text-[#425466] hover:border-[#cbd5e1]"
                }`}
              >
                {active && <Check className="h-3.5 w-3.5" />}
                {cat}
              </button>
            );
          })}
        </div>

        {catMessage && (
          <p className="mt-3 text-xs font-semibold text-emerald-700">{catMessage}</p>
        )}
      </div>

      {/* 4. Recent Activity & Application History */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Activity */}
        <div className="lg:col-span-4 rounded-2xl border border-[#e6e8f0] bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-[#0a2540]">Recent Activity</h2>
          {recentActivity.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-[#e6e8f0] bg-[#f8fafc] p-5 text-center">
              <Sparkles className="mx-auto h-6 w-6 text-[#635bff]" />
              <p className="mt-2 text-xs font-medium text-[#425466]">
                No outreach activity yet. Add target jobs and generate AI emails in Phase 7.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => onSwitchTab("jobs")}
              >
                Add Target Job
              </Button>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {recentActivity.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#e6e8f0] px-3.5 py-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[#0a2540]">
                      {item.jobTitle}
                    </div>
                    <div className="truncate text-xs text-[#425466]">{item.company}</div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                      STATUS_BADGE_MAP[item.status] || STATUS_BADGE_MAP.draft
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Application History Table */}
        <div className="lg:col-span-8 rounded-2xl border border-[#e6e8f0] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#0a2540]">Application History</h2>
            {statusNotice && (
              <span className="text-xs font-semibold text-emerald-700">{statusNotice}</span>
            )}
          </div>

          {history.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-[#e6e8f0] bg-[#f8fafc] p-8 text-center text-sm text-[#425466]">
              Your generated and sent recruiter emails will appear here with live status tracking.
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e6e8f0] text-xs font-bold uppercase tracking-wider text-[#425466]">
                    <th className="pb-3 pr-4">Role & Company</th>
                    <th className="pb-3 pr-4">Recruiter</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3">Update Tracking</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e6e8f0]">
                  {history.map((app) => (
                    <tr key={app._id}>
                      <td className="py-3.5 pr-4">
                        <div className="font-semibold text-[#0a2540]">{app.jobTitle}</div>
                        <div className="text-xs text-[#425466]">{app.company}</div>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-[#425466]">{app.recruiterEmail}</td>
                      <td className="py-3.5 pr-4">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            STATUS_BADGE_MAP[app.status] || STATUS_BADGE_MAP.draft
                          }`}
                        >
                          {app.status}
                        </span>
                      </td>
                      <td className="py-3.5">
                        <select
                          aria-label={`Update status for ${app.jobTitle}`}
                          value={app.status}
                          onChange={(e) => handleStatusChange(app._id, e.target.value)}
                          className="rounded-lg border border-[#e6e8f0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0a2540] outline-none focus:border-[#635bff]"
                        >
                          <option value="draft">Draft</option>
                          <option value="approved">Approved</option>
                          <option value="sent">Sent</option>
                          <option value="opened">Opened</option>
                          <option value="replied">Replied</option>
                          <option value="interview">Interview</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
