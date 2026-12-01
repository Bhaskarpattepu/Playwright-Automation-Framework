import { Locator, Page, expect } from '@playwright/test';
import { endpoints } from '../constants/endpoints';

export class AccountsPage {
  readonly accountLinks: Locator;

  constructor(private readonly page: Page) {
    this.accountLinks = page.locator('a[href*="activity.htm?id="]');
  }

  async open(): Promise<void> {
    await this.page.goto(endpoints.overview);
  }

  async expectOverview(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: 'Accounts Overview' })).toBeVisible();
  }
}
