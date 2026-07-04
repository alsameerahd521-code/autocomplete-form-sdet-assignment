# AI Usage Reflection

## a. Tools Used
Claude (Anthropic), used via the claude.ai chat interface, working through this assignment
step-by-step across requirement analysis, test design, and automation code generation.

## b. Usage Areas
Claude assisted with:
- **Requirement analysis** — breaking down FR-01 through FR-05 into testable behaviors and flagging ambiguities before any test design began.
- **Edge-case generation** — a systematic pass across all five functional requirements covering input handling, filtering modes, submission behavior, and data contract boundaries.
- **Risk-ranked test scenarios** — a top-10 list ordered by business impact (data corruption/loss vs. UX degradation).
- **Detailed test cases** — 8 fully specified cases (TC-UI-001–004, TC-API-001–004) with preconditions, numbered steps, expected results, and test data.
- **Playwright UI automation** — a TypeScript Page Object Model (`AutocompletePage.ts`) and a mapped spec file (`autocomplete.spec.ts`) covering filtering, selection, keyboard navigation, and submission.
- **Playwright API contract/schema testing** — `api_autocomplete.spec.ts`, covering FR-05 schema validation, explicit data-type assertions, BCP 47 locale format checks, `suggestion_list` correctness, and negative test cases.

## c. Modifications Made (2 examples)

**Example 1 — Locking in explicit QA assumptions before test design.**
Several requirements were genuinely ambiguous as written: whether filtering is case-sensitive,
whether the Next button blocks invalid input client-side or always calls the API, and how FR-03's
admin-configurable match-anywhere mode could be verified without admin access. Rather than letting
the AI guess silently, these were resolved explicitly as locked engineering assumptions
(case-insensitive filtering; backend-driven validation via HTTP status; a simulated config flag for
FR-03) before moving from raw requirements into a deterministic, executable test suite. This turned
several open interpretations into one specific, testable contract.

**Example 2 — Holding firm on the source data schema.**
When a field-naming inconsistency (spaces vs. underscores across FR-05 properties) was proposed as
an additional defect, Claude was asked to re-verify it directly against the uploaded PDF rather than
accept the claim at face value. Both the FR-05 table and the sample JSON payload use underscores
consistently throughout, so that proposed defect was correctly rejected rather than baked into the
test assertions. This kept the API test suite's schema checks strictly aligned with the actual
source document instead of introducing a false defect.

## d. AI Limitations
The most instructive limitation in this session wasn't a wrong answer Claude gave outright — it was
a wrong answer it avoided only because it was asked to re-verify. When a space/underscore naming
discrepancy was suggested mid-conversation, Claude didn't have that claim independently flagged as
false ahead of time; it only caught the error because it was asked for a direct side-by-side check
against the source PDF rather than trusting the claim as stated. Had that verification step not been
requested, an incorrect defect could easily have been written into the test cases and API assertions.
This is a fair limitation to name: multi-turn AI-assisted analysis is vulnerable to confidently
building on a plausible-sounding but incorrect premise introduced mid-conversation, and the burden is
on the human engineer to periodically re-anchor claims back to the original source material rather
than assume earlier-session conclusions remain accurate as new claims are layered on top.

*(Per assignment instructions, the raw prompt file(s) and the complete JSON transcript of this AI
conversation should be exported from Claude.ai and included alongside this repository.)*
