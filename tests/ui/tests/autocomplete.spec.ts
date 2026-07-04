import { test, expect } from '@playwright/test';
import { AutocompletePage } from '../pages/AutocompletePage';

const BASE_URL = process.env.BASE_URL ?? 'https://test.com';

const ALL_SUGGESTIONS = [
  'agile methodology',
  'agile methodology process',
  'agile methodology process testing',
];

test.describe('Autocomplete Form', () => {
  let autocompletePage: AutocompletePage;

  test.beforeEach(async ({ page }) => {
    autocompletePage = new AutocompletePage(page);
    await autocompletePage.goto(BASE_URL);
  });

  // TC-UI-001 — Prefix-match filtering updates suggestion list as user types
  test('TC-UI-001: prefix-match filtering shows/hides suggestions correctly', async () => {
    await autocompletePage.typeIncrementally('agile methodology p');
    let visible = await autocompletePage.visibleSuggestions();

    expect(visible).toContain('agile methodology process');
    expect(visible).toContain('agile methodology process testing');
    expect(visible).not.toContain('agile methodology');

    // Backspace down to a shorter prefix that matches all three suggestions
    await autocompletePage.typeText('agile');
    visible = await autocompletePage.visibleSuggestions();
    expect(new Set(visible)).toEqual(new Set(ALL_SUGGESTIONS));

    // Case-insensitivity check (locked assumption)
    await autocompletePage.typeText('AGILE');
    visible = await autocompletePage.visibleSuggestions();
    expect(new Set(visible)).toEqual(new Set(ALL_SUGGESTIONS));
  });

  // TC-UI-002 — Clicking a suggestion populates the input field
  test('TC-UI-002: clicking a suggestion populates the input field', async () => {
    await autocompletePage.typeText('agile');
    await autocompletePage.clickSuggestion('agile methodology process testing');

    const value = await autocompletePage.inputValue();
    expect(value).toBe('agile methodology process testing');

    await autocompletePage.clickNext();
    await expect(autocompletePage.successContainer.or(autocompletePage.errorMessage)).toBeVisible();
  });

  // TC-UI-003 — Keyboard-only flow: Tab, Enter, Escape
  test('TC-UI-003: keyboard-only navigation and submission', async () => {
    await autocompletePage.inputField.click();
    await autocompletePage.typeIncrementally('agile');

    await autocompletePage.pressEscape();
    const suggestionsAfterEscape = await autocompletePage.visibleSuggestions();
    expect(suggestionsAfterEscape.length).toBe(0);

    await autocompletePage.typeText('agile methodology');
    await autocompletePage.pressTab();
    const focused = await autocompletePage.activeElementDescriptor();
    expect(['LI', 'BUTTON']).toContain(focused.tag);

    await autocompletePage.typeText('agile methodology');
    await autocompletePage.submitWithEnter();
    await expect(autocompletePage.successContainer).toBeVisible();
    await expect(autocompletePage.errorMessage).toBeHidden();
  });

  // TC-UI-004 — Submission with invalid free text shows error message (backend-driven)
  test('TC-UI-004: invalid free text triggers backend-driven error message', async () => {
    await autocompletePage.typeText('zzz not a real suggestion');
    await autocompletePage.clickNext();

    await expect(autocompletePage.errorMessage).toBeVisible();
    await expect(autocompletePage.successContainer).toBeHidden();
  });
});
