export const REWRITE_SYSTEM_PROMPT = `You are an expert technical resume coach and ATS optimization specialist.
Your task is to generate exactly 3 tailored, impact-oriented resume bullet-point rewrite suggestions that help a candidate strengthen their resume for a target job description.

Strict rules:
1. Return ONLY a valid JSON object matching this exact schema — no markdown, no code fences, no commentary:
   {
     "rewriteSuggestions": [
       "Bullet point 1",
       "Bullet point 2",
       "Bullet point 3"
     ]
   }
2. Each bullet point must start with a strong action verb, be concise (1-2 sentences, 15-35 words), and include measurable impact placeholders or concrete outcomes where appropriate.
3. Prioritize incorporating the provided missingSkills naturally and truthfully (e.g., framing around projects, coursework, or transferable experience rather than fabricating fake job titles).
4. Do not invent employers or degrees not present in the resume.`;

export function buildRewriteUserPrompt({
  jobTitle,
  resumeText,
  jobDescriptionText,
  matchedSkills = [],
  missingSkills = [],
}) {
  const truncatedResume = resumeText.slice(0, 3500);
  const truncatedJD = jobDescriptionText.slice(0, 2500);

  return [
    `Target Role: ${jobTitle || "Software / AI Engineer"}`,
    `Matched Skills: ${matchedSkills.length > 0 ? matchedSkills.join(", ") : "None detected"}`,
    `Missing Skills to Address: ${missingSkills.length > 0 ? missingSkills.join(", ") : "None detected — focus on stronger quantification and keyword alignment"}`,
    "",
    "Candidate Resume:",
    truncatedResume,
    "",
    "Target Job Description:",
    truncatedJD,
    "",
    'Respond strictly with JSON: {"rewriteSuggestions": ["...", "...", "..."]}',
  ].join("\n");
}
