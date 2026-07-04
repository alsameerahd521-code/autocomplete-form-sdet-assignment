import { test, expect, APIRequestContext } from '@playwright/test';

const BASE_API_URL = process.env.BASE_API_URL ?? 'https://test.com/api/autocomplete-form';
const TEST_RECORD_ID = process.env.TEST_RECORD_ID ?? 'sample-record-id';

const ALL_SUGGESTIONS = [
  'agile methodology',
  'agile methodology process',
  'agile methodology process testing',
];

// FR-05 required fields and their expected primitive JS types.
const FR05_REQUIRED_FIELDS: Record<string, 'string' | 'boolean'> = {
  account_id: 'string',
  account_email: 'string',
  start_date: 'string',
  end_date: 'string',
  locale: 'string',
  text: 'string',
  suggestion_list: 'string',
  completed: 'boolean',
};

// ISO 8601 timestamp with an explicit numeric UTC offset (local time), e.g. 2024-03-15T16:00:00+05:30.
// Deliberately rejects a bare 'Z' (UTC) suffix, since FR-05 requires local time, not UTC.
const ISO8601_LOCAL_OFFSET_REGEX =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?[+-]\d{2}:\d{2}$/;

// BCP 47 language-region tag, e.g. en-IN. Requires both a language subtag and a region/script subtag.
const BCP47_LANGUAGE_REGION_REGEX = /^[a-z]{2,3}(-[A-Z]{2}|-[A-Z][a-z]{3})+$/;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface AutocompleteRecord {
  account_id: string;
  account_email: string;
  start_date: string;
  end_date: string;
  locale: string;
  text: string;
  suggestion_list: string;
  completed: boolean;
}

async function fetchRecord(
  request: APIRequestContext,
  recordId: string = TEST_RECORD_ID,
): Promise<{ status: number; body: AutocompleteRecord }> {
  const response = await request.get(`${BASE_API_URL}/${recordId}`);
  const body = (await response.json()) as AutocompleteRecord;
  return { status: response.status(), body };
}

