# Data Model: Resume Evaluation Suite

**Date**: 2026-01-12  
**Feature**: /media/john/OS/Codex/open-resume-main/specs/001-resume-evaluation/spec.md

## Entities

### Resume

- **id**: string (session-scoped)
- **sourceType**: enum (PDF, DOCX, DOC)
- **sections**: ResumeSection[]
- **skills**: Skill[]
- **languages**: Language[]
- **imagesPresent**: boolean
- **lastUpdatedAt**: datetime

**Validation rules**:
- Must include at least one section (summary, experience, education, skills).

### ResumeSection

- **id**: string
- **type**: enum (Summary, Experience, Education, Projects, Skills, Languages, Custom)
- **title**: string
- **content**: string[]
- **lastUpdatedAt**: datetime

**Validation rules**:
- Experience and education entries must include title + date when provided.

### JobDescription

- **id**: string (session-scoped)
- **text**: string
- **extractedKeywords**: string[]
- **prioritySkills**: Skill[]

**Validation rules**:
- Text must be non-empty for evaluation.

### EvaluationResult

- **id**: string
- **overallScore**: number (0-100)
- **atsScore**: number (0-100)
- **band**: enum (Needs Work, Developing, Competitive, Strong)
- **componentScores**: ScoreComponent[]
- **matchedKeywords**: string[]
- **missingKeywords**: string[]
- **matchedSkills**: string[]
- **missingSkills**: string[]
- **generatedAt**: datetime

### ScoreComponent

- **name**: string
- **weight**: number (0-1)
- **score**: number (0-100)
- **evidence**: string[]

### Suggestion

- **id**: string
- **sectionType**: enum (Summary, Experience, Education, Skills, Languages)
- **summary**: string
- **actions**: string[]
- **example**: string

### Skill

- **name**: string
- **category**: string (optional)
- **source**: enum (Resume, JobDescription, UserInput)

### Language

- **name**: string
- **proficiency**: string

## Relationships

- Resume 1..* ResumeSection
- Resume 1..* Skill
- Resume 0..* Language
- JobDescription 1..* Skill (prioritySkills)
- EvaluationResult 1..* ScoreComponent
- EvaluationResult 0..* Suggestion

## State Transitions

- Resume uploaded → parsed → editable → evaluated
- Resume edited → evaluation recalculated
- Job description updated → evaluation recalculated
