import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import AuthSplitLayout from "../components/auth/AuthSplitLayout";
import Button from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";
import { validateSignupForm } from "../utils/validation";

export default function SignupPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const validationError = validateSignupForm({ fullName, email, password });
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      });
      setSuccess("Account created! Taking you to your dashboard...");
      setTimeout(() => navigate("/dashboard", { replace: true }), 400);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout panelSide="left">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[#0a2540]">Create your account</h1>
        <p className="mt-2 text-sm text-[#425466]">
          Start your 7-day free trial. Set up takes less than 3 minutes.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
          >
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <div>
            <label htmlFor="signup-name" className="block text-sm font-semibold text-[#0a2540]">
              Full Name
            </label>
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Priya Sharma"
              className="mt-1.5 w-full rounded-xl border border-[#e6e8f0] bg-white px-4 py-3 text-sm text-[#0a2540] outline-none transition focus:border-[#635bff] focus:ring-2 focus:ring-[#635bff]/15"
            />
          </div>

          <div>
            <label htmlFor="signup-email" className="block text-sm font-semibold text-[#0a2540]">
              Email address
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@gmail.com"
              className="mt-1.5 w-full rounded-xl border border-[#e6e8f0] bg-white px-4 py-3 text-sm text-[#0a2540] outline-none transition focus:border-[#635bff] focus:ring-2 focus:ring-[#635bff]/15"
            />
          </div>

          <div>
            <label
              htmlFor="signup-password"
              className="block text-sm font-semibold text-[#0a2540]"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-xl border border-[#e6e8f0] bg-white px-4 py-3 pr-11 text-sm text-[#0a2540] outline-none transition focus:border-[#635bff] focus:ring-2 focus:ring-[#635bff]/15"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-3 flex items-center text-[#425466] hover:text-[#0a2540]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full">
            {submitting ? "Creating account..." : "Create Account"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <p className="mt-4 text-center text-xs text-[#425466]">
          By signing up, you agree to our{" "}
          <Link to="/terms" className="font-semibold text-[#0a2540] hover:underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link to="/privacy" className="font-semibold text-[#0a2540] hover:underline">
            Privacy Policy
          </Link>
          .
        </p>

        <p className="mt-5 text-center text-sm text-[#425466]">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-[#635bff] hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </AuthSplitLayout>
  );
}
