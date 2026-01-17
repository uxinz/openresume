---

description: "Task list for Resume Evaluation Suite implementation"
---

# Tasks: Resume Evaluation Suite

**Input**: Design documents from `/specs/001-resume-evaluation/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/, quickstart.md

**Tests**: Tests are REQUIRED for parsing, scoring, or taxonomy changes.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `tests/` at repository root
- **Web app**: `src/app/`
- Paths shown below assume web app structure

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Confirm resume evaluation entry point in src/app/resume-evaluator/page.tsx
- [x] T002 [P] Create evaluation fixtures in src/app/lib/parse-resume-from-pdf/__tests__/fixtures/
- [x] T003 [P] Add scoring utilities test scaffold in src/app/lib/__tests__/resume-evaluator.test.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 Define shared scoring helpers in src/app/lib/resume-evaluator/scoring.ts
- [x] T005 [P] Define keyword extraction helpers in src/app/lib/resume-evaluator/keywords.ts
- [x] T006 Define ATS band mapping in src/app/lib/resume-evaluator/bands.ts
- [x] T007 [P] Add section completeness rules in src/app/lib/resume-evaluator/sections.ts
- [x] T008 [P] Document scoring rubric in src/app/resume-evaluator/page.tsx

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Full Resume Evaluation (Priority: P1) 🎯 MVP

**Goal**: Provide ATS scoring with explainable breakdowns from resume + job description

**Independent Test**: Upload a resume and job description; verify overall score, ATS score, and breakdowns render

### Tests for User Story 1 (REQUIRED when parsing/scoring/taxonomy is touched) ⚠️

- [x] T009 [P] [US1] Add keyword coverage tests in src/app/lib/__tests__/resume-evaluator.test.ts
- [x] T010 [P] [US1] Add ATS score composition tests in src/app/lib/__tests__/resume-evaluator.test.ts
- [x] T011 [P] [US1] Add parsing completeness tests in src/app/lib/__tests__/resume-evaluator.test.ts

### Implementation for User Story 1

- [x] T012 [US1] Wire scoring helpers into src/app/resume-evaluator/page.tsx
- [x] T013 [US1] Add ATS score breakdown UI in src/app/resume-evaluator/page.tsx
- [x] T014 [US1] Add keyword gap evidence panel in src/app/resume-evaluator/page.tsx

**Checkpoint**: User Story 1 is fully functional and testable independently

---

## Phase 4: User Story 2 - Humanized Section Feedback (Priority: P1)

**Goal**: Deliver humanized, non-fabricated suggestions per section

**Independent Test**: Run evaluation and confirm each section shows at least one actionable suggestion

### Tests for User Story 2 (REQUIRED when parsing/scoring/taxonomy is touched) ⚠️

- [x] T015 [P] [US2] Add suggestion guardrail tests in src/app/lib/__tests__/resume-evaluator.test.ts
- [x] T016 [P] [US2] Add section suggestion coverage tests in src/app/lib/__tests__/resume-evaluator.test.ts

### Implementation for User Story 2

- [x] T017 [US2] Implement suggestion builder in src/app/lib/resume-evaluator/suggestions.ts
- [x] T018 [US2] Connect suggestions to UI in src/app/resume-evaluator/page.tsx

**Checkpoint**: User Story 2 suggestions render with humanized guidance

---

## Phase 5: User Story 3 - File Adaptation & Image Handling (Priority: P2)

**Goal**: Support PDF/DOC/DOCX uploads with image detection and actions

**Independent Test**: Upload each supported file type; verify detection messaging and image actions appear

### Tests for User Story 3 (REQUIRED when parsing/scoring/taxonomy is touched) ⚠️

- [x] T019 [P] [US3] Add PDF image detection tests in src/app/lib/parse-resume-from-pdf/__tests__/detect-pdf-images.test.ts
- [x] T020 [P] [US3] Add file acceptance tests in src/app/resume-evaluator/page.test.tsx

### Implementation for User Story 3

- [x] T021 [US3] Add DOC upload guidance copy in src/app/resume-evaluator/page.tsx
- [x] T022 [US3] Wire image detection in src/app/lib/parse-resume-from-pdf/detect-pdf-images.ts
- [x] T023 [US3] Connect photo replace/remove controls in src/app/resume-evaluator/page.tsx

**Checkpoint**: User Story 3 handles file types and image controls clearly

---

## Phase 6: User Story 4 - Add Missing Fields (Priority: P2)

**Goal**: Allow users to add missing education, experience, skills, and languages during evaluation

**Independent Test**: Add a new entry in each field and confirm evaluation updates

### Tests for User Story 4 (REQUIRED when parsing/scoring/taxonomy is touched) ⚠️

- [x] T024 [P] [US4] Add re-score after updates tests in src/app/lib/__tests__/resume-evaluator.test.ts

### Implementation for User Story 4

- [x] T025 [US4] Add update inputs for education/experience/skills/languages in src/app/resume-evaluator/page.tsx
- [x] T026 [US4] Recalculate evaluation after updates in src/app/resume-evaluator/page.tsx

**Checkpoint**: User Story 4 updates resume content and re-scores correctly

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T027 [P] Refresh evaluator copy and helper text in src/app/resume-evaluator/page.tsx
- [x] T028 [P] Add basic error state coverage in src/app/resume-evaluator/page.tsx
- [x] T029 [P] Validate quickstart steps in /media/john/OS/Codex/open-resume-main/specs/001-resume-evaluation/quickstart.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2)
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational - No dependencies on other stories
- **User Story 2 (P1)**: Can start after Foundational - Independent but complements US1
- **User Story 3 (P2)**: Can start after Foundational - Independent
- **User Story 4 (P2)**: Can start after Foundational - Independent

### Within Each User Story

- Tests MUST be written and FAIL before implementation
- Models before services
- Services before endpoints
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- Setup tasks T002-T003 can run in parallel
- Foundational tasks T005 and T007 can run in parallel
- Test tasks within each story can run in parallel

---

## Parallel Example: User Story 1

```bash
Task: "Add keyword coverage tests in src/app/lib/__tests__/resume-evaluator.test.ts"
Task: "Add ATS score composition tests in src/app/lib/__tests__/resume-evaluator.test.ts"
Task: "Add parsing completeness tests in src/app/lib/__tests__/resume-evaluator.test.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. STOP and validate User Story 1 independently

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP)
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 3 → Test independently → Deploy/Demo
5. Add User Story 4 → Test independently → Deploy/Demo
