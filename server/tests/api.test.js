import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";

process.env.JWT_SECRET = process.env.JWT_SECRET || "test_only_jwt_secret_for_unit_suite";

const { default: app } = await import("../src/app.js");
const { extractTextFromPdfBuffer, parseResumeText } = await import("../src/utils/resumeParser.js");
const { filterGroundedSkills } = await import("../src/utils/geminiEmailService.js");
const { encryptToken, decryptToken } = await import("../src/utils/tokenCrypto.js");
const { buildRawMimeMessage } = await import("../src/utils/gmailService.js");

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

describe("Backend API, Auth & Error Handling", () => {
  it("GET /api/health returns service status and security headers", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const data = await res.json();
    assert.equal(res.status, 200);
    assert.equal(data.ok, true);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("x-frame-options"), "DENY");
  });

  it("returns 404 JSON for unknown routes", async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    const data = await res.json();
    assert.equal(res.status, 404);
    assert.equal(data.ok, false);
  });

  it("returns 400 JSON for malformed JSON request body", async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad-json",
    });
    const data = await res.json();
    assert.equal(res.status, 400);
    assert.equal(data.ok, false);
  });

  it("validates register inputs (short name, bad email, short password)", async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: "A", email: "invalid", password: "123" }),
    });
    const data = await res.json();
    assert.equal(res.status, 400);
    assert.equal(data.ok, false);
  });

  it("blocks unauthenticated access to all protected routes", async () => {
    const endpoints = [
      "/api/auth/me",
      "/api/resume",
      "/api/jobs",
      "/api/dashboard/overview",
      "/api/emails",
      "/api/gmail/status",
    ];

    for (const path of endpoints) {
      const res = await fetch(`${baseUrl}${path}`);
      assert.equal(res.status, 401, `${path} should reject missing JWT with 401`);
    }
  });

  it("rejects forged/invalid JWT tokens", async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: "Bearer forged.jwt.token" },
    });
    assert.equal(res.status, 401);
  });
});

describe("Resume Parser, AI Grounding & Gmail Security Utils", () => {
  it("rejects files without %PDF- signature", async () => {
    await assert.rejects(
      () => extractTextFromPdfBuffer(Buffer.from("This is not a PDF file")),
      /Invalid PDF file signature/
    );
  });

  it("extracts contact, skills, education, and experience from resume text", () => {
    const sample = [
      "Ananya Reddy",
      "ananya@example.com | +91 9988776655",
      "https://github.com/ananyareddy",
      "Skills",
      "Python, React, TypeScript, MongoDB",
      "Education",
      "B.Tech Computer Science 2024",
      "Experience",
      "Software Engineer Intern | TechCorp | Jan 2024 - Jun 2024",
      "Built REST APIs and React dashboards",
    ].join("\n");

    const parsed = parseResumeText(sample);
    assert.equal(parsed.contact.email, "ananya@example.com");
    assert.equal(parsed.contact.github, "https://github.com/ananyareddy");
    assert.ok(parsed.skills.includes("React"));
    assert.ok(parsed.skills.includes("Python"));
    assert.equal(parsed.education.length, 1);
    assert.equal(parsed.experience.length, 1);
  });

  it("strips unverified/fabricated skills from AI output", () => {
    const verified = filterGroundedSkills(
      ["React", "Node.js"],
      "Built MongoDB APIs",
      ["React", "Rust", "MongoDB", "Kubernetes"]
    );
    assert.deepEqual(verified, ["React", "MongoDB"]);
  });

  it("encrypts and decrypts OAuth tokens cleanly with AES-256-GCM", () => {
    const original = "ya29.test_oauth_refresh_token_12345";
    const encrypted = encryptToken(original);
    assert.notEqual(encrypted, original);
    assert.equal(decryptToken(encrypted), original);
  });

  it("sanitizes MIME headers and encodes base64url", () => {
    const raw = buildRawMimeMessage({
      fromEmail: "user@gmail.com\r\nBcc: attacker@evil.com",
      toEmail: "hr@company.com",
      subject: "Frontend Role",
      body: "Hello team!",
    });
    const decoded = Buffer.from(raw, "base64url").toString("utf8");
    assert.ok(!decoded.includes("\r\nBcc: attacker@evil.com"));
    assert.ok(decoded.includes("To: hr@company.com"));
  });
});

describe("Authentication and Gmail redirects", () => {
  it("logs in with a hashed password and restores the session", async (t) => {
    const { default: mongoose } = await import("mongoose");
    const { default: User } = await import("../src/models/User.js");
    const { default: bcrypt } = await import("bcryptjs");
    const user = new User({
      fullName: "Test User", email: "test@example.com", passwordHash: await bcrypt.hash("example123", 4),
    });
    Object.defineProperty(mongoose.connection, "readyState", { configurable: true, value: 1 });
    t.after(() => { delete mongoose.connection.readyState; });
    t.mock.method(User, "findOne", ({ email }) => ({
      select: (field) => email === user.email && field === "+passwordHash" ? user : null,
    }));
    t.mock.method(User, "findById", async (id) => id === user.id ? user : null);
    const response = await fetch(baseUrl + "/api/auth/login", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: " TEST@example.com ", password: "example123" }),
    });
    assert.equal(response.status, 200);
    const { token } = await response.json();
    const me = await fetch(baseUrl + "/api/auth/me", { headers: { Authorization: "Bearer " + token } });
    assert.equal(me.status, 200);
    assert.equal((await me.json()).user.email, user.email);
  });

  it("rejects Gmail state as a login session", async () => {
    const { signOAuthState, verifyOAuthState } = await import("../src/utils/gmailService.js");
    const { verifyAuthToken } = await import("../src/utils/jwt.js");
    const state = signOAuthState("test-id");
    assert.equal(verifyOAuthState(state), "test-id");
    assert.throws(() => verifyAuthToken(state));
  });

  it("sends canceled consent back to a valid dashboard URL", async () => {
    const { clientOrigin } = await import("../src/config/origins.js");
    const result = await fetch(baseUrl + "/api/gmail/callback?error=access_denied", { redirect: "manual" });
    assert.equal(result.headers.get("location"), clientOrigin + "/dashboard?tab=gmail&gmail=error");
    assert.equal(result.headers.get("cache-control"), "no-store");
  });
});
