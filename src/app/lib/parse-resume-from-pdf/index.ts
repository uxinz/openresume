import { readPdf } from "lib/parse-resume-from-pdf/read-pdf";
import { groupTextItemsIntoLines } from "lib/parse-resume-from-pdf/group-text-items-into-lines";
import { groupLinesIntoSections } from "lib/parse-resume-from-pdf/group-lines-into-sections";
import { extractResumeFromSections } from "lib/parse-resume-from-pdf/extract-resume-from-sections";
import { getSectionLinesByKeywords } from "lib/parse-resume-from-pdf/extract-resume-from-sections/lib/get-section-lines";
import {
  extractJsonArray,
  requestOllamaJson,
} from "lib/ai/ollama";
import type { ResumeWorkExperience } from "lib/redux/types";

/**
 * Resume parser util that parses a resume from a resume pdf file
 *
 * Note: The parser algorithm only works for single column resume in English language
 */
export const parseResumeFromPdf = async (fileUrl: string) => {
  // Step 1. Read a pdf resume file into text items to prepare for processing
  const textItems = await readPdf(fileUrl);

  // Step 2. Group text items into lines
  const lines = groupTextItemsIntoLines(textItems);

  // Step 3. Group lines into sections
  const sections = groupLinesIntoSections(lines);

  // Step 4. Extract resume from sections
  const resume = extractResumeFromSections(sections);

  if (typeof window !== "undefined") {
    const workLines = getSectionLinesByKeywords(sections, [
      "work",
      "experience",
      "employment",
      "history",
      "job",
    ]);
    const workText = workLines
      .flat()
      .map((item) => item.text)
      .join(" ");
    const enhanced = await enhanceWorkExperiencesWithAi(
      resume.workExperiences,
      workText
    );
    if (enhanced) {
      resume.workExperiences = enhanced;
    }
  }

  return resume;
};

const enhanceWorkExperiencesWithAi = async (
  workExperiences: ResumeWorkExperience[],
  workSectionText: string
) => {
  if (!workSectionText.trim()) return null;
  const prompt = `You are extracting resume work experience.\n\nWork section text:\n${workSectionText}\n\nExisting extracted entries (preserve order):\n${JSON.stringify(
    workExperiences,
    null,
    2
  )}\n\nReturn a JSON array of objects with fields: company, jobTitle, date.\nUse best guesses for company and jobTitle, even if existing values are present.\nOnly return JSON.`;
  const response = await requestOllamaJson({ prompt });
  const parsed = extractJsonArray(response);
  if (!Array.isArray(parsed)) return null;

  const merged = workExperiences.map((item, index) => {
    const candidate = parsed[index];
    if (!candidate || typeof candidate !== "object") return item;
    const candidateCompany =
      typeof candidate.company === "string" ? candidate.company.trim() : "";
    const candidateJobTitle =
      typeof candidate.jobTitle === "string" ? candidate.jobTitle.trim() : "";
    const candidateDate =
      typeof candidate.date === "string" ? candidate.date.trim() : "";
    return {
      ...item,
      company: candidateCompany || item.company || "",
      jobTitle: candidateJobTitle || item.jobTitle || "",
      date: candidateDate || item.date || "",
    };
  });

  return merged.map((item) => {
    if (item.jobTitle || !item.company) return item;
    if (isLikelyJobTitle(item.company) && !isLikelyCompany(item.company)) {
      return { ...item, jobTitle: item.company, company: "" };
    }
    return item;
  });
};

const JOB_TITLE_KEYWORDS = [
  "accountant",
  "advisor",
  "analyst",
  "architect",
  "assistant",
  "associate",
  "consultant",
  "co-founder",
  "cofounder",
  "cto",
  "ceo",
  "cfo",
  "designer",
  "developer",
  "director",
  "engineer",
  "founder",
  "head",
  "intern",
  "lead",
  "manager",
  "president",
  "researcher",
  "scientist",
  "specialist",
  "supervisor",
  "teacher",
  "technician",
  "vp",
  "vice",
];

const COMPANY_KEYWORDS = [
  "inc",
  "llc",
  "ltd",
  "corp",
  "corporation",
  "company",
  "co.",
  "technologies",
  "systems",
  "labs",
  "studio",
  "university",
  "college",
  "group",
  "partners",
  "agency",
];

const isLikelyJobTitle = (text: string) => {
  const normalized = text.toLowerCase();
  return JOB_TITLE_KEYWORDS.some((keyword) => normalized.includes(keyword));
};

const isLikelyCompany = (text: string) => {
  const normalized = text.toLowerCase();
  return COMPANY_KEYWORDS.some((keyword) => normalized.includes(keyword));
};
