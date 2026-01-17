"use client";

import { useEffect, useMemo, useState, type DragEvent } from "react";
import { LockClosedIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { Heading, Paragraph } from "components/documentation";
import { cx } from "lib/cx";
import { parseResumeFromPdf } from "lib/parse-resume-from-pdf";
import { detectPdfHasImages } from "lib/parse-resume-from-pdf/detect-pdf-images";
import { parseResumeFromDocx } from "lib/parse-resume-from-docx";
import {
  normalizeText,
  parseSkillsInput,
  splitToKeywords,
} from "lib/resume-evaluator/keywords";
import {
  getAverageScore,
  getKeywordMatchScore,
  getParsingScore,
  getAtsScore,
} from "lib/resume-evaluator/scoring";
import {
  getResumeSectionText,
  getSectionCompletenessScore,
} from "lib/resume-evaluator/sections";
import { getScoreBand } from "lib/resume-evaluator/bands";
import {
  buildSectionSuggestions,
  type SectionSuggestion,
} from "lib/resume-evaluator/suggestions";
import type { Resume } from "lib/redux/types";

const getFileSizeString = (size: number) =>
  size > 1000 * 1000
    ? `${(size / 1000 / 1000).toFixed(2)} MB`
    : `${(size / 1000).toFixed(2)} KB`;

const resumeToText = (resume: Resume) => {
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
  const skills = [
    ...resume.skills.featuredSkills.map((item) => item.skill),
    ...resume.skills.descriptions,
  ];

  return [
    resume.profile.name,
    resume.profile.email,
    resume.profile.phone,
    resume.profile.url,
    resume.profile.summary,
    resume.profile.location,
    ...work,
    ...education,
    ...projects,
    ...skills,
    ...resume.custom.descriptions,
  ]
    .filter(Boolean)
    .join(" ");
};

type Analysis = {
  overallScore: number;
  atsScore: number;
  atsBand: string;
  jobMatchScore: number;
  skillMatchScore: number | null;
  parsingScore: number | null;
  experienceScore: number;
  educationScore: number;
  projectScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  matchedSkills: string[];
  missingSkills: string[];
  resumeSource: "pdf" | "docx";
  resumeTextLength: number;
  hasPhoto: boolean | null;
  sectionSuggestions: SectionSuggestion[];
};

export default function ResumeEvaluatorPage() {
  const [jobDescription, setJobDescription] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [profileUpdate, setProfileUpdate] = useState("");
  const [experienceUpdate, setExperienceUpdate] = useState("");
  const [educationUpdate, setEducationUpdate] = useState("");
  const [skillsUpdate, setSkillsUpdate] = useState("");
  const [languagesUpdate, setLanguagesUpdate] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState("");
  const [isHovering, setIsHovering] = useState(false);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    return () => {
      if (fileUrl) URL.revokeObjectURL(fileUrl);
    };
  }, [fileUrl]);

  const skillsList = useMemo(
    () => parseSkillsInput(skillsInput),
    [skillsInput]
  );

  const setNewFile = (newFile: File) => {
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    setFile(newFile);
    setFileUrl(URL.createObjectURL(newFile));
    setError("");
    setAnalysis(null);
  };

  const onFileSelected = (newFile: File) => {
    if (
      !newFile.name.endsWith(".pdf") &&
      !newFile.name.endsWith(".docx") &&
      !newFile.name.endsWith(".doc")
    ) {
      setError("Only PDF, DOCX, or DOC files are supported.");
      return;
    }
    setNewFile(newFile);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const newFile = event.dataTransfer.files[0];
    if (newFile) onFileSelected(newFile);
    setIsHovering(false);
  };

  const onAnalyze = async () => {
    if (!jobDescription.trim()) {
      setError("Please add a job description.");
      return;
    }
    if (!file || !fileUrl) {
      setError("Please upload a resume PDF, DOCX, or DOC file.");
      return;
    }

    setIsAnalyzing(true);
    setError("");
    try {
      let resumeText = "";
      let parsingScore: number | null = null;
      let resumeSource: Analysis["resumeSource"] = "pdf";
      let experienceText = "";
      let educationText = "";
      let projectText = "";
      let resume: Resume | null = null;
      let hasPhoto: boolean | null = null;

      if (file.name.endsWith(".pdf")) {
        resume = await parseResumeFromPdf(fileUrl);
        resumeText = resumeToText(resume);
        parsingScore = getParsingScore(resume);
        resumeSource = "pdf";
        const sectionText = getResumeSectionText(resume);
        experienceText = sectionText.work;
        educationText = sectionText.education;
        projectText = sectionText.projects;
        hasPhoto = await detectPdfHasImages(fileUrl);
      } else {
        try {
          resumeText = await parseResumeFromDocx(file);
        } catch (err) {
          setError(
            "DOC files must be converted to DOCX before evaluation. Please convert and retry."
          );
          return;
        }
        parsingScore = null;
        resumeSource = "docx";
        experienceText = resumeText;
        educationText = resumeText;
        projectText = resumeText;
        hasPhoto = null;
      }

      const updateText = [
        profileUpdate,
        experienceUpdate,
        educationUpdate,
        skillsUpdate,
        languagesUpdate,
      ]
        .filter(Boolean)
        .join(" ");

      const fullResumeText = `${resumeText} ${updateText}`.trim();
      const normalizedResumeText = normalizeText(fullResumeText);
      const jobKeywords = splitToKeywords(jobDescription);
      const resumeKeywords = splitToKeywords(fullResumeText);
      const resumeKeywordSet = new Set(resumeKeywords);
      const matchedKeywords = jobKeywords.filter((keyword) =>
        resumeKeywordSet.has(keyword)
      );
      const missingKeywords = jobKeywords.filter(
        (keyword) => !resumeKeywordSet.has(keyword)
      );

      const normalizedSkills = skillsList.map((skill) => ({
        label: skill,
        normalized: normalizeText(skill),
      }));
      const matchedSkills = normalizedSkills
        .filter((skill) => normalizedResumeText.includes(skill.normalized))
        .map((skill) => skill.label);
      const missingSkills = normalizedSkills
        .filter((skill) => !normalizedResumeText.includes(skill.normalized))
        .map((skill) => skill.label);

      const jobMatchScore = jobKeywords.length
        ? Math.round((matchedKeywords.length / jobKeywords.length) * 100)
        : 0;
      const experienceScore = getKeywordMatchScore(experienceText, jobKeywords);
      const educationScore = getKeywordMatchScore(educationText, jobKeywords);
      const projectScore = getKeywordMatchScore(projectText, jobKeywords);
      const skillMatchScore = skillsList.length
        ? Math.round((matchedSkills.length / skillsList.length) * 100)
        : null;

      // Scoring rubric: ATS = job match + section completeness + optional skills + parsing quality.
      const sectionCompletenessScore = getSectionCompletenessScore(
        resume,
        fullResumeText
      );
      const atsScore = getAtsScore({
        jobMatchScore,
        sectionCompletenessScore,
        skillMatchScore,
        parsingScore,
      });

      const scoreParts = [
        jobMatchScore,
        experienceScore,
        educationScore,
        projectScore,
      ];
      if (skillMatchScore !== null) scoreParts.push(skillMatchScore);
      if (parsingScore !== null) scoreParts.push(parsingScore);
      const overallScore = getAverageScore(scoreParts);

      setAnalysis({
        overallScore,
        atsScore,
        atsBand: getScoreBand(atsScore),
        jobMatchScore,
        skillMatchScore,
        parsingScore,
        experienceScore,
        educationScore,
        projectScore,
        matchedKeywords,
        missingKeywords,
        matchedSkills: skillsList.length ? matchedSkills : [],
        missingSkills: skillsList.length ? missingSkills : [],
        resumeSource,
        resumeTextLength: fullResumeText.length,
        hasPhoto,
        sectionSuggestions: buildSectionSuggestions({
          resume,
          resumeText: fullResumeText,
          missingSkills: skillsList.length ? missingSkills : [],
          missingKeywords,
        }),
      });
    } catch (err) {
      setError(
        "Something went wrong while analyzing the resume. Please verify the file is a readable PDF or DOCX."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const onRemove = () => {
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    setFile(null);
    setFileUrl("");
    setAnalysis(null);
  };

  return (
    <main className="min-h-[calc(100vh-var(--top-nav-bar-height))] bg-slate-50">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <Heading className="!mt-0 text-primary">Resume Evaluator</Heading>
          <Paragraph>
            Compare a resume against a job description. The analysis runs in
            your browser and highlights ATS quality, keyword coverage, skill
            gaps, and section readiness.
          </Paragraph>
          <div className="mt-6 space-y-5">
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Job description
              </label>
              <textarea
                className="mt-2 h-40 w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                placeholder="Paste the role description here..."
                value={jobDescription}
                onChange={(event) => {
                  setJobDescription(event.target.value);
                  setAnalysis(null);
                }}
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Optional skills (comma or line separated)
              </label>
              <textarea
                className="mt-2 h-20 w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                placeholder="React, TypeScript, AWS, SQL"
                value={skillsInput}
                onChange={(event) => {
                  setSkillsInput(event.target.value);
                  setAnalysis(null);
                }}
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Resume file (PDF, DOCX, or DOC)
              </label>
              <div
                className={cx(
                  "mt-2 rounded-md border-2 border-dashed border-slate-200 px-4 py-6 text-center",
                  isHovering && "border-sky-400 bg-sky-50"
                )}
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsHovering(true);
                }}
                onDragLeave={() => setIsHovering(false)}
                onDrop={onDrop}
              >
                {!file ? (
                  <>
                    <p className="text-sm font-semibold text-slate-700">
                      Browse a PDF, DOCX, or DOC file or drop it here
                    </p>
                    <p className="mt-2 flex items-center justify-center text-xs text-slate-500">
                      <LockClosedIcon className="mr-1 h-4 w-4" />
                      File data stays in your browser
                    </p>
                    <label className="mt-4 inline-flex cursor-pointer rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:border-slate-300">
                      Browse file
                      <input
                        type="file"
                        className="sr-only"
                        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        onChange={(event) => {
                          const files = event.target.files;
                          if (files && files[0]) onFileSelected(files[0]);
                        }}
                      />
                    </label>
                  </>
                ) : (
                  <div className="flex items-center justify-center gap-3">
                    <div className="text-sm font-semibold text-slate-700">
                      {file.name} - {getFileSizeString(file.size)}
                    </div>
                    <button
                      type="button"
                      className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                      onClick={onRemove}
                      title="Remove file"
                    >
                      <XMarkIcon className="h-5 w-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
            {error && (
              <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                {error}
              </p>
            )}
            <button
              type="button"
              className="btn-primary w-full"
              onClick={onAnalyze}
              disabled={isAnalyzing}
            >
              {isAnalyzing ? "Analyzing..." : "Analyze Resume"}
            </button>
            <p className="text-xs text-slate-500">
              Note: The PDF parser works best on single-column resumes. DOC
              files must be converted to DOCX before evaluation.
            </p>
          </div>
        </section>
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <Heading level={2} className="!mt-0 text-slate-800">
            Evaluation Results
          </Heading>
          {!analysis ? (
            <Paragraph>
              Upload a resume and job description to see a match score, missing
              skills, and keyword coverage.
            </Paragraph>
          ) : (
            <div className="space-y-6">
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-5">
                <p className="text-xs uppercase tracking-wide text-slate-500">
                  Overall Match
                </p>
                <p className="mt-2 text-3xl font-semibold text-slate-900">
                  {analysis.overallScore}%
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  Based on equal-weighted sections using job keywords
                  {analysis.skillMatchScore !== null
                    ? ", optional skills,"
                    : ""}
                  {analysis.parsingScore !== null ? " and parsing quality." : "."}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white px-4 py-5">
                <p className="text-xs uppercase tracking-wide text-slate-500">
                  ATS Quality
                </p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">
                  {analysis.atsScore}% • {analysis.atsBand}
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  Combines section completeness, keyword coverage, and parsing
                  quality for ATS-style tracking.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-lg border border-slate-200 px-3 py-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    Job Match
                  </p>
                  <p className="mt-2 text-xl font-semibold text-slate-800">
                    {analysis.jobMatchScore}%
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 px-3 py-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    Experience
                  </p>
                  <p className="mt-2 text-xl font-semibold text-slate-800">
                    {analysis.experienceScore}%
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 px-3 py-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    Education
                  </p>
                  <p className="mt-2 text-xl font-semibold text-slate-800">
                    {analysis.educationScore}%
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 px-3 py-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    Skills Match
                  </p>
                  <p className="mt-2 text-xl font-semibold text-slate-800">
                    {analysis.skillMatchScore !== null
                      ? `${analysis.skillMatchScore}%`
                      : "N/A"}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 px-3 py-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    Projects
                  </p>
                  <p className="mt-2 text-xl font-semibold text-slate-800">
                    {analysis.projectScore}%
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 px-3 py-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    Parsing Quality
                  </p>
                  <p className="mt-2 text-xl font-semibold text-slate-800">
                    {analysis.parsingScore !== null
                      ? `${analysis.parsingScore}%`
                      : "N/A"}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700">
                  Keyword coverage
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Based on job description keywords.
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-md border border-slate-200 px-3 py-3">
                    <p className="text-xs font-semibold text-slate-600">
                      Matched
                    </p>
                    <p className="mt-2 text-sm text-slate-700">
                      {analysis.matchedKeywords.length
                        ? analysis.matchedKeywords.slice(0, 20).join(", ")
                        : "No matches yet."}
                    </p>
                  </div>
                  <div className="rounded-md border border-slate-200 px-3 py-3">
                    <p className="text-xs font-semibold text-slate-600">
                      Missing
                    </p>
                    <p className="mt-2 text-sm text-slate-700">
                      {analysis.missingKeywords.length
                        ? analysis.missingKeywords.slice(0, 20).join(", ")
                        : "No missing keywords detected."}
                    </p>
                  </div>
                </div>
              </div>
              {skillsList.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-slate-700">
                    Skills gap
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-md border border-slate-200 px-3 py-3">
                      <p className="text-xs font-semibold text-slate-600">
                        Matched
                      </p>
                      <p className="mt-2 text-sm text-slate-700">
                        {analysis.matchedSkills.length
                          ? analysis.matchedSkills.slice(0, 20).join(", ")
                          : "No skills matched yet."}
                      </p>
                    </div>
                    <div className="rounded-md border border-slate-200 px-3 py-3">
                      <p className="text-xs font-semibold text-slate-600">
                        Missing
                      </p>
                      <p className="mt-2 text-sm text-slate-700">
                        {analysis.missingSkills.length
                          ? analysis.missingSkills.slice(0, 20).join(", ")
                          : "No missing skills detected."}
                      </p>
                    </div>
                  </div>
                </div>
              )}
              <div className="rounded-lg border border-slate-200 bg-white px-4 py-5">
                <p className="text-xs uppercase tracking-wide text-slate-500">
                  Profile Photo
                </p>
                <p className="mt-2 text-sm text-slate-700">
                  {analysis.hasPhoto === null
                    ? "Photo detection is only available for PDFs."
                    : analysis.hasPhoto
                      ? "Photo detected in the resume."
                      : "No photo detected in the resume."}
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    className="rounded-md border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
                  >
                    Replace photo
                  </button>
                  <button
                    type="button"
                    className="rounded-md border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
                  >
                    Remove photo
                  </button>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Photo actions will apply when you update your resume content.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white px-4 py-5">
                <p className="text-xs uppercase tracking-wide text-slate-500">
                  Quick Updates
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  Add edits here to see how they affect scores.
                </p>
                <div className="mt-3 space-y-3 text-sm">
                  <textarea
                    className="h-16 w-full rounded-md border border-slate-200 px-2 py-2"
                    placeholder="Profile summary update"
                    value={profileUpdate}
                    onChange={(event) => setProfileUpdate(event.target.value)}
                  />
                  <textarea
                    className="h-16 w-full rounded-md border border-slate-200 px-2 py-2"
                    placeholder="Experience update"
                    value={experienceUpdate}
                    onChange={(event) => setExperienceUpdate(event.target.value)}
                  />
                  <textarea
                    className="h-14 w-full rounded-md border border-slate-200 px-2 py-2"
                    placeholder="Education update"
                    value={educationUpdate}
                    onChange={(event) => setEducationUpdate(event.target.value)}
                  />
                  <textarea
                    className="h-14 w-full rounded-md border border-slate-200 px-2 py-2"
                    placeholder="Skills update"
                    value={skillsUpdate}
                    onChange={(event) => setSkillsUpdate(event.target.value)}
                  />
                  <textarea
                    className="h-12 w-full rounded-md border border-slate-200 px-2 py-2"
                    placeholder="Languages update"
                    value={languagesUpdate}
                    onChange={(event) => setLanguagesUpdate(event.target.value)}
                  />
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  Tip: re-run Analyze Resume to re-score after edits.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white px-4 py-5">
                <p className="text-sm font-semibold text-slate-700">
                  Humanized section updates
                </p>
                <div className="mt-4 space-y-4">
                  {analysis.sectionSuggestions.map((section) => (
                    <div
                      key={section.title}
                      className="rounded-md border border-slate-200 px-4 py-4"
                    >
                      <p className="text-sm font-semibold text-slate-800">
                        {section.title}
                      </p>
                      <p className="mt-2 text-sm text-slate-600">
                        {section.summary}
                      </p>
                      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
                        {section.actions.map((action) => (
                          <li key={action}>{action}</li>
                        ))}
                      </ul>
                      <div className="mt-3 rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-600">
                        {section.example}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="text-xs text-slate-500">
                Resume source: {analysis.resumeSource.toUpperCase()} • Parsed
                text length: {analysis.resumeTextLength.toLocaleString()} chars
                {analysis.parsingScore === null
                  ? " • Parsing quality not scored for DOC/DOCX resumes."
                  : ""}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
