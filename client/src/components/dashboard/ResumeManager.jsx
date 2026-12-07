import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Eye,
  FileText,
  Plus,
  Save,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import Button from "../ui/Button";
import { apiRequest } from "../../services/api";
import { validateResumeFile } from "../../utils/validation";

const EMPTY_PROFILE = {
  fileName: "",
  summary: "",
  rawText: "",
  contact: {
    fullName: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    github: "",
    portfolio: "",
  },
  skills: [],
  education: [],
  experience: [],
};

export default function ResumeManager({ onResumeChange }) {
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [skillInput, setSkillInput] = useState("");
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState("");
  const [showRawText, setShowRawText] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load previously saved resume from backend on mount
  useEffect(() => {
    apiRequest("/resume")
      .then((data) => {
        if (data.resume) {
          setProfile({ ...EMPTY_PROFILE, ...data.resume });
          onResumeChange?.(data.resume);
        }
      })
      .catch(() => {
        // Ignore if MongoDB isn't connected yet; user sees helpful message when uploading
      })
      .finally(() => setLoading(false));
  }, []);

  // Revoke local object URL on cleanup to prevent memory leaks
  useEffect(() => {
    return () => {
      if (pdfPreviewUrl) URL.revokeObjectURL(pdfPreviewUrl);
    };
  }, [pdfPreviewUrl]);

  const validateAndUpload = async (file) => {
    if (!file) return;
    setError("");
    setSuccess("");

    const fileError = validateResumeFile(file);
    if (fileError) {
      setError(fileError);
      return;
    }

    // Create a temporary in-browser URL so user can preview the exact PDF immediately
    if (pdfPreviewUrl) URL.revokeObjectURL(pdfPreviewUrl);
    setPdfPreviewUrl(URL.createObjectURL(file));

    const formData = new FormData();
    formData.append("resume", file);

    setUploading(true);
    try {
      const data = await apiRequest("/resume/upload", {
        method: "POST",
        body: formData,
      });
      setProfile({ ...EMPTY_PROFILE, ...data.resume });
      onResumeChange?.(data.resume);
      setSuccess("Resume parsed! Review and edit any extracted details below.");
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const droppedFile = e.dataTransfer.files?.[0];
    validateAndUpload(droppedFile);
  };

  const updateContact = (field, value) => {
    setProfile((prev) => ({
      ...prev,
      contact: { ...prev.contact, [field]: value },
    }));
  };

  const addSkill = () => {
    const clean = skillInput.trim();
    if (!clean || profile.skills.includes(clean)) return;
    setProfile((prev) => ({ ...prev, skills: [...prev.skills, clean] }));
    setSkillInput("");
  };

  const removeSkill = (skill) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const updateListField = (key, index, field, value) => {
    setProfile((prev) => ({
      ...prev,
      [key]: prev[key].map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    }));
  };

  const addListRow = (key, template) => {
    setProfile((prev) => ({ ...prev, [key]: [...prev[key], template] }));
  };

  const removeListRow = (key, index) => {
    setProfile((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index),
    }));
  };

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const data = await apiRequest("/resume", {
        method: "PUT",
        body: JSON.stringify({
          summary: profile.summary,
          contact: profile.contact,
          skills: profile.skills,
          education: profile.education,
          experience: profile.experience,
        }),
      });
      setProfile({ ...EMPTY_PROFILE, ...data.resume });
      onResumeChange?.(data.resume);
      setSuccess("Resume profile changes saved successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#e6e8f0] bg-white p-8 text-sm text-[#425466]">
        Loading your resume profile...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Drag-and-Drop PDF Uploader Card */}
      <div className="rounded-2xl border border-[#e6e8f0] bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0a2540]">Upload PDF Resume</h2>
            <p className="mt-1 text-sm text-[#425466]">
              Drop your PDF (max 5 MB). We extract your skills, education, experience, and links.
            </p>
          </div>
          {profile.fileName && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" /> Active: {profile.fileName}
            </span>
          )}
        </div>

        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${
            dragActive
              ? "border-[#635bff] bg-[#635bff]/[0.04]"
              : "border-[#e6e8f0] bg-[#f8fafc]/70 hover:border-[#635bff]/50"
          }`}
        >
          <input
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => validateAndUpload(e.target.files?.[0])}
          />
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#635bff]/10 text-[#635bff]">
            <UploadCloud className="h-6 w-6" />
          </span>
          <span className="mt-3 text-sm font-semibold text-[#0a2540]">
            {uploading ? "Parsing PDF resume..." : "Click to choose a PDF or drag and drop"}
          </span>
          <span className="mt-1 text-xs text-[#425466]">PDF only · Up to 5 MB</span>
        </label>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
          >
            {error}
          </div>
        )}
        {success && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
          >
            {success}
          </div>
        )}

        {/* Optional In-Browser PDF & Extracted Text Preview */}
        {(pdfPreviewUrl || profile.rawText) && (
          <div className="mt-5 space-y-3 border-t border-[#e6e8f0] pt-5">
            <div className="flex flex-wrap items-center gap-3">
              {pdfPreviewUrl && (
                <a
                  href={pdfPreviewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6e8f0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0a2540] hover:bg-slate-50"
                >
                  <Eye className="h-3.5 w-3.5 text-[#635bff]" /> Open PDF Preview
                </a>
              )}
              {profile.rawText && (
                <button
                  type="button"
                  onClick={() => setShowRawText((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6e8f0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0a2540] hover:bg-slate-50 cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5 text-[#635bff]" />
                  {showRawText ? "Hide Extracted Text" : "View Extracted Text"}
                </button>
              )}
            </div>

            {showRawText && profile.rawText && (
              <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#e6e8f0] bg-[#f8fafc] p-4 text-xs leading-relaxed text-[#425466]">
                {profile.rawText}
              </pre>
            )}
          </div>
        )}
      </div>

      {/* 2. Editable Extracted Information Form */}
      <form
        onSubmit={handleSaveChanges}
        className="rounded-2xl border border-[#e6e8f0] bg-white p-6 sm:p-8 shadow-sm space-y-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0a2540]">Extracted Profile (Editable)</h2>
            <p className="mt-1 text-sm text-[#425466]">
              Verify your details before the AI uses them to write recruiter emails.
            </p>
          </div>
          <Button type="submit" variant="primary" size="sm" disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Profile"}
          </Button>
        </div>

        {/* Contact Details */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { key: "fullName", label: "Full Name", placeholder: "Priya Sharma" },
            { key: "email", label: "Contact Email", placeholder: "priya@gmail.com" },
            { key: "phone", label: "Phone", placeholder: "+91 9876543210" },
            { key: "location", label: "Location", placeholder: "Bengaluru, India" },
            { key: "linkedin", label: "LinkedIn URL", placeholder: "linkedin.com/in/..." },
            { key: "github", label: "GitHub URL", placeholder: "github.com/..." },
            { key: "portfolio", label: "Portfolio URL", placeholder: "https://..." },
          ].map((field) => (
            <div key={field.key}>
              <label className="block text-xs font-semibold text-[#0a2540]">{field.label}</label>
              <input
                type="text"
                value={profile.contact[field.key] || ""}
                onChange={(e) => updateContact(field.key, e.target.value)}
                placeholder={field.placeholder}
                className="mt-1.5 w-full rounded-xl border border-[#e6e8f0] px-3.5 py-2.5 text-sm text-[#0a2540] outline-none focus:border-[#635bff] focus:ring-2 focus:ring-[#635bff]/15"
              />
            </div>
          ))}
        </div>

        {/* Summary */}
        <div>
          <label className="block text-xs font-semibold text-[#0a2540]">Professional Summary</label>
          <textarea
            rows={3}
            value={profile.summary}
            onChange={(e) => setProfile((prev) => ({ ...prev, summary: e.target.value }))}
            placeholder="Brief highlight of your background and target roles..."
            className="mt-1.5 w-full rounded-xl border border-[#e6e8f0] px-3.5 py-2.5 text-sm text-[#0a2540] outline-none focus:border-[#635bff] focus:ring-2 focus:ring-[#635bff]/15"
          />
        </div>

        {/* Skills Tag Editor */}
        <div>
          <label className="block text-xs font-semibold text-[#0a2540]">Skills</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {profile.skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#635bff]/25 bg-[#635bff]/10 px-3 py-1 text-xs font-semibold text-[#635bff]"
              >
                {skill}
                <button
                  type="button"
                  aria-label={`Remove ${skill}`}
                  onClick={() => removeSkill(skill)}
                  className="hover:text-[#0a2540] cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="mt-3 flex gap-2 max-w-md">
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSkill();
                }
              }}
              placeholder="Add a skill (e.g. Docker)"
              className="flex-1 rounded-xl border border-[#e6e8f0] px-3.5 py-2 text-sm outline-none focus:border-[#635bff]"
            />
            <Button type="button" variant="outline" size="sm" onClick={addSkill}>
              <Plus className="h-3.5 w-3.5" /> Add
            </Button>
          </div>
        </div>

        {/* Education List */}
        <div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[#0a2540]">Education</label>
            <button
              type="button"
              onClick={() => addListRow("education", { degree: "", institution: "", year: "" })}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#635bff] hover:underline cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Add Education
            </button>
          </div>
          <div className="mt-2 space-y-2.5">
            {profile.education.map((edu, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2 rounded-xl border border-[#e6e8f0] bg-[#f8fafc] p-3 sm:grid-cols-12"
              >
                <input
                  type="text"
                  placeholder="Degree (e.g. MCA)"
                  value={edu.degree}
                  onChange={(e) => updateListField("education", idx, "degree", e.target.value)}
                  className="sm:col-span-5 rounded-lg border border-[#e6e8f0] bg-white px-3 py-2 text-xs outline-none focus:border-[#635bff]"
                />
                <input
                  type="text"
                  placeholder="Institution"
                  value={edu.institution}
                  onChange={(e) => updateListField("education", idx, "institution", e.target.value)}
                  className="sm:col-span-5 rounded-lg border border-[#e6e8f0] bg-white px-3 py-2 text-xs outline-none focus:border-[#635bff]"
                />
                <div className="sm:col-span-2 flex items-center gap-1.5">
                  <input
                    type="text"
                    placeholder="Year"
                    value={edu.year}
                    onChange={(e) => updateListField("education", idx, "year", e.target.value)}
                    className="w-full rounded-lg border border-[#e6e8f0] bg-white px-3 py-2 text-xs outline-none focus:border-[#635bff]"
                  />
                  <button
                    type="button"
                    aria-label="Remove education row"
                    onClick={() => removeListRow("education", idx)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Experience List */}
        <div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[#0a2540]">Experience</label>
            <button
              type="button"
              onClick={() =>
                addListRow("experience", {
                  role: "",
                  company: "",
                  duration: "",
                  highlights: "",
                })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#635bff] hover:underline cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Add Experience
            </button>
          </div>
          <div className="mt-2 space-y-3">
            {profile.experience.map((exp, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-xl border border-[#e6e8f0] bg-[#f8fafc] p-3"
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <input
                    type="text"
                    placeholder="Role (e.g. Frontend Intern)"
                    value={exp.role}
                    onChange={(e) => updateListField("experience", idx, "role", e.target.value)}
                    className="sm:col-span-5 rounded-lg border border-[#e6e8f0] bg-white px-3 py-2 text-xs outline-none focus:border-[#635bff]"
                  />
                  <input
                    type="text"
                    placeholder="Company"
                    value={exp.company}
                    onChange={(e) => updateListField("experience", idx, "company", e.target.value)}
                    className="sm:col-span-4 rounded-lg border border-[#e6e8f0] bg-white px-3 py-2 text-xs outline-none focus:border-[#635bff]"
                  />
                  <div className="sm:col-span-3 flex items-center gap-1.5">
                    <input
                      type="text"
                      placeholder="Duration"
                      value={exp.duration}
                      onChange={(e) =>
                        updateListField("experience", idx, "duration", e.target.value)
                      }
                      className="w-full rounded-lg border border-[#e6e8f0] bg-white px-3 py-2 text-xs outline-none focus:border-[#635bff]"
                    />
                    <button
                      type="button"
                      aria-label="Remove experience row"
                      onClick={() => removeListRow("experience", idx)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="Key achievements or responsibilities..."
                  value={exp.highlights}
                  onChange={(e) => updateListField("experience", idx, "highlights", e.target.value)}
                  className="w-full rounded-lg border border-[#e6e8f0] bg-white px-3 py-2 text-xs outline-none focus:border-[#635bff]"
                />
              </div>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
}
