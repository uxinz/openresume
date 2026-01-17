import type { Resume } from "lib/redux/types";

export type SectionSuggestion = {
  title: string;
  summary: string;
  actions: string[];
  example: string;
};

export const buildSectionSuggestions = ({
  resume,
  resumeText,
  missingSkills,
  missingKeywords,
}: {
  resume: Resume | null;
  resumeText: string;
  missingSkills: string[];
  missingKeywords: string[];
}): SectionSuggestion[] => {
  const hasNumbers = /\d/.test(resumeText);
  const summary = resume?.profile.summary?.trim() ?? "";
  const skillCount =
    (resume?.skills.descriptions.length ?? 0) +
    (resume?.skills.featuredSkills.length ?? 0);
  const missingTopSkills = missingSkills.slice(0, 5);
  const missingTopKeywords = missingKeywords.slice(0, 5);
  const suggestions: SectionSuggestion[] = [];

  suggestions.push({
    title: "Profile Summary",
    summary:
      summary.length < 40
        ? "Your summary is short or missing, which reduces ATS context."
        : "Your summary can be tightened to align to the role.",
    actions: [
      summary.length < 40
        ? "Add a 2-3 sentence summary that mirrors the target role keywords."
        : "Lead with your role, years of experience, and top strengths.",
      missingTopKeywords.length
        ? `Include keywords like ${missingTopKeywords.join(", ")}.`
        : "Emphasize the highest-impact skills for the role.",
    ],
    example:
      "Example: Product-focused analyst with 4+ years in analytics, SQL, and BI, delivering data-backed growth and stakeholder-ready insights.",
  });

  suggestions.push({
    title: "Experience",
    summary:
      resume?.workExperiences.length
        ? "Experience is present but needs sharper impact signals."
        : "Experience is missing or too light for ATS ranking.",
    actions: [
      resume?.workExperiences.length
        ? "Start bullets with action verbs and add outcome context."
        : "Add 2-3 roles with dates, titles, and measurable outcomes.",
      hasNumbers
        ? "Highlight scope (users, revenue, time saved) where possible."
        : "Add metrics (%, $, time, volume) to at least half of bullets.",
    ],
    example:
      "Example: Improved onboarding conversion by 18% by redesigning a 4-step funnel and launching targeted prompts.",
  });

  suggestions.push({
    title: "Skills",
    summary:
      skillCount >= 6
        ? "Skills are present; prioritize relevance and ATS keywords."
        : "Skill coverage is light for ATS scanning.",
    actions: [
      skillCount >= 6
        ? "Group skills by category (tools, languages, frameworks)."
        : "Add 6-12 role-relevant skills for stronger ATS match.",
      missingTopSkills.length
        ? `Consider adding ${missingTopSkills.join(", ")} if accurate.`
        : "Remove outdated or less relevant items to sharpen focus.",
    ],
    example:
      "Example: Skills: SQL, Python, Tableau, A/B Testing, GA4, Stakeholder Reporting, ETL.",
  });

  suggestions.push({
    title: "Education",
    summary:
      resume?.educations.length
        ? "Education is present; ensure clarity and key credentials."
        : "Education is missing or incomplete.",
    actions: [
      resume?.educations.length
        ? "Add relevant coursework or certifications where applicable."
        : "Add your highest degree, institution, and graduation year.",
      "Keep GPA optional unless recently graduated or required.",
    ],
    example:
      "Example: B.S. Computer Science, Northeastern University, 2021. Relevant coursework: Data Structures, ML.",
  });

  suggestions.push({
    title: "Languages",
    summary: "Languages can strengthen ATS matches for global roles.",
    actions: [
      "List professional proficiency (e.g., English - Fluent, Spanish - Professional).",
      "Only include languages you can use in a work setting.",
    ],
    example: "Example: English (Fluent), Hindi (Native), Spanish (Intermediate).",
  });

  return suggestions;
};
