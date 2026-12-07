import { useEffect, useState } from "react";
import { Briefcase, Plus, Trash2 } from "lucide-react";
import Button from "../ui/Button";
import { apiRequest } from "../../services/api";
import { validateJobForm } from "../../utils/validation";

export default function JobsBoard({ onJobsChanged }) {
  const [jobs, setJobs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filterCat, setFilterCat] = useState("All");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    title: "",
    company: "",
    recruiterEmail: "",
    category: "Software Developer",
    location: "Remote / Hybrid",
    description: "",
  });

  const loadJobs = async () => {
    try {
      const data = await apiRequest("/jobs");
      setJobs(data.jobs || []);
      setCategories(data.categories || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleAddJob = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const validationError = validateJobForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest("/jobs", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setJobs((prev) => [data.job, ...prev]);
      setForm({
        title: "",
        company: "",
        recruiterEmail: "",
        category: form.category,
        location: "Remote / Hybrid",
        description: "",
      });
      setSuccess("Job opportunity added and ready for AI email generation!");
      onJobsChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiRequest(`/jobs/${id}`, { method: "DELETE" });
      setJobs((prev) => prev.filter((j) => j._id !== id));
      onJobsChanged?.();
    } catch (err) {
      setError(err.message);
    }
  };

  const visibleJobs =
    filterCat === "All" ? jobs : jobs.filter((job) => job.category === filterCat);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Add Target Job Form */}
      <form
        onSubmit={handleAddJob}
        className="lg:col-span-5 rounded-2xl border border-[#e6e8f0] bg-white p-6 shadow-sm space-y-4 h-fit"
      >
        <div>
          <h2 className="text-lg font-bold text-[#0a2540]">Add Target Job Opportunity</h2>
          <p className="mt-1 text-xs text-[#425466]">
            Enter jobs manually from verified job boards or recruiter posts (no scraping).
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}
        {success && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
            {success}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-[#0a2540]">Job Title</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Frontend React Developer"
            className="mt-1 w-full rounded-xl border border-[#e6e8f0] px-3.5 py-2.5 text-sm outline-none focus:border-[#635bff]"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#0a2540]">Company</label>
            <input
              type="text"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              placeholder="TechCorp"
              className="mt-1 w-full rounded-xl border border-[#e6e8f0] px-3.5 py-2.5 text-sm outline-none focus:border-[#635bff]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0a2540]">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#e6e8f0] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#635bff]"
            >
              {(categories.length > 0 ? categories : ["Software Developer"]).map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#0a2540]">Recruiter Email</label>
            <input
              type="email"
              value={form.recruiterEmail}
              onChange={(e) => setForm({ ...form, recruiterEmail: e.target.value })}
              placeholder="hiring@techcorp.com"
              className="mt-1 w-full rounded-xl border border-[#e6e8f0] px-3.5 py-2.5 text-sm outline-none focus:border-[#635bff]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0a2540]">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Bengaluru / Remote"
              className="mt-1 w-full rounded-xl border border-[#e6e8f0] px-3.5 py-2.5 text-sm outline-none focus:border-[#635bff]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0a2540]">Job Description</label>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Paste key responsibilities and required skills..."
            className="mt-1 w-full rounded-xl border border-[#e6e8f0] px-3.5 py-2.5 text-sm outline-none focus:border-[#635bff]"
          />
        </div>

        <Button type="submit" variant="primary" size="md" disabled={submitting} className="w-full">
          <Plus className="h-4 w-4" />
          {submitting ? "Adding Job..." : "Save Job Opportunity"}
        </Button>
      </form>

      {/* Right: Saved Target Jobs List */}
      <div className="lg:col-span-7 rounded-2xl border border-[#e6e8f0] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#0a2540]">Saved Jobs ({visibleJobs.length})</h2>
          <select
            aria-label="Filter jobs by category"
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            className="rounded-xl border border-[#e6e8f0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0a2540] outline-none"
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-[#425466]">Loading jobs...</p>
        ) : visibleJobs.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-[#e6e8f0] bg-[#f8fafc] p-8 text-center">
            <Briefcase className="mx-auto h-7 w-7 text-[#635bff]" />
            <p className="mt-2 text-sm font-medium text-[#425466]">
              No target jobs added yet. Use the form on the left to add your first opportunity.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {visibleJobs.map((job) => (
              <div
                key={job._id}
                className="rounded-xl border border-[#e6e8f0] bg-[#f8fafc]/60 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#0a2540]">{job.title}</h3>
                    <div className="mt-0.5 text-xs text-[#425466]">
                      {job.company} · {job.location} · {job.recruiterEmail}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#635bff]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#635bff]">
                      {job.category}
                    </span>
                    <button
                      type="button"
                      aria-label={`Delete ${job.title}`}
                      onClick={() => handleDelete(job._id)}
                      className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#425466]">
                  {job.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
