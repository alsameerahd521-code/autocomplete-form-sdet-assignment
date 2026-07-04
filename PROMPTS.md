# Prompts Used

This file lists every prompt sent by the candidate to Claude (Anthropic) during this assignment, in
order. It's a quick-reference companion to the full conversation — the complete transcript, including
all of Claude's responses, is in `ai-conversation-transcript.json` in this repository's root.

---

**Prompt 1 — Kickoff / requirement analysis**
> You are an expert QA Automation Engineer. I need to complete a practical assignment, and we will
> do this step-by-step. I will provide the assignment details below. First, review the requirements,
> the HTML structure, and the Data Contract. Do not generate test cases or code yet. Simply provide a
> requirement analysis and a breakdown of the edge cases we need to look out for based on FR-01
> through FR-05.
>
> *(Assignment PDF attached.)*

**Prompt 2 — Locking in QA assumptions, Task 1**
> Excellent analysis. Let's make the following professional QA assumptions to resolve the open
> questions: 1. Filtering is case-insensitive. 2. The 'Next' button calls the API unconditionally,
> and the backend handles validation, driving the UI error/success message based on the HTTP
> response status. 3. Timestamps use standard ISO 8601 format with the explicit local offset
> (+05:30) as required by FR-05. 4. The 'suggestion_list' should strictly reflect a comma-separated
> list of suggestions that match the final submitted value at the time of submission. 5. For FR-03
> (Match Anywhere), assume we can simulate the backend toggle via an environment variable or
> configuration flag in our test setup. With these assumptions locked in, let's proceed to Task 1:
> Identify your top 10 test scenarios, ranked from highest to lowest risk...

**Prompt 3 — Task 2: defect comparison**
> Fantastic work on Task 1. Let's move directly to Task 2. Compare the provided GET API response
> payload against the FR-05 data contract and our established "Test Environment Details"... Identify
> EVERY single discrepancy...

**Prompt 4 — Challenging a claimed defect**
> Hold on! Take a closer look at the data contract in FR-05 and the actual JSON payload. You missed a
> major field-naming discrepancy. The FR-05 table explicitly defines some properties with SPACES,
> not underscores...

**Prompt 5 — Task 3: detailed test cases**
> Thank you for the correction! Let's proceed with the verified, rigorous discrepancies we
> identified (UTC timestamps, truncated locale, and stringified boolean). Please complete Task 3:
> Write exactly 8 detailed test cases mapping to our scenarios...

**Prompt 6 — Task 4: Playwright UI automation**
> Brilliant test cases. Let's move to Task 4: Write executable Playwright UI automation scripts in
> TypeScript using the Page Object Model (POM) design pattern...

**Prompt 7 — Task 5: Playwright API automation**
> The UI code looks flawless. Let's move straight to Task 5: Write the API automation scripts using
> Playwright's built-in `request` utility (`APIRequestContext`)...

**Prompt 8 — Task 6: AI reflection**
> The API scripts are complete and look spectacular! Now, let's complete the final required task,
> Task 6: AI Reflection. Please write out a comprehensive answer to the following four questions
> based on our interaction...

**Prompt 9 — Follow-up on submission logistics**
> how to get the json script ?

---

## Note on Prompt 4
Claude's response to Prompt 4 declined the premise — the proposed space/underscore field-naming
discrepancy did not exist in either the assignment's FR-05 table or the sample JSON payload, and
Claude flagged this after re-checking the source document directly rather than accepting the claim.
This exchange, along with a similar correction later in the conversation regarding the AI-reflection
section, is discussed in more detail in `docs/7-ai-reflection.md`.
