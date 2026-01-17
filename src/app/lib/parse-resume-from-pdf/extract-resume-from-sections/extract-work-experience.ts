import type { ResumeWorkExperience } from "lib/redux/types";
import type {
  TextItem,
  FeatureSet,
  ResumeSectionToLines,
} from "lib/parse-resume-from-pdf/types";
import { getSectionLinesByKeywords } from "lib/parse-resume-from-pdf/extract-resume-from-sections/lib/get-section-lines";
import {
  DATE_FEATURE_SETS,
  hasNumber,
  getHasText,
  isBold,
} from "lib/parse-resume-from-pdf/extract-resume-from-sections/lib/common-features";
import { divideSectionIntoSubsections } from "lib/parse-resume-from-pdf/extract-resume-from-sections/lib/subsections";
import { getTextWithHighestFeatureScore } from "lib/parse-resume-from-pdf/extract-resume-from-sections/lib/feature-scoring-system";
import {
  getBulletPointsFromLines,
  getDescriptionsLineIdx,
  BULLET_POINTS,
} from "lib/parse-resume-from-pdf/extract-resume-from-sections/lib/bullet-points";

// prettier-ignore
const WORK_EXPERIENCE_KEYWORDS_LOWERCASE = ['work', 'experience', 'employment', 'history', 'job'];
// prettier-ignore
const JOB_TITLES = ['Accountant', 'Administrator', 'Advisor', 'Agent', 'Analyst', 'Apprentice', 'Architect', 'Assistant', 'Associate', 'Auditor', 'Bartender', 'Biologist', 'Bookkeeper', 'Buyer', 'Carpenter', 'Cashier', 'CEO', 'Clerk', 'Co-op', 'Co-Founder', 'Consultant', 'Coordinator', 'CTO', 'Developer', 'Designer', 'Director', 'Driver', 'Editor', 'Electrician', 'Engineer', 'Extern', 'Founder', 'Freelancer', 'Head', 'Intern', 'Janitor', 'Journalist', 'Laborer', 'Lawyer', 'Lead', 'Manager', 'Mechanic', 'Member', 'Nurse', 'Officer', 'Operator', 'Operation', 'Photographer', 'President', 'Producer', 'Recruiter', 'Representative', 'Researcher', 'Sales', 'Server', 'Scientist', 'Specialist', 'Supervisor', 'Teacher', 'Technician', 'Trader', 'Trainee', 'Treasurer', 'Tutor', 'Vice', 'VP', 'Volunteer', 'Webmaster', 'Worker'];

const normalizeWord = (word: string) =>
  word.replace(/[^A-Za-z]/g, "").toLowerCase();

const stripPunctuation = (word: string) => word.replace(/[^A-Za-z0-9]/g, "");

const splitCamelCase = (text: string) =>
  text.replace(/([a-z])([A-Z])/g, "$1 $2").trim();

const isDateToken = (word: string) =>
  /\d/.test(word) && /[\/–-]/.test(word);

const isLocationToken = (word: string) => {
  if (!word) return true;
  if (word.includes(",")) return true;
  const stripped = stripPunctuation(word);
  if (!stripped) return true;
  if (/^[A-Z]{2}$/.test(stripped)) return true;
  const lower = stripped.toLowerCase();
  return lower === "canada" || lower === "usa" || lower === "us" || lower === "uk";
};

const matchesJobTitleToken = (word: string) => {
  const normalized = normalizeWord(word);
  if (!normalized) return false;
  return JOB_TITLES.some((jobTitle) => {
    const normalizedTitle = normalizeWord(jobTitle);
    return (
      normalized === normalizedTitle ||
      normalized.endsWith(normalizedTitle)
    );
  });
};

const hasJobTitle = (item: TextItem) =>
  item.text.split(/\s/).some((word) => matchesJobTitleToken(word));
