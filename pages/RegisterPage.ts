import { Page, expect } from '@playwright/test';
import { endpoints } from '../constants/endpoints';

export class RegisterPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto(endpoints.register);
  }

  async register(user: Record<string, string>): Promise<void> {
    for (const [field, value] of Object.entries(user)) {
      const name = field === 'repeatedPassword'
        ? field
        : `customer.${field}`;
      await this.page.locator(`[name="${name}"]`).fill(value);
    }
    await this.page.getByRole('button', { name: 'Register' }).click();
  }

  async expectUsernameTaken(): Promise<void> {
    await expect(this.page.getByText('This username already exists.')).toBeVisible();
  }
}
