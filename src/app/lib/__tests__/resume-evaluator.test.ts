import type { Resume } from "lib/redux/types";
import {
  normalizeText,
  parseSkillsInput,
  splitToKeywords,
} from "lib/resume-evaluator/keywords";
import {
  getAtsScore,
  getAverageScore,
  getKeywordMatchScore,
  getParsingScore,
} from "lib/resume-evaluator/scoring";
import { getSectionCompletenessScore } from "lib/resume-evaluator/sections";
import { buildSectionSuggestions } from "lib/resume-evaluator/suggestions";

const buildResume = (overrides?: Partial<Resume>): Resume => ({
  profile: {
    name: "Alex Kim",
    email: "alex@example.com",
    phone: "",
    url: "",
    summary: "Product analyst with 5 years in analytics.",
    location: "",
  },
  workExperiences: [
    {
      company: "Acme",
      jobTitle: "Analyst",
      date: "2020-2023",
      descriptions: ["Improved onboarding by 18%"],
    },
  ],
  educations: [
    {
      school: "State University",
      degree: "BS",
      date: "2019",
      gpa: "",
      descriptions: [],
    },
  ],
  projects: [
    {
      project: "Growth dashboard",
      date: "2022",
      descriptions: ["Built KPI tracking"],
    },
  ],
  skills: {
    featuredSkills: [{ skill: "SQL", rating: 4 }],
    descriptions: ["Python", "Tableau"],
  },
  custom: {
    descriptions: [],
  },
  ...overrides,
});

describe("keyword helpers", () => {
  it("normalizes text and removes punctuation", () => {
    expect(normalizeText("React.js + SQL")).toBe("react.js sql");
  });

  it("extracts unique keywords and removes stop words", () => {
    const keywords = splitToKeywords("Build with React and SQL for the web");
    expect(keywords).toEqual(expect.arrayContaining(["react", "sql", "web"]));
    expect(keywords).not.toEqual(expect.arrayContaining(["and", "the"]));
  });

  it("parses skills input list", () => {
    expect(parseSkillsInput("React, SQL; Python")).toEqual([
      "React",
      "SQL",
      "Python",
    ]);
  });
});

describe("scoring helpers", () => {
  it("calculates keyword match score", () => {
    const score = getKeywordMatchScore("React TypeScript", [
      "react",
      "typescript",
      "sql",
    ]);
    expect(score).toBe(67);
  });

  it("calculates parsing score from resume sections", () => {
    const resume = buildResume();
    expect(getParsingScore(resume)).toBeGreaterThan(0);
  });

  it("averages scores consistently", () => {
    expect(getAverageScore([50, 100])).toBe(75);
  });

  it("calculates ATS score with optional components", () => {
    const atsScore = getAtsScore({
      jobMatchScore: 80,
      sectionCompletenessScore: 90,
      skillMatchScore: null,
      parsingScore: 70,
    });
    expect(atsScore).toBe(80);
  });
});

describe("section completeness", () => {
  it("scores completeness from resume when available", () => {
    const resume = buildResume({ workExperiences: [] });
    const score = getSectionCompletenessScore(resume, "");
    expect(score).toBeLessThan(100);
  });
});

describe("humanized suggestions", () => {
  it("includes missing keywords in summary actions", () => {
    const resume = buildResume();
    const suggestions = buildSectionSuggestions({
      resume,
      resumeText: "",
      missingSkills: ["AWS"],
      missingKeywords: ["sql", "python"],
    });
    const summary = suggestions.find((item) => item.title === "Profile Summary");
    expect(summary?.actions.join(" ")).toContain("sql");
  });

  it("does not fabricate metrics when none exist", () => {
    const resume = buildResume();
    const suggestions = buildSectionSuggestions({
      resume,
      resumeText: "No metrics here",
      missingSkills: [],
      missingKeywords: [],
    });
    const experience = suggestions.find((item) => item.title === "Experience");
    expect(experience?.actions.join(" ")).toContain("Add metrics");
  });
});