const hasMoreThan5Words = (item: TextItem) => item.text.split(/\s/).length > 5;
const JOB_TITLE_FEATURE_SET: FeatureSet[] = [
  [hasJobTitle, 4],
  [hasNumber, -4],
  [hasMoreThan5Words, -2],
];

export const extractWorkExperience = (sections: ResumeSectionToLines) => {
  const workExperiences: ResumeWorkExperience[] = [];
  const workExperiencesScores = [];
  const lines = getSectionLinesByKeywords(
    sections,
    WORK_EXPERIENCE_KEYWORDS_LOWERCASE
  );
  const subsections = divideSectionIntoSubsections(lines);

  for (const subsectionLines of subsections) {
    const descriptionsLineIdx = getDescriptionsLineIdx(subsectionLines) ?? 2;

    const subsectionInfoTextItems = subsectionLines
      .slice(0, descriptionsLineIdx)
      .flat();
    const [date, dateScores] = getTextWithHighestFeatureScore(
      subsectionInfoTextItems,
      DATE_FEATURE_SETS
    );
    const [jobTitle, jobTitleScores] = getTextWithHighestFeatureScore(
      subsectionInfoTextItems,
      JOB_TITLE_FEATURE_SET
    );
    const COMPANY_FEATURE_SET: FeatureSet[] = [
      [isBold, 2],
      [getHasText(date), -4],
      [getHasText(jobTitle), -4],
    ];
    const [company, companyScores] = getTextWithHighestFeatureScore(
      subsectionInfoTextItems,
      COMPANY_FEATURE_SET,
      false
    );
    const { company: companyFinal, jobTitle: jobTitleFinal } =
      resolveCompanyAndJobTitleFallback({
        subsectionLines,
        descriptionsLineIdx,
        date,
        jobTitle,
        company,
      });
    const fallbackCompany = resolveCompanyFallback({
      subsectionLines,
      descriptionsLineIdx,
      date,
      jobTitle: jobTitleFinal,
      company: companyFinal,
    });

    const subsectionDescriptionsLines =
      subsectionLines.slice(descriptionsLineIdx);
    const descriptions = getBulletPointsFromLines(subsectionDescriptionsLines);

    workExperiences.push({
      company: fallbackCompany || companyFinal,
      jobTitle: jobTitleFinal,
      date,
      descriptions,
    });
    workExperiencesScores.push({
      companyScores,
      jobTitleScores,
      dateScores,
    });
  }
  return { workExperiences, workExperiencesScores };
};

const isLikelyLocationLine = (text: string) => {
  if (/canada/i.test(text)) return true;
  if (/,\\s*[A-Za-z]{2}\\b/.test(text)) return true;
  return false;
};

const isBulletLine = (line: TextItem[]) =>
  line.some((item) =>
    BULLET_POINTS.some((bullet) => item.text.includes(bullet))
  );

const isLikelyJobTitleLine = (text: string) => {
  const words = text.split(/\s+/);
  return words.some((word) => matchesJobTitleToken(word));
};

