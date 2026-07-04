# Detailed Test Cases

---
### TC-UI-001 — Prefix-match filtering updates suggestion list as user types
**Preconditions:** Authenticated as `test123@gmail.com`, form loaded, default (prefix-match) config active.
**Test Steps:**
1. Navigate to `/autocomplete-form`.
2. Click into the input field and type `agile methodology p`.
3. Observe the suggestion list.
4. Backspace down to `agile`.
5. Observe the suggestion list again.
6. Type `AGILE` (uppercase) and observe the list.

**Expected Results:**
- After step 2: only `agile methodology process` and `agile methodology process testing` are visible.
- After step 4: all three suggestions reappear.
- After step 6: identical results to lowercase `agile` (case-insensitive filtering).

**Test Data:** `agile methodology p`, `agile`, `AGILE`

---
### TC-UI-002 — Clicking a suggestion populates the input field
**Preconditions:** Form loaded, default config active.
**Test Steps:**
1. Type `agile`.
2. Click `agile methodology process testing` from the visible suggestion list.
3. Inspect the input field's value.
4. Click **Next**.

**Expected Results:**
- Input value becomes exactly `agile methodology process testing`.
- Submission proceeds using the selected value as the `text` field.

**Test Data:** `agile` → select `agile methodology process testing`

---
### TC-UI-003 — Keyboard-only flow: Tab, Enter, Escape
**Preconditions:** Form loaded, no mouse interaction.
**Test Steps:**
1. Tab from page load until the input field is focused.
2. Type `agile`.
3. Press **Escape**; observe the suggestion list.
4. Type `agile methodology`.
5. Press **Tab**; confirm focus moves toward suggestions/Next.
6. Press **Enter**.

**Expected Results:**
- Step 3: suggestion list closes/hides.
- Step 5: focus order follows DOM order (input → suggestions → Next).
- Step 6: Enter triggers the same submission behavior as clicking Next — API call fires, success message displays.

**Test Data:** `agile`, `agile methodology`

---
### TC-UI-004 — Invalid free text submission shows error message (backend-driven)
**Preconditions:** Per locked assumption, Next always calls the API; UI reflects the HTTP response.
**Test Steps:**
1. Type `zzz not a real suggestion`.
2. Click **Next**.
3. Wait for the API response.
4. Observe the displayed message.

**Expected Results:**
- API is called regardless of the invalid value.
- API returns non-200; `error-message` is visible, `success-container` stays hidden.

**Test Data:** `zzz not a real suggestion`

---
### TC-API-001 — Successful submission returns full FR-05 schema
**Preconditions:** A submission selecting `agile methodology` has been made; record is retrievable via GET.
**Test Steps:**
1. Send `GET` for the persisted record.
2. Verify all 8 FR-05 fields are present and populated.

**Expected Results:** HTTP 200; all fields present, correctly named, populated.
**Test Data:** N/A (validates a prior submission)

---
### TC-API-002 — `completed` field must be a JSON boolean
**Preconditions:** Same submitted record.
**Test Steps:**
1. Send `GET` for the record.
2. Inspect the JSON type of `completed`.

**Expected Results:** `completed` is `true` (boolean), not `"true"` (string). Expected to **fail** against the known defective sample.
**Test Data:** Known defective sample: `"completed": "true"`

---
### TC-API-003 — Timestamps must reflect local time, not UTC
**Preconditions:** Same record; user located in India (IST, +05:30).
**Test Steps:**
1. Send `GET` for the record.
2. Inspect `start_date`/`end_date`.
3. Assert neither ends in `Z`; both match ISO 8601 with `+05:30` offset.

**Expected Results:** e.g. `2024-03-15T16:00:00+05:30`. Expected to **fail** against the known defective sample (`...T10:30:00Z`).
**Test Data:** Known defective sample values.

---
### TC-API-004 — `locale` must be a full BCP 47 language-region tag
**Preconditions:** Same record; English browser located in India.
**Test Steps:**
1. Send `GET` for the record.
2. Inspect `locale`.
3. Assert it matches a language-region pattern and equals `en-IN`.

**Expected Results:** `locale` equals `en-IN`. Expected to **fail** against the known defective sample (`"en"`).
**Test Data:** Known defective sample: `"locale": "en"`
