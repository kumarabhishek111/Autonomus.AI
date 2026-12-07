import { useEffect, useState } from "react";
import { CheckCircle2, ShieldCheck, Sparkles, Trash2 } from "lucide-react";
import Button from "../ui/Button";
import { apiRequest } from "../../services/api";

export default function AiEmailStudio({ onEmailsChanged, onSwitchTab }) {
  const [jobs, setJobs] = useState([]);
  const [emails, setEmails] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [activeEmail, setActiveEmail] = useState(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectEmailForEdit = (item) => {
    setActiveEmail(item);
    setSubject(item?.subject || "");
    setBody(item?.body || "");
  };

  useEffect(() => {
    Promise.all([apiRequest("/jobs"), apiRequest("/emails")])
      .then(([jobsData, emailsData]) => {
        const loadedJobs = jobsData.jobs || [];
        const loadedEmails = emailsData.emails || [];
        setJobs(loadedJobs);
        setEmails(loadedEmails);
        if (loadedJobs.length > 0) setSelectedJobId(loadedJobs[0]._id);
        if (loadedEmails.length > 0) selectEmailForEdit(loadedEmails[0]);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleGenerate = async () => {
    if (!selectedJobId) return;
    setError("");
    setSuccess("");
    setGenerating(true);
    try {
      const data = await apiRequest("/emails/generate", {
        method: "POST",
        body: JSON.stringify({ jobId: selectedJobId }),
      });
      const created = data.email;
      setEmails((prev) => [created, ...prev.filter((e) => e._id !== created._id)]);
      selectEmailForEdit(created);
      setSuccess(data.message);
      onEmailsChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async (nextStatus) => {
    if (!activeEmail) return;
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const data = await apiRequest(`/emails/${activeEmail._id}`, {
        method: "PUT",
        body: JSON.stringify({ subject, body, status: nextStatus }),
      });
      const updated = data.email;
      setEmails((prev) => prev.map((e) => (e._id === updated._id ? updated : e)));
      selectEmailForEdit(updated);
      setSuccess(data.message);
      onEmailsChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setError("");
    setSuccess("");
    try {
      await apiRequest(`/emails/${id}`, { method: "DELETE" });
      const remaining = emails.filter((e) => e._id !== id);
      setEmails(remaining);
      if (activeEmail?._id === id) {
        selectEmailForEdit(remaining[0] || null);
      }
      onEmailsChanged?.();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#e6e8f0] bg-white p-8 text-sm text-[#425466]">
        Loading AI Email Studio...
      </div>
    );
  }

  const isEditable = activeEmail && ["draft", "approved"].includes(activeEmail.status);

  return (
    <div className="space-y-6">
      {/* Top Bar: Select Target Job & Generate with Gemini */}
      <div className="rounded-2xl border border-[#e6e8f0] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#0a2540]">Gemini AI Email Generator</h2>
            <p className="mt-1 text-xs text-[#425466]">
              Matches your saved resume skills to a job description without inventing credentials.
            </p>
          </div>
        </div>

        {jobs.length === 0 ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-[#e6e8f0] bg-[#f8fafc] p-4">
            <span className="text-xs font-medium text-[#425466]">
              Add a target job first (and upload your resume) to generate a personalized email.
            </span>
            <Button variant="outline" size="sm" onClick={() => onSwitchTab("jobs")}>
              Go to Target Jobs
            </Button>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <select
              aria-label="Select target job"
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="flex-1 rounded-xl border border-[#e6e8f0] bg-white px-4 py-2.5 text-sm text-[#0a2540] outline-none focus:border-[#635bff]"
            >
              {jobs.map((job) => (
                <option key={job._id} value={job._id}>
                  {job.title} — {job.company} ({job.recruiterEmail})
                </option>
              ))}
            </select>
            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={generating}
              onClick={handleGenerate}
            >
              <Sparkles className="h-4 w-4" />
              {generating ? "Generating..." : "Generate Personalized Draft"}
            </Button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
          >
            {error}
          </div>
        )}
        {success && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700"
          >
            {success}
          </div>
        )}
      </div>

      {/* Main Split: Left Draft List + Right Review & Edit Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 rounded-2xl border border-[#e6e8f0] bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold text-[#0a2540]">Saved Drafts ({emails.length})</h3>
          {emails.length === 0 ? (
            <p className="mt-4 text-xs text-[#425466]">
              No drafts generated yet. Pick a job above and click Generate.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {emails.map((item) => {
                const selected = activeEmail?._id === item._id;
                return (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => selectEmailForEdit(item)}
                    className={`w-full rounded-xl border p-3.5 text-left transition cursor-pointer ${
                      selected
                        ? "border-[#635bff] bg-[#635bff]/[0.04]"
                        : "border-[#e6e8f0] bg-white hover:border-[#cbd5e1]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-[#0a2540]">
                        {item.jobTitle}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          item.status === "approved"
                            ? "bg-indigo-100 text-[#635bff]"
                            : item.status === "draft"
                              ? "bg-slate-100 text-slate-600"
                              : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="mt-1 truncate text-xs text-[#425466]">
                      {item.company} · {item.recruiterEmail}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Editor */}
        <div className="lg:col-span-8 rounded-2xl border border-[#e6e8f0] bg-white p-6 shadow-sm">
          {!activeEmail ? (
            <div className="py-12 text-center text-sm text-[#425466]">
              Select a draft on the left (or generate a new one) to review and edit it before
              sending.
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6e8f0] pb-4">
                <div>
                  <h3 className="text-base font-bold text-[#0a2540]">
                    {activeEmail.jobTitle} at {activeEmail.company}
                  </h3>
                  <p className="text-xs text-[#425466]">To: {activeEmail.recruiterEmail}</p>
                </div>

                {isEditable && (
                  <button
                    type="button"
                    onClick={() => handleDelete(activeEmail._id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete Draft
                  </button>
                )}
              </div>

              {/* Grounded Matched Skills + Anti-Fabrication Note */}
              {(activeEmail.matchedSkills?.length > 0 || activeEmail.groundingNote) && (
                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                    <ShieldCheck className="h-4 w-4" /> Verified Profile Match (No Fabricated Claims)
                  </div>
                  {activeEmail.matchedSkills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {activeEmail.matchedSkills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                  {activeEmail.groundingNote && (
                    <p className="text-xs text-emerald-900/80">{activeEmail.groundingNote}</p>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#0a2540]">Subject Line</label>
                <input
                  type="text"
                  disabled={!isEditable}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#e6e8f0] px-4 py-2.5 text-sm text-[#0a2540] outline-none focus:border-[#635bff] disabled:bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0a2540]">Email Body</label>
                <textarea
                  rows={10}
                  disabled={!isEditable}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#e6e8f0] px-4 py-3 text-sm leading-relaxed text-[#0a2540] outline-none focus:border-[#635bff] disabled:bg-slate-50"
                />
              </div>

              {isEditable && (
                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    disabled={saving}
                    onClick={() => handleSave("draft")}
                  >
                    Save Draft
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    disabled={saving}
                    onClick={() => handleSave("approved")}
                  >
                    <CheckCircle2 className="h-4 w-4" /> Approve for Sending
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