const resolveCompanyAndJobTitleFallback = ({
  subsectionLines,
  descriptionsLineIdx,
  date,
  jobTitle,
  company,
}: {
  subsectionLines: TextItem[][];
  descriptionsLineIdx: number;
  date: string;
  jobTitle: string;
  company: string;
}) => {
  const infoLines = subsectionLines
    .slice(0, descriptionsLineIdx)
    .filter((line) => !isBulletLine(line));
  const infoLineTexts = infoLines.map((line) =>
    line.map((item) => item.text).join(" ").trim()
  );
  let companyFinal = company;
  let jobTitleFinal = jobTitle;

  const extractCompanyAfterTitle = (lineText: string, titleWord: string) => {
    const words = lineText.split(/\s+/);
    const titleIdx = words.findIndex((word) => word === titleWord);
    if (titleIdx < 0) return "";
    const afterTokens = words.slice(titleIdx + 1);
    const companyTokens = afterTokens.filter(
      (word) =>
        word &&
        !matchesJobTitleToken(word) &&
        !isLocationToken(word) &&
        !isDateToken(word) &&
        !/^[–-]+$/.test(word)
    );
    if (!companyTokens.length) return "";
    return splitCamelCase(companyTokens.join(" ")).trim();
  };

  const titleIdx = infoLineTexts.findIndex((lineText) =>
    isLikelyJobTitleLine(lineText)
  );
  if (!jobTitleFinal && titleIdx >= 0) {
    const titleLine = infoLineTexts[titleIdx];
    const titleWords = titleLine.split(/\s+/);
    const matchedWord = titleWords.find((word) => matchesJobTitleToken(word));
    jobTitleFinal = matchedWord ? splitCamelCase(matchedWord) : titleLine;
    if (matchedWord) {
      const companyFromLine = extractCompanyAfterTitle(titleLine, matchedWord);
      if (companyFromLine) {
        companyFinal = companyFromLine;
      }
    }
    if (!companyFinal || isLikelyLocationLine(companyFinal)) {
      const nextLineCandidate = infoLineTexts[titleIdx + 1] || "";
      if (
        nextLineCandidate &&
        !isLikelyLocationLine(nextLineCandidate) &&
        nextLineCandidate !== date &&
        !isLikelyJobTitleLine(nextLineCandidate)
      ) {
        companyFinal = splitCamelCase(nextLineCandidate);
      }
    }
  } else if (!jobTitleFinal && companyFinal && isLikelyJobTitleLine(companyFinal)) {
    const companyLineIdx = infoLineTexts.findIndex(
      (lineText) => lineText === companyFinal
    );
    const nextLineCandidate =
      companyLineIdx >= 0 ? infoLineTexts[companyLineIdx + 1] : "";
    const cleanedNextLine =
      nextLineCandidate &&
      !isLikelyLocationLine(nextLineCandidate) &&
      nextLineCandidate !== date
        ? nextLineCandidate
        : "";
    jobTitleFinal = splitCamelCase(companyFinal);
    companyFinal = cleanedNextLine ? splitCamelCase(cleanedNextLine) : "";
  }

  if (companyFinal && isLikelyLocationLine(companyFinal)) {
    const lineWithTitle = infoLineTexts.find((lineText) =>
      isLikelyJobTitleLine(lineText)
    );
    if (lineWithTitle) {
      const matchedWord = lineWithTitle
        .split(/\s+/)
        .find((word) => matchesJobTitleToken(word));
      if (matchedWord) {
        const companyFromLine = extractCompanyAfterTitle(
          lineWithTitle,
          matchedWord
        );
        if (companyFromLine) {
          companyFinal = companyFromLine;
          jobTitleFinal = jobTitleFinal || splitCamelCase(matchedWord);
        }
      }
    }
  }

  return { company: companyFinal, jobTitle: jobTitleFinal };
};

const resolveCompanyFallback = ({
  subsectionLines,
  descriptionsLineIdx,
  date,
  jobTitle,
  company,
}: {
  subsectionLines: TextItem[][];
  descriptionsLineIdx: number;
  date: string;
  jobTitle: string;
  company: string;
}) => {
  if (company && company !== jobTitle) return "";
  const infoLines = subsectionLines.slice(0, descriptionsLineIdx);
  const candidates = infoLines
    .map((line) => line.map((item) => item.text).join(" ").trim())
    .filter(Boolean)
    .filter((lineText) => lineText !== date)
    .filter((lineText) => lineText !== jobTitle)
    .filter((lineText) => !isLikelyLocationLine(lineText))
    .filter((lineText) => !lineText.includes(","))
    .filter((lineText) => !/[0-9]/.test(lineText));

  if (!candidates.length) return "";
  const nonTitleCandidates = candidates.filter(
    (lineText) => !isLikelyJobTitleLine(lineText)
  );
  const pool = nonTitleCandidates.length ? nonTitleCandidates : candidates;
  return pool[pool.length - 1];
};
