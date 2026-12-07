import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Ban,
  CheckCircle2,
  Mail,
  Send,
  ShieldCheck,
  Trash2,
  Unplug,
} from "lucide-react";
import Button from "../ui/Button";
import { apiRequest } from "../../services/api";

export default function GmailOutreachPanel({ onActivityChanged, onSwitchTab }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState(null);
  const [emails, setEmails] = useState([]);
  const [optOuts, setOptOuts] = useState([]);
  const [consentChecked, setConsentChecked] = useState(false);
  const [optOutEmail, setOptOutEmail] = useState("");
  const [sendingId, setSendingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    try {
      const [statusData, emailsData, optOutData] = await Promise.all([
        apiRequest("/gmail/status"),
        apiRequest("/emails"),
        apiRequest("/gmail/opt-outs"),
      ]);
      setStatus(statusData);
      setEmails(emailsData.emails || []);
      setOptOuts(optOutData.optOuts || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Surface OAuth callback result when Google redirects back to /dashboard?tab=gmail&gmail=...
  useEffect(() => {
    const callbackResult = searchParams.get("gmail");
    if (callbackResult === "connected") {
      setSuccess("Gmail connected securely via Google OAuth 2.0!");
      searchParams.delete("gmail");
      setSearchParams(searchParams, { replace: true });
    } else if (callbackResult === "error") {
      setError("Google OAuth connection was cancelled or failed. Please try again.");
      searchParams.delete("gmail");
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const handleConnect = async () => {
    setError("");
    setSuccess("");
    if (!consentChecked) {
      setError("Please check the consent box before connecting your Gmail account.");
      return;
    }

    try {
      const data = await apiRequest("/gmail/connect-url?consent=true");
      window.location.href = data.authUrl;
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDisconnect = async () => {
    setError("");
    setSuccess("");
    try {
      const data = await apiRequest("/gmail/disconnect", { method: "POST" });
      setSuccess(data.message);
      await loadData();
      onActivityChanged?.();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSendApproved = async (appId) => {
    setError("");
    setSuccess("");
    setSendingId(appId);
    try {
      const data = await apiRequest(`/gmail/send/${appId}`, { method: "POST" });
      setSuccess(data.message);
      await loadData();
      onActivityChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSendingId("");
    }
  };

  const handleAddOptOut = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await apiRequest("/gmail/opt-outs", {
        method: "POST",
        body: JSON.stringify({ email: optOutEmail }),
      });
      setOptOutEmail("");
      setSuccess("Recipient added to opt-out list.");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRemoveOptOut = async (id) => {
    try {
      await apiRequest(`/gmail/opt-outs/${id}`, { method: "DELETE" });
      setOptOuts((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#e6e8f0] bg-white p-8 text-sm text-[#425466]">
        Loading Gmail integration...
      </div>
    );
  }

  const approvedQueue = emails.filter((e) => e.status === "approved");
  const draftCount = emails.filter((e) => e.status === "draft").length;
  const sentHistory = emails.filter((e) =>
    ["sent", "opened", "replied", "interview"].includes(e.status)
  );
  const dailySent = status?.dailySentCount || 0;
  const dailyLimit = status?.dailyLimit || 10;
  const quotaPct = Math.min(100, Math.round((dailySent / dailyLimit) * 100));

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {error}
        </div>
      )}
      {success && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
        >
          {success}
        </div>
      )}

      {/* 1. OAuth Connection Status, Consent & Daily Sending Limit */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-[#e6e8f0] bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#635bff]/10 text-[#635bff]">
                <Mail className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-[#0a2540]">Google OAuth 2.0 Connection</h2>
                <p className="text-xs text-[#425466]">
                  We never ask for your Gmail password or app passwords.
                </p>
              </div>
            </div>

            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                status?.connected
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {status?.connected ? `Connected: ${status.gmailEmail}` : "Disconnected"}
            </span>
          </div>

          {!status?.connected ? (
            <div className="space-y-4 rounded-xl border border-[#e6e8f0] bg-[#f8fafc] p-4">
              <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#425466] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#635bff]"
                />
                <span>
                  I grant consent for Autonomus.AI to send only the job application emails I
                  explicitly review and approve through my Gmail account, subject to daily sending
                  limits.
                </span>
              </label>

              <Button type="button" variant="primary" size="md" onClick={handleConnect}>
                <ShieldCheck className="h-4 w-4" /> Connect Gmail with Google OAuth 2.0
              </Button>

              {!status?.oauthConfigured && (
                <p className="text-[11px] text-amber-700">
                  Note: Set <code>GOOGLE_CLIENT_ID</code> and <code>GOOGLE_CLIENT_SECRET</code> in{" "}
                  <code>server/.env</code> to launch the live Google consent screen.
                </p>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4" /> OAuth 2.0 active for {status.gmailEmail}
              </div>
              <Button type="button" variant="outline" size="sm" onClick={handleDisconnect}>
                <Unplug className="h-3.5 w-3.5" /> Disconnect
              </Button>
            </div>
          )}
        </div>

        {/* Daily Sending Quota Card */}
        <div className="lg:col-span-5 rounded-2xl border border-[#e6e8f0] bg-white p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-[#0a2540]">Daily Sending Limit</h3>
            <p className="mt-1 text-xs text-[#425466]">
              Rate limits protect your Gmail reputation and keep outreach compliant.
            </p>

            <div className="mt-5 flex items-baseline justify-between">
              <span className="text-3xl font-bold text-[#0a2540]">
                {dailySent} <span className="text-base font-medium text-[#425466]">/ {dailyLimit}</span>
              </span>
              <span className="text-xs font-semibold text-[#635bff]">{quotaPct}% used today</span>
            </div>

            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#e6e8f0]">
              <div
                className="h-full rounded-full bg-[#635bff] transition-all"
                style={{ width: `${quotaPct}%` }}
              />
            </div>
          </div>

          <p className="mt-4 text-xs text-[#425466]">
            Duplicate sends to the same job are automatically blocked.
          </p>
        </div>
      </div>

      {/* 2. Approved Send Queue */}
      <div className="rounded-2xl border border-[#e6e8f0] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0a2540]">
              Approved Emails Ready to Send ({approvedQueue.length})
            </h2>
            <p className="mt-1 text-xs text-[#425466]">
              Only explicitly approved drafts appear here.{" "}
              {draftCount > 0 && `(${draftCount} unapproved draft(s) waiting in AI Emails)`}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => onSwitchTab("ai-emails")}>
            Review Drafts in AI Emails
          </Button>
        </div>

        {approvedQueue.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-[#e6e8f0] bg-[#f8fafc] p-6 text-center text-xs text-[#425466]">
            No approved emails in the queue yet. Open <strong>AI Emails</strong>, review a draft,
            and click <strong>Approve for Sending</strong>.
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {approvedQueue.map((item) => (
              <div
                key={item._id}
                className="flex flex-col gap-3 rounded-xl border border-[#e6e8f0] bg-[#f8fafc] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-sm font-bold text-[#0a2540]">{item.subject}</div>
                  <div className="text-xs text-[#425466]">
                    To: {item.recruiterEmail} · {item.jobTitle} at {item.company}
                  </div>
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={!status?.connected || sendingId === item._id}
                  onClick={() => handleSendApproved(item._id)}
                  className="shrink-0"
                >
                  <Send className="h-3.5 w-3.5" />
                  {sendingId === item._id ? "Sending..." : "Send via Gmail"}
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Sending History & Opt-Out Compliance List */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-[#e6e8f0] bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-[#0a2540]">
            Sending History ({sentHistory.length})
          </h2>
          {sentHistory.length === 0 ? (
            <p className="mt-4 text-xs text-[#425466]">No emails sent via Gmail yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {sentHistory.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#e6e8f0] px-4 py-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[#0a2540]">
                      {item.subject}
                    </div>
                    <div className="truncate text-xs text-[#425466]">
                      To {item.recruiterEmail} ·{" "}
                      {item.sentAt ? new Date(item.sentAt).toLocaleString() : "Sent"}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-emerald-700">
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Opt-Out / Unsubscribe Compliance Manager */}
        <div className="lg:col-span-5 rounded-2xl border border-[#e6e8f0] bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Ban className="h-4 w-4 text-rose-500" />
            <h2 className="text-base font-bold text-[#0a2540]">Unsubscribe / Opt-Out List</h2>
          </div>
          <p className="text-xs text-[#425466]">
            Any recipient added here is automatically blocked from future outreach.
          </p>

          <form onSubmit={handleAddOptOut} className="flex gap-2">
            <input
              type="email"
              value={optOutEmail}
              onChange={(e) => setOptOutEmail(e.target.value)}
              placeholder="recruiter@company.com"
              className="flex-1 rounded-xl border border-[#e6e8f0] px-3 py-2 text-xs outline-none focus:border-[#635bff]"
            />
            <Button type="submit" variant="dark" size="sm">
              Block
            </Button>
          </form>

          {optOuts.length > 0 && (
            <div className="space-y-2 pt-1">
              {optOuts.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between rounded-xl border border-[#e6e8f0] bg-[#f8fafc] px-3 py-2 text-xs"
                >
                  <span className="truncate font-medium text-[#0a2540]">{item.email}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${item.email} from opt-outs`}
                    onClick={() => handleRemoveOptOut(item._id)}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