test.describe('Autocomplete Form API — FR-05 Contract Validation', () => {
  // --- a. Schema validation ---------------------------------------------

  test('TC-API-001: response contains all FR-05 fields with correct types', async ({ request }) => {
    const { status, body } = await fetchRecord(request);
    expect(status).toBe(200);

    for (const [field, expectedType] of Object.entries(FR05_REQUIRED_FIELDS)) {
      expect(body, `Missing field '${field}'`).toHaveProperty(field);
      const actualType = typeof (body as Record<string, unknown>)[field];
      expect(actualType, `Field '${field}' expected type '${expectedType}', got '${actualType}'`).toBe(
        expectedType,
      );
    }
  });

  test('TC-API-002: account_email is a well-formed email address', async ({ request }) => {
    const { body } = await fetchRecord(request);
    expect(body.account_email).toMatch(EMAIL_REGEX);
    expect(body.account_email).toBe('test123@gmail.com');
  });

  // --- b. Hard data type assertions --------------------------------------

  test('TC-API-003: completed is a JSON boolean, not a stringified boolean', async ({ request }) => {
    const { body } = await fetchRecord(request);

    expect(typeof body.completed).toBe('boolean');
    // Explicitly guard against the known defect: "true" (string) instead of true (boolean).
    expect(body.completed as unknown).not.toBe('true');
    expect(body.completed as unknown).not.toBe('false');
  });

  test('TC-API-004: start_date and end_date match ISO 8601 with local (+05:30) offset, not UTC', async ({
    request,
  }) => {
    const { body } = await fetchRecord(request);

    for (const field of ['start_date', 'end_date'] as const) {
      const value = body[field];
      expect(value.endsWith('Z'), `'${field}' is in UTC ('Z' suffix); FR-05 requires local time`).toBe(
        false,
      );
      expect(value, `'${field}' value '${value}' is not ISO 8601 with a local UTC offset`).toMatch(
        ISO8601_LOCAL_OFFSET_REGEX,
      );
    }

    const start = new Date(body.start_date);
    const end = new Date(body.end_date);
    expect(end.getTime()).toBeGreaterThanOrEqual(start.getTime());
  });

  // --- c. Locale format validation ----------------------------------------

  test('TC-API-005: locale is a full BCP 47 language-region tag, not truncated', async ({ request }) => {
    const { body } = await fetchRecord(request);

    expect(
      body.locale,
      `'${body.locale}' is not a full BCP 47 language-region tag (e.g. 'en-IN')`,
    ).toMatch(BCP47_LANGUAGE_REGION_REGEX);

    // Test environment is an English browser located in India -> expected en-IN specifically.
    expect(body.locale).toBe('en-IN');
  });

  // --- d. suggestion_list contains only matching suggestions --------------

  test('TC-API-006: suggestion_list contains only suggestions matching the submitted text', async ({
    request,
  }) => {
    const { body } = await fetchRecord(request);

    const returnedSuggestions = body.suggestion_list.split(',').map((s) => s.trim());
    const typedText = body.text.toLowerCase();

    const expectedMatches = ALL_SUGGESTIONS.filter((s) => s.toLowerCase().startsWith(typedText));

    expect(new Set(returnedSuggestions)).toEqual(new Set(expectedMatches));

    // Every returned suggestion must genuinely relate to the submitted text —
    // guards against the list including unrelated/all suggestions regardless of input.
    for (const suggestion of returnedSuggestions) {
      const relatesToInput =
        suggestion.toLowerCase().startsWith(typedText) || suggestion.toLowerCase().includes(typedText);
      expect(relatesToInput, `'${suggestion}' does not match submitted text '${body.text}'`).toBe(true);
    }
  });

  // --- e. Negative test cases ----------------------------------------------

  test('TC-API-007 (negative): submission missing the required "text" field is rejected', async ({
    request,
  }) => {
    const payload = {
      account_id: '98765',
      account_email: 'test123@gmail.com',
      start_date: '2024-03-15T16:00:00+05:30',
      end_date: '2024-03-15T16:02:00+05:30',
      locale: 'en-IN',
      // 'text' intentionally omitted
      suggestion_list: 'agile methodology',
      completed: true,
    };

    const response = await request.post(BASE_API_URL, { data: payload });
    expect(response.status(), 'Missing required "text" field should be rejected').toBeGreaterThanOrEqual(
      400,
    );
  });

  test('TC-API-008 (negative): submission with an invalid "completed" data type is rejected or normalized', async ({
    request,
  }) => {
    const payload = {
      account_id: '98765',
      account_email: 'test123@gmail.com',
      start_date: '2024-03-15T16:00:00+05:30',
      end_date: '2024-03-15T16:02:00+05:30',
      locale: 'en-IN',
      text: 'agile methodology',
      suggestion_list: 'agile methodology',
      completed: 'true', // invalid type: should be boolean
    };

    const response = await request.post(BASE_API_URL, { data: payload });

    if (response.status() === 200) {
      const body = (await response.json()) as AutocompleteRecord;
      expect(
        typeof body.completed,
        'Backend accepted the request but did not normalize "completed" to boolean',
      ).toBe('boolean');
    } else {
      expect(response.status()).toBeGreaterThanOrEqual(400);
    }
  });

  test('TC-API-009 (negative): submission with a malformed account_email is rejected', async ({
    request,
  }) => {
    const payload = {
      account_id: '98765',
      account_email: 'not-an-email',
      start_date: '2024-03-15T16:00:00+05:30',
      end_date: '2024-03-15T16:02:00+05:30',
      locale: 'en-IN',
      text: 'agile methodology',
      suggestion_list: 'agile methodology',
      completed: true,
    };

    const response = await request.post(BASE_API_URL, { data: payload });
    expect(response.status(), 'Malformed account_email should be rejected').toBeGreaterThanOrEqual(400);
  });
});
