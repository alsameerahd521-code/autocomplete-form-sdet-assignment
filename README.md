# Autocomplete Form Testing Framework

End-to-end automated testing suite built with **Playwright (TypeScript)** covering the UI and API
of the Autocomplete Form component (`/autocomplete-form`), produced for the SDET practical
assignment.

## Repository Structure
```
├── README.md
├── package.json
├── playwright.config.ts
├── docs/
│   ├── 1-requirement-analysis.md
│   ├── 2-test-scenarios.md
│   ├── 3-defect-identification.md
│   ├── 4-test-cases.md
│   ├── 7-ai-reflection.md
│   └── 8-architecture-discussion.md
└── tests/
    ├── ui/
    │   ├── pages/
    │   │   └── AutocompletePage.ts
    │   └── tests/
    │       └── autocomplete.spec.ts
    └── api/
        └── tests/
            └── api_autocomplete.spec.ts
```

## Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher

## Setup
```bash
npm install
npx playwright install chromium
```

## Environment Variables
| Variable | Default | Purpose |
|---|---|---|
| `BASE_URL` | `https://test.com` | Base URL for the UI form under test |
| `BASE_API_URL` | `https://test.com/api/autocomplete-form` | Base URL for the REST API |
| `TEST_RECORD_ID` | `sample-record-id` | ID of a record to fetch for API assertions (set by a setup step in a real CI run) |

## Running the Suite
```bash
# Run everything (UI + API)
npx playwright test

# UI suite only
npx playwright test tests/ui

# API contract suite only
npx playwright test tests/api

# View the HTML report
npx playwright show-report
```

Several assertions in the API suite (`TC-API-002`, `TC-API-003`, `TC-API-004`) are expected to
**fail** against the known-defective sample payload from the assignment — this is intentional and
documents the confirmed defects in `docs/3-defect-identification.md` (stringified `completed`,
UTC-instead-of-local timestamps, truncated `locale`).

## Notes / Assumptions
- Login and admin configuration are out of scope; the UI suite assumes an authenticated session is
  established beforehand (e.g., via Playwright `storageState` — see the commented line in
  `playwright.config.ts`).
- The API suite assumes `TEST_RECORD_ID` points to a record from a prior valid submission; in a full
  CI pipeline this would typically come from a `beforeAll` step that performs a real submission and
  captures the resulting ID.
- Locked QA assumptions used to resolve requirement ambiguities (case-insensitive filtering,
  backend-driven validation, local-time timestamp format, `suggestion_list` semantics, and a
  simulated FR-03 config flag) are documented in `docs/1-requirement-analysis.md`.

## AI Usage Disclosure
Per the assignment's AI usage policy, `docs/7-ai-reflection.md` documents how AI assistance (Claude)
was used throughout this work. The complete JSON transcript of the AI conversation is included at
`ai-conversation-transcript.json` in the repository root, per the assignment's stated requirement.
