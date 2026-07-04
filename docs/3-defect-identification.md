# Defect Identification — API Response vs. FR-05 Contract

## Sample Response Under Review
```json
{
  "account_id": "98765",
  "account_email": "test123@gmail.com",
  "start_date": "2024-03-15T10:30:00Z",
  "end_date": "2024-03-15T10:32:00Z",
  "locale": "en",
  "text": "agile methodology",
  "suggestion_list": "agile methodology, agile methodology process, agile methodology process testing",
  "completed": "true"
}
```
Context: user is in India (IST, UTC+05:30), selected "agile methodology" from the suggestion list.

## Verified Discrepancies

| Property | Expected (FR-05 & Test Details) | Actual | Discrepancy |
|---|---|---|---|
| `account_id` | Present, matches contract naming | `"98765"` | No discrepancy (type not specified by FR-05, so not flagged as a defect). |
| `account_email` | `test123@gmail.com` | `"test123@gmail.com"` | No discrepancy. |
| `start_date` | Local time (IST, +05:30) | `"2024-03-15T10:30:00Z"` | **Bug** — returned in UTC, not localized. |
| `end_date` | Local time (IST, +05:30) | `"2024-03-15T10:32:00Z"` | **Bug** — same UTC-vs-local issue. |
| `locale` | Full BCP 47 tag `en-IN` | `"en"` | **Bug** — missing region subtag. |
| `text` | `agile methodology` | `"agile methodology"` | No discrepancy. |
| `suggestion_list` | Suggestions matching submitted text | All 3 suggestions | No discrepancy — under default prefix-match, all three legitimately share the prefix `agile methodology`. |
| `completed` | Boolean | `"true"` (string) | **Bug** — wrong type. |

All 8 field names match the FR-05 contract exactly (snake_case, no missing fields, no naming
inconsistencies) — this was explicitly re-verified against the source PDF after a proposed
space-vs-underscore naming discrepancy was checked and found not to exist in either the FR-05 table
or the sample JSON.

## Confirmed Defects (Summary)
1. `start_date` — UTC instead of local time.
2. `end_date` — UTC instead of local time.
3. `locale` — missing region subtag (`en` instead of `en-IN`).
4. `completed` — string instead of boolean.

## Suspected Root Causes
- **Timestamps:** backend likely persists/serializes using a default UTC clock without a conversion
  step to the user's session-derived timezone before building the response.
- **Locale:** likely captures only the primary language subtag (e.g., from `Accept-Language` or
  `navigator.language`) without enriching it with a region from geolocation or a stored profile field.
- **`completed` type:** points to a serialization/coercion issue — e.g., a text/varchar database
  column, or an intermediate service step that stringifies the value before the API responds.
