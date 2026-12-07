export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MAX_PDF_BYTES = 5 * 1024 * 1024;

export function validateLoginForm({ email, password }) {
  if (!EMAIL_REGEX.test(String(email || "").trim())) {
    return "Please enter a valid email address.";
  }
  if (!password) {
    return "Please enter your password.";
  }
  return "";
}

export function validateSignupForm({ fullName, email, password }) {
  if (String(fullName || "").trim().length < 2) {
    return "Full name must be at least 2 characters.";
  }
  if (!EMAIL_REGEX.test(String(email || "").trim())) {
    return "Please enter a valid email address.";
  }
  if (String(password || "").length < 6) {
    return "Password must be at least 6 characters long.";
  }
  return "";
}

export function validateResumeFile(file) {
  if (!file) return "Please choose a PDF file.";
  const isPdfType = file.type === "application/pdf";
  const isPdfExt = String(file.name || "").toLowerCase().endsWith(".pdf");
  if (!isPdfType && !isPdfExt) {
    return "Please select a valid PDF (.pdf) file.";
  }
  if (file.size > MAX_PDF_BYTES) {
    return "File is too large. Maximum allowed resume size is 5 MB.";
  }
  return "";
}

export function validateJobForm({ title, company, recruiterEmail, description }) {
  if (String(title || "").trim().length < 2 || String(company || "").trim().length < 2) {
    return "Job title and company name are required.";
  }
  if (!EMAIL_REGEX.test(String(recruiterEmail || "").trim())) {
    return "Please enter a valid recruiter email address.";
  }
  if (String(description || "").trim().length < 20) {
    return "Please enter a job description (at least 20 characters) for AI matching.";
  }
  return "";
}
