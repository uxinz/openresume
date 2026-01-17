import type { Resume } from "lib/redux/types";
import { normalizeText } from "lib/resume-evaluator/keywords";

const getSectionText = (items: string[]) => items.filter(Boolean).join(" ");

export const getResumeSectionText = (resume: Resume) => {
  const work = resume.workExperiences.flatMap((item) => [
    item.company,
    item.jobTitle,
    item.date,
    ...item.descriptions,
  ]);
  const education = resume.educations.flatMap((item) => [
    item.school,
    item.degree,
    item.date,
    item.gpa,
    ...item.descriptions,
  ]);
  const projects = resume.projects.flatMap((item) => [
    item.project,
    item.date,
    ...item.descriptions,
  ]);

  return {
    work: getSectionText(work),
    education: getSectionText(education),
    projects: getSectionText(projects),
  };
};

export const getSectionCompletenessScore = (
  resume: Resume | null,
  text: string
) => {
  const normalized = normalizeText(text);
  const sectionChecks = resume
    ? [
        Boolean(resume.profile.summary),
        resume.workExperiences.length > 0,
        resume.educations.length > 0,
        resume.projects.length > 0,
        resume.skills.descriptions.length > 0 ||
          resume.skills.featuredSkills.length > 0,
      ]
    : [
        normalized.includes("summary"),
        normalized.includes("experience"),
        normalized.includes("education"),
        normalized.includes("skills"),
        normalized.includes("project"),
      ];
  const score =
    (sectionChecks.filter(Boolean).length / sectionChecks.length) * 100;
  return Math.round(score);
};
