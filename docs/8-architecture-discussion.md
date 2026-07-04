# Architectural & Testing Discussion

## 1. Local Time Validation Challenges (FR-05)
The data contract (FR-05) mandates that `start_date` and `end_date` be returned in the user's local
time (e.g., IST/UTC+05:30 for India), which is the requirement our API tests hold the backend to.
It's worth separately discussing whether that's actually the *right* architectural choice, since the
two questions (what does the contract require vs. what should the system do) aren't the same thing.

### Architectural Risk
Requiring an API to persist and/or return localized time strings introduces real drawbacks:
1. **Reporting skew:** downstream analytics or aggregation systems that assume UTC will silently
   misinterpret a localized timestamp if the offset is dropped, truncated, or misparsed anywhere in
   the pipeline.
2. **Session/timezone dependency:** the backend has to reliably resolve the user's timezone at write
   time — from session data, a request header, or a stored profile field — and that resolution logic
   is itself a source of bugs (e.g., a proxy stripping a custom timezone header, or a user profile
   with a stale timezone from a previous location).

### Recommended Best Practice
A common and more robust pattern is for the backend to store and transmit timestamps in UTC
internally, with localization to the user's timezone happening at the presentation layer (client-side
rendering, or an explicit, separately-documented conversion step in the API response). If FR-05's
"local time" requirement is a deliberate product decision rather than an implementation detail, that
should be confirmed with the requirements owner — this is a legitimate design conversation to raise
with the team, not something to silently work around, since we are validating against FR-05 as
written and flagging discrepancies against it either way.

## 2. Testing FR-03's Configurable Match-Anywhere Mode
FR-03 is backend-configured and explicitly out of scope for us to set directly, which creates a
dependency risk for reliably testing it. Three practical strategies, in order of preference:

1. **Configuration toggle via a test-only admin API (preferred for true E2E coverage):** a
   `beforeAll`/`afterAll` pair sets the flag on and reliably restores it afterward, so the match-
   anywhere suite runs against real backend behavior rather than a simulation.
2. **Environment-level control in CI/CD:** if a dedicated QA/staging environment can be spun up with
   the flag pre-set via an environment variable, test suites can run in parallel against differently
   configured environments without needing runtime toggling.
3. **Response interception at the UI layer (`page.route()`):** if the config is delivered to the
   frontend via a bootstrap config payload, intercepting and mocking that payload lets us verify the
   UI's filtering logic in isolation — this is the weakest option of the three since it doesn't
   validate real backend behavior, only that the frontend correctly reacts to a given config value.

In this assignment, since none of these were confirmed as available, our test suite used the third
approach's spirit as a documented assumption (a simulated config flag) rather than asserting it was
verified end-to-end — that distinction should be called out explicitly to any assessor reading the
suite, since "documented assumption" and "verified behavior" carry different confidence levels.
