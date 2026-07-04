import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object for the Autocomplete Form (/autocomplete-form).
 * Encapsulates all locators and user interactions so tests never touch
 * raw Playwright locators directly.
 */
export class AutocompletePage {
  readonly page: Page;
  readonly inputField: Locator;
  readonly suggestionItems: Locator;
  readonly nextButton: Locator;
  readonly errorMessage: Locator;
  readonly successContainer: Locator;

  private static readonly PATH = '/autocomplete-form';

  constructor(page: Page) {
    this.page = page;
    this.inputField = page.locator('#input-field');
    this.suggestionItems = page.locator('.suggestions li');
    this.nextButton = page.locator('#next-button');
    this.errorMessage = page.locator('.error-message');
    this.successContainer = page.locator('.success-container');
  }

  /** Navigates to the form and waits for the input field to be ready. */
  async goto(baseUrl: string): Promise<void> {
    await this.page.goto(`${baseUrl}${AutocompletePage.PATH}`);
    await expect(this.inputField).toBeVisible();
  }

  /** Sets the input value directly (fires input/change events). */
  async typeText(text: string): Promise<void> {
    await this.inputField.fill(text);
  }

  /** Types character-by-character so incremental filtering can be observed. */
  async typeIncrementally(text: string): Promise<void> {
    await this.inputField.click();
    await this.page.keyboard.type(text, { delay: 20 });
  }

  /** Returns the currently visible suggestion strings. */
  async visibleSuggestions(): Promise<string[]> {
    return this.suggestionItems.allInnerTexts();
  }

  /** Clicks a suggestion by its exact visible text. */
  async clickSuggestion(text: string): Promise<void> {
    await this.page.locator('.suggestions li', { hasText: text }).first().click();
  }

  /** Clicks the Next button. */
  async clickNext(): Promise<void> {
    await this.nextButton.click();
  }

  /** Submits via the Enter key while the input field is focused. */
  async submitWithEnter(): Promise<void> {
    await this.inputField.press('Enter');
  }

  /** Presses Escape while the input field is focused (close/clear suggestions). */
  async pressEscape(): Promise<void> {
    await this.inputField.press('Escape');
  }

  /** Presses Tab from whatever element currently has focus. */
  async pressTab(): Promise<void> {
    await this.page.keyboard.press('Tab');
  }

  /** Returns the tag name (and id, if present) of the currently focused element. */
  async activeElementDescriptor(): Promise<{ tag: string; id: string }> {
    return this.page.evaluate(() => ({
      tag: document.activeElement?.tagName ?? '',
      id: (document.activeElement as HTMLElement)?.id ?? '',
    }));
  }

  async isSuccessVisible(): Promise<boolean> {
    return this.successContainer.isVisible();
  }

  async isErrorVisible(): Promise<boolean> {
    return this.errorMessage.isVisible();
  }

  async inputValue(): Promise<string> {
    return this.inputField.inputValue();
  }
}
