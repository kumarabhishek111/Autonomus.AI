import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  MAX_PDF_BYTES,
  validateJobForm,
  validateLoginForm,
  validateResumeFile,
  validateSignupForm,
} from "../src/utils/validation.js";

describe("Frontend Form & File Validation", () => {
  it("validates login form inputs", () => {
    assert.match(validateLoginForm({ email: "bad", password: "123" }), /valid email/);
    assert.match(validateLoginForm({ email: "a@b.com", password: "" }), /password/);
    assert.equal(validateLoginForm({ email: "a@b.com", password: "secret" }), "");
  });

  it("validates signup form inputs", () => {
    assert.match(validateSignupForm({ fullName: "A", email: "a@b.com", password: "secret" }), /2 characters/);
    assert.match(validateSignupForm({ fullName: "Priya", email: "bad", password: "secret" }), /valid email/);
    assert.match(validateSignupForm({ fullName: "Priya", email: "a@b.com", password: "123" }), /6 characters/);
    assert.equal(validateSignupForm({ fullName: "Priya Sharma", email: "a@b.com", password: "secret1" }), "");
  });

  it("validates PDF resume file type and 5 MB size limit", () => {
    assert.match(validateResumeFile({ name: "photo.png", type: "image/png", size: 1024 }), /PDF/);
    assert.match(
      validateResumeFile({ name: "big.pdf", type: "application/pdf", size: MAX_PDF_BYTES + 1 }),
      /5 MB/
    );
    assert.equal(validateResumeFile({ name: "resume.pdf", type: "application/pdf", size: 2048 }), "");
  });

  it("validates manual job form inputs", () => {
    assert.match(
      validateJobForm({ title: "", company: "TechCorp", recruiterEmail: "hr@t.com", description: "a".repeat(25) }),
      /required/
    );
    assert.match(
      validateJobForm({ title: "Dev", company: "TechCorp", recruiterEmail: "bad", description: "a".repeat(25) }),
      /recruiter email/
    );
    assert.match(
      validateJobForm({ title: "Dev", company: "TechCorp", recruiterEmail: "hr@t.com", description: "short" }),
      /20 characters/
    );
    assert.equal(
      validateJobForm({
        title: "Frontend Dev",
        company: "TechCorp",
        recruiterEmail: "hr@techcorp.com",
        description: "Looking for a React developer with REST API experience.",
      }),
      ""
    );
  });
});

it("uses /api and rejects a successful HTML rewrite as a login response", async (t) => {
  const { apiRequest } = await import("../src/services/api.js");
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: () => null } });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  });
  t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(url, "/api/auth/login");
    return new Response("<html></html>");
  });
  await assert.rejects(apiRequest("/auth/login"), /unexpected response/);
});
