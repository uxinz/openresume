# Implementation Plan: Resume Evaluation Suite

**Branch**: `001-resume-evaluation` | **Date**: 2026-01-12 | **Spec**: /media/john/OS/Codex/open-resume-main/specs/001-resume-evaluation/spec.md
**Input**: Feature specification from `/specs/001-resume-evaluation/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Deliver a local-first resume evaluation flow that accepts PDF/DOC/DOCX inputs,
produces a 0-100% ATS score with explainable breakdowns, highlights keyword and
skill gaps, and generates humanized section updates without fabrication. The
feature uses existing in-browser parsing utilities and adds evaluation logic,
image detection, and editable update inputs to re-score content.

## Technical Context

**Language/Version**: TypeScript (Next.js 13)  
**Primary Dependencies**: React, Redux Toolkit, Tailwind CSS, pdfjs-dist, mammoth  
**Storage**: Browser localStorage (existing), in-memory session data  
**Testing**: Jest  
**Target Platform**: Web browsers (desktop + mobile)  
**Project Type**: Web application  
**Performance Goals**: Return evaluation results within 30 seconds for 95% of runs  
**Constraints**: Local-only processing, no raw content persisted beyond session  
**Scale/Scope**: Single-resume evaluation per session, single-user usage

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Evidence-based scoring with documented rubric and factor breakdown
- Deterministic parsing with traceable artifacts and reproducible scores
- Humanized suggestions that never fabricate skills or experience
- Privacy-first local processing defaults and no raw-content logging
- Fairness: no protected attribute signals; transparent skill taxonomy

**Gate Status**: Pass (no violations identified)

**Post-Design Gate Status**: Pass (research and contracts remain aligned)

## Project Structure

### Documentation (this feature)

```text
specs/001-resume-evaluation/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── resume-evaluator/
│   │   └── page.tsx
│   ├── resume-import/
│   │   └── page.tsx
│   └── resume-builder/
│       └── page.tsx
├── app/lib/
│   ├── parse-resume-from-pdf/
│   │   ├── index.ts
│   │   └── detect-pdf-images.ts
│   ├── parse-resume-from-docx.ts
│   └── redux/
│       └── types.ts
```

**Structure Decision**: Single web application using Next.js `src/app` routes
with shared parsing utilities under `src/app/lib`.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| N/A | N/A | N/A |
