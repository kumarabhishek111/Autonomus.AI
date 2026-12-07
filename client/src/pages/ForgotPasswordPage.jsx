import { Link } from "react-router-dom";
import AuthSplitLayout from "../components/auth/AuthSplitLayout";

export default function ForgotPasswordPage() {
  return (
    <AuthSplitLayout panelSide="right">
      <div>
        <span className="inline-block rounded-full bg-[#635bff]/10 px-3 py-1 text-xs font-semibold text-[#635bff]">
          Account Recovery
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#0a2540]">Reset password</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#425466]">
          Email-based password reset links require an outbound SMTP service in production. For local
          development, you can create a new test account or update your user record in MongoDB.
        </p>
        <div className="mt-6 flex items-center gap-4 text-sm font-semibold">
          <Link to="/login" className="text-[#635bff] hover:underline">
            ← Back to Log in
          </Link>
          <Link to="/signup" className="text-[#0a2540] hover:underline">
            Create new account
          </Link>
        </div>
      </div>
    </AuthSplitLayout>
  );
}
