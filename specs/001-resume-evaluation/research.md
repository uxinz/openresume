# Research: Resume Evaluation Suite

**Date**: 2026-01-12  
**Feature**: /media/john/OS/Codex/open-resume-main/specs/001-resume-evaluation/spec.md

## Decision 1: Local-first parsing and scoring

**Decision**: Keep evaluation fully in-browser using existing PDF/DOCX parsing
utilities and compute scores locally.

**Rationale**: Aligns with privacy-first constraints and avoids storing sensitive
resume content.

**Alternatives considered**: Server-side parsing and scoring (rejected due to
privacy and infrastructure overhead).

## Decision 2: File normalization strategy

**Decision**: Accept PDF/DOCX directly; require DOC to be converted to DOCX
before evaluation.

**Rationale**: Existing browser parsing supports PDF and DOCX; DOC conversion in
browser is unreliable without additional tooling.

**Alternatives considered**: Add DOC conversion library or server-side conversion
(rejected due to size, complexity, and privacy constraints).

## Decision 3: Image detection

**Decision**: Detect PDF images via pdfjs operator list to flag photo presence.

**Rationale**: Fast, deterministic, and works on existing PDF parsing pipeline.

**Alternatives considered**: Full rasterization and image extraction (rejected
for performance and memory overhead).

## Decision 4: ATS score composition

**Decision**: Compute ATS score from keyword coverage, section completeness, and
parsing quality (when available), with a labeled 0-100% band.

**Rationale**: Provides explainable scoring aligned with the constitution’s
rubric requirements.

**Alternatives considered**: Single keyword-only score (rejected as too narrow
and not reflective of resume structure quality).
