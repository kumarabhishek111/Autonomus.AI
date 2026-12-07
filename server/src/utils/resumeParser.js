import { PDFParse } from "pdf-parse";

const KNOWN_SKILLS = [
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Vue",
  "Angular",
  "HTML",
  "CSS",
  "Tailwind CSS",
  "Node.js",
  "Express",
  "MongoDB",
  "PostgreSQL",
  "MySQL",
  "SQL",
  "Redis",
  "GraphQL",
  "REST API",
  "Python",
  "Django",
  "Flask",
  "FastAPI",
  "Java",
  "Spring Boot",
  "C++",
  "C#",
  "Go",
  "Git",
  "GitHub",
  "Docker",
  "Kubernetes",
  "AWS",
  "Azure",
  "GCP",
  "Linux",
  "Machine Learning",
  "Deep Learning",
  "TensorFlow",
  "PyTorch",
  "Pandas",
  "NumPy",
  "NLP",
  "LLM",
  "Figma",
  "UI/UX",
  "SEO",
  "Google Analytics",
  "Content Marketing",
];

const SECTION_HEADINGS = /^(summary|objective|profile|skills|technical skills|education|academic|experience|work experience|internships|projects|certifications)\b/i;
const DEGREE_REGEX = /\b(MCA|BCA|B\.?Tech|M\.?Tech|B\.?E|M\.?E|B\.?Sc|M\.?Sc|MBA|BBA|Ph\.?D|Bachelor(?:'s)?|Master(?:'s)?)\b/i;

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Extracts raw plain text from an uploaded PDF Buffer using pdf-parse v2.
 */
export async function extractTextFromPdfBuffer(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 5) {
    throw new Error("Uploaded file is empty or unreadable.");
  }

  // Verify PDF magic bytes (%PDF-) rather than trusting file extension alone
  const header = buffer.subarray(0, 5).toString("ascii");
  if (header !== "%PDF-") {
    throw new Error("Invalid PDF file signature. Please upload a valid PDF document.");
  }

  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return (result.text || "").trim();
  } finally {
    await parser.destroy().catch(() => {});
  }
}

function collectSectionLines(lines, startPattern) {
  const collected = [];
  let inSection = false;

  for (const line of lines) {
    if (!inSection && startPattern.test(line)) {
      inSection = true;
      continue;
    }
    if (inSection) {
      if (SECTION_HEADINGS.test(line) && line.length < 40) {
        break;
      }
      collected.push(line);
    }
  }
  return collected;
}

/**
 * Parses contact info, skills, education, experience, and summary from raw resume text.
 */
export function parseResumeText(rawText, fallbackName = "", fallbackEmail = "") {
  const normalized = (rawText || "").replace(/\r\n/g, "\n");
  const lines = normalized
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  // 1. Contact details
  const emailMatch = normalized.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = normalized.match(/(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3,5}\)?[\s-]?)?\d{3,5}[\s-]?\d{4}/);
  const linkedinMatch = normalized.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
  const githubMatch = normalized.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i);
  const urlMatches = normalized.match(/https?:\/\/[^\s,)]+/gi) || [];
  const portfolioUrl =
    urlMatches.find((u) => !/linkedin\.com|github\.com/i.test(u)) || "";

  // Heuristic for name: first clean short line without @, digits, or section words
  const candidateNameLine = lines.find(
    (line) =>
      line.length >= 3 &&
      line.length <= 50 &&
      !/@|https?:|\d{4}/.test(line) &&
      !SECTION_HEADINGS.test(line)
  );

  const contact = {
    fullName: candidateNameLine || fallbackName,
    email: emailMatch ? emailMatch[0].toLowerCase() : fallbackEmail,
    phone: phoneMatch ? phoneMatch[0].trim() : "",
    location: "",
    linkedin: linkedinMatch ? linkedinMatch[0] : "",
    github: githubMatch ? githubMatch[0] : "",
    portfolio: portfolioUrl,
  };

  // 2. Skills extraction via dictionary matching
  const skills = KNOWN_SKILLS.filter((skill) => {
    const pattern = new RegExp(`(^|[^a-zA-Z0-9])${escapeRegex(skill)}([^a-zA-Z0-9]|$)`, "i");
    return pattern.test(normalized);
  });

  // 3. Education extraction
  const eduLines = collectSectionLines(lines, /^(education|academic)\b/i);
  const eduSource = eduLines.length > 0 ? eduLines : lines.filter((l) => DEGREE_REGEX.test(l));
  const education = [];

  for (let i = 0; i < eduSource.length && education.length < 4; i++) {
    const line = eduSource[i];
    if (DEGREE_REGEX.test(line) || eduLines.length > 0) {
      const yearMatch = line.match(/\b(19|20)\d{2}(?:\s*[-–]\s*(?:(19|20)\d{2}|Present))?/i);
      const nextLine = eduSource[i + 1] && !DEGREE_REGEX.test(eduSource[i + 1]) ? eduSource[i + 1] : "";
      education.push({
        degree: line.slice(0, 120),
        institution: nextLine.slice(0, 120),
        year: yearMatch ? yearMatch[0] : "",
      });
      if (nextLine) i++;
    }
  }

  // 4. Experience extraction
  const expLines = collectSectionLines(lines, /^(experience|work experience|internships)\b/i);
  const experience = [];
  for (let i = 0; i < expLines.length && experience.length < 5; i++) {
    const line = expLines[i];
    const dateMatch = line.match(
      /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|\b20\d{2})\s*[-–to\s]*(?:Present|Current|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|\d{4})?/i
    );
    if (dateMatch || /engineer|developer|intern|designer|analyst|manager|lead/i.test(line)) {
      const parts = line.split(/\s+[|@\-–]\s+/);
      const highlights = expLines[i + 1] && !/^(experience|education)/i.test(expLines[i + 1])
        ? expLines[i + 1]
        : "";
      experience.push({
        role: (parts[0] || line).slice(0, 100),
        company: (parts[1] || "").slice(0, 100),
        duration: dateMatch ? dateMatch[0].trim() : "",
        highlights: highlights.slice(0, 260),
      });
      if (highlights) i++;
    }
  }

  // 5. Summary
  const summaryLines = collectSectionLines(lines, /^(summary|objective|profile)\b/i);
  const summary =
    summaryLines.slice(0, 3).join(" ").slice(0, 400) ||
    (skills.length > 0
      ? `Candidate skilled in ${skills.slice(0, 6).join(", ")}.`
      : "");

  return {
    summary,
    contact,
    skills,
    education,
    experience,
  };
}
