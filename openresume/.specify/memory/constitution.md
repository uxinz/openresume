<!--
Sync Impact Report
- Version change: 0.1.0 → 0.1.1
- Modified principles: N/A (template initialization)
- Added sections: Core Principles; Evaluation Standards; Delivery & Quality Gates; Governance
- Removed sections: None
- Templates requiring updates: ✅ updated .specify/templates/plan-template.md;
  ✅ updated .specify/templates/spec-template.md; ✅ updated .specify/templates/tasks-template.md;
  ⚠ pending .specify/templates/commands/*.md (none found)
- Follow-up TODOs: None
-->
# OpenResume Constitution

## Core Principles

### I. Evidence-Based Scoring
Scores MUST be derived from parsed resume content and job description requirements
using a documented rubric with weighted components. Outputs MUST include a factor
breakdown that explains the score. Rationale: users must trust and verify the
evaluation logic.

### II. Deterministic & Traceable Parsing
Parsing MUST be deterministic: identical inputs yield identical structured output
and scores. The system MUST retain intermediate parse artifacts in-memory for
debugging and surface parsing errors clearly. Rationale: reproducibility is
required for reliable scoring and troubleshooting.

### III. Humanized, Non-Fabricated Guidance
Suggestions MUST be constructive, human, and tied to specific gaps in the score.
The system MUST NOT invent skills, experience, or achievements. Rationale: advice
must be safe, credible, and actionable.

### IV. Privacy-First, Local Processing
Resume and job description content MUST be processed locally by default with no
network calls unless the user explicitly opts in. Raw content MUST NOT be logged
or stored beyond the active session. Rationale: users entrust sensitive data.

### V. Fairness & Skill Taxonomy Integrity
Scoring MUST NOT use protected attributes or proxy signals. Skill taxonomies and
synonym mappings MUST be transparent and allow user overrides. Rationale: reduce
bias and keep matching auditable.

## Evaluation Standards

- Use a 0-100% score with labeled bands (e.g., 0-49% Needs Work, 50-69%
  Developing, 70-84% Competitive, 85-100% Strong).
- Derive the score from documented components: parsing completeness, skill match
  coverage, role relevance, and resume clarity/structure.
- Provide a breakdown showing each component's weight and contribution.
- Provide top improvement priorities ranked by expected score impact.
- Keep skill matching explainable (synonym mapping + source evidence).

## Delivery & Quality Gates

- Any change to parsing, scoring, or taxonomy MUST include tests for
  determinism and expected score deltas.
- Maintain golden input/output fixtures for resume parsing and scoring.
- Review checklist MUST confirm privacy defaults and non-fabrication guidance.
- Changes to scoring rubric or bands MUST include a version bump and migration
  note describing behavioral impact.

## Governance

- The constitution supersedes all other guidance.
- Amendments require a documented rationale in a PR, impact analysis, and a
  semantic version bump.
- Compliance review is required in plans/specs via the Constitution Check gate.
- Use `README.md` for product overview and `.specify/templates/*` for planning
  artifacts.

**Version**: 0.1.1 | **Ratified**: 2026-01-12 | **Last Amended**: 2026-01-12
