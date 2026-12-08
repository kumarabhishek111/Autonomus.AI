import { GoogleGenAI, Type } from "@google/genai";

const SYSTEM_INSTRUCTION = `You are an expert career coach writing concise, authentic, personalized job application emails to recruiters.

STRICT ACCURACY RULES (ANTI-FABRICATION):
1. Use ONLY facts, skills, projects, degrees, companies, and links that explicitly appear in the provided Candidate Profile.
2. NEVER invent, exaggerate, or assume years of experience, job titles, certifications, metrics, or skills not present in the Candidate Profile.
3. If the job asks for a skill the candidate does not have, omit it instead of claiming it.
4. Keep the email concise (130-190 words), warm, professional, and specific to the company and role.
5. Include the candidate's real name and any provided portfolio/GitHub/LinkedIn links at the sign-off.
6. End with a polite single-line opt-out note (e.g., "If this role is already filled or not a fit, please let me know and I won't follow up further.").`;

/**
 * Ensures any skill returned by Gemini actually appears in the candidate's saved skills or resume text.
 */
export function filterGroundedSkills(candidateSkills = [], rawText = "", aiMatchedSkills = []) {
  const haystack = `${candidateSkills.join(" ")} ${rawText}`.toLowerCase();
  return aiMatchedSkills
    .map((s) => String(s).trim())
    .filter((skill) => skill && haystack.includes(skill.toLowerCase()))
    .slice(0, 8);
}

/**
 * Calls Google Gemini API to generate a grounded, personalized recruiter email draft.
 */
export async function generatePersonalizedEmail({ resume, job, user }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error(
      "GEMINI_API_KEY is not configured in server/.env. Add a Gemini API key to generate AI drafts."
    );
    err.status = 503;
    throw err;
  }

  const ai = new GoogleGenAI({ apiKey });

  const candidateProfile = {
    name: resume.contact?.fullName || user.fullName,
    email: resume.contact?.email || user.email,
    phone: resume.contact?.phone || "",
    linkedin: resume.contact?.linkedin || "",
    github: resume.contact?.github || "",
    portfolio: resume.contact?.portfolio || "",
    summary: resume.summary || "",
    skills: resume.skills || [],
    education: resume.education || [],
    experience: resume.experience || [],
    resumeExcerpt: (resume.rawText || "").slice(0, 2500),
  };

  const prompt = `
CANDIDATE PROFILE (ONLY SOURCE OF TRUTH):
${JSON.stringify(candidateProfile, null, 2)}

TARGET JOB OPPORTUNITY:
- Title: ${job.title}
- Company: ${job.company}
- Category: ${job.category}
- Location: ${job.location}
- Job Description:
${job.description}

Generate:
1. matchedSkills: list of skills from the candidate profile that match this job description.
2. subject: a clear, specific email subject line (no spammy all-caps or clickbait).
3. body: the personalized email body ready for candidate review.
4. groundingNote: 1 short sentence confirming which real experiences/skills from the profile were referenced.
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.35,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          matchedSkills: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          subject: { type: Type.STRING },
          body: { type: Type.STRING },
          groundingNote: { type: Type.STRING },
        },
        required: ["matchedSkills", "subject", "body", "groundingNote"],
      },
    },
  });

  const parsed = JSON.parse(response.text || "{}");
  const groundedSkills = filterGroundedSkills(
    resume.skills,
    resume.rawText,
    parsed.matchedSkills || []
  );

  return {
    matchedSkills: groundedSkills,
    subject: String(parsed.subject || `Application for ${job.title} at ${job.company}`).trim(),
    body: String(parsed.body || "").trim(),
    groundingNote: String(parsed.groundingNote || "").trim(),
  };
}
