# Top 10 Test Scenarios (Ranked by Risk)

| # | Scenario | Risk | Rationale |
|---|----------|------|-----------|
| 1 | Valid suggestion selected → Next → API returns 200 → all FR-05 fields persisted correctly | Critical | Core happy path; failure here breaks the feature's entire purpose. |
| 2 | Free text not matching any suggestion → Next → API returns non-200 → error message displayed | Critical | With backend-driven validation confirmed, a failure means invalid data could be silently persisted with no visible error. |
| 3 | `completed` field returned as boolean, never a string | Critical | Type mismatch breaks strongly-typed downstream consumers; a stringified `"false"` is truthy in many languages. |
| 4 | Timestamps returned in ISO 8601 with correct local offset (+05:30), not UTC | High | Violates the explicit contract requirement and silently skews time-based reporting by 5.5 hours. |
| 5 | `locale` returned as full BCP 47 tag (`en-IN`), not just `en` | High | Breaks locale-dependent downstream logic and violates the contract's own stated example. |
| 6 | Clicking a suggestion correctly populates the input field | High | Primary interaction path under FR-01; failure blocks a large share of users from completing the form. |
| 7 | `suggestion_list` accurately reflects only suggestions matching the final submitted value | Medium-High | Corrupts an audit/debug field, though it doesn't block submission itself. |
| 8 | Prefix-match filtering (default, case-insensitive) correctly shows/hides suggestions | Medium | Degrades usability and risks accidental invalid submissions, but doesn't independently corrupt persisted data. |
| 9 | Match-anywhere mode (simulated config) correctly widens filtering to substring matches | Medium | Config-gated, narrower blast radius than default-path bugs. |
| 10 | Keyboard-only flow — Tab, Enter, Escape — works end-to-end | Low-Medium | Impacts accessibility/power users but has a mouse/touch workaround; doesn't threaten data integrity. |
