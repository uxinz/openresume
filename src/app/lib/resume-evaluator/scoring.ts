import type { Resume } from "lib/redux/types";
import { splitToKeywords } from "lib/resume-evaluator/keywords";

export const getKeywordMatchScore = (text: string, keywords: string[]) => {
  if (!keywords.length) return 0;
  const textKeywords = new Set(splitToKeywords(text));
  const matchedCount = keywords.filter((keyword) =>
    textKeywords.has(keyword)
  ).length;
  return Math.round((matchedCount / keywords.length) * 100);
};

export const getParsingScore = (resume: Resume) => {
  const checks = [
    Boolean(resume.profile.name || resume.profile.email),
    resume.workExperiences.length > 0,
    resume.educations.length > 0,
    resume.projects.length > 0,
    resume.skills.descriptions.length > 0 ||
      resume.skills.featuredSkills.length > 0,
  ];
  const score = (checks.filter(Boolean).length / checks.length) * 100;
  return Math.round(score);
};

export const getAverageScore = (scores: number[]) => {
  if (!scores.length) return 0;
  return Math.round(scores.reduce((total, score) => total + score, 0) / scores.length);
};

export const getAtsScore = ({
  jobMatchScore,
  sectionCompletenessScore,
  skillMatchScore,
  parsingScore,
}: {
  jobMatchScore: number;
  sectionCompletenessScore: number;
  skillMatchScore: number | null;
  parsingScore: number | null;
}) => {
  const atsScoreParts = [jobMatchScore, sectionCompletenessScore];
  if (skillMatchScore !== null) atsScoreParts.push(skillMatchScore);
  if (parsingScore !== null) atsScoreParts.push(parsingScore);
  return getAverageScore(atsScoreParts);
};
