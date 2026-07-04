# Requirement Analysis

## Feature Summary
After login, the user is redirected to `/autocomplete-form` — a text input with a suggestion list,
a Next (submit) button, and success/error messaging. Submission calls a REST API that persists a
record matching the FR-05 data contract.

## Requirement Breakdown

| ID | Requirement | Notes |
|----|-------------|-------|
| FR-01 | Free text entry OR click/tap a suggestion | Both input paths must converge on the same submitted value. |
| FR-02 | Prefix-match filtering (default) | Only suggestions whose beginning matches the typed text remain visible. |
| FR-03 | Match-anywhere filtering (config-gated) | Backend-controlled; out of scope to set directly, so testing it requires a simulated or test-only toggle. |
| FR-04 | Submission → REST call → 200 → success/error message | Ambiguous whether Next is blocked client-side for invalid input, or always calls the API. |
| FR-05 | Data contract (8 fields) | `completed` must be boolean, `locale` must be a full BCP 47 tag (e.g. `en-IN`), timestamps must reflect local time. |

## Locked QA Assumptions
To move from ambiguous requirements to a deterministic, testable suite, the following assumptions
were explicitly adopted:
1. **Filtering is case-insensitive.**
2. **The Next button calls the API unconditionally**; the backend drives validation, and the UI's
   success/error message is determined by the HTTP response status.
3. **Timestamps use ISO 8601 with an explicit local offset** (e.g. `+05:30`), not UTC (`Z`).
4. **`suggestion_list` reflects suggestions matching the final submitted value** at the time of
   submission, not a mid-typing snapshot.
5. **FR-03's match-anywhere mode is tested via a simulated/environment-variable config flag**, since
   no real admin toggle is available in this exercise.

## Test Environment
- Chrome / Windows 10, browser language `en`, user physically located in India (IST, UTC+05:30) →
  expected locale `en-IN`.
- Login user: `test123@gmail.com`. Login/admin configuration are out of scope; automation assumes an
  authenticated session is established via a fixture/auth step before reaching the form.
