import { Page, expect } from '@playwright/test';
import { endpoints } from '../constants/endpoints';

export class TransferFundsPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto(endpoints.transfer);
  }

  async transfer(amount: string): Promise<void> {
    await this.page.locator('#amount').fill(amount);
    await this.page.getByRole('button', { name: 'Transfer' }).click();
  }

  async expectForm(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: 'Transfer Funds' })).toBeVisible();
    await expect(this.page.locator('#amount')).toBeVisible();
    await expect(this.page.locator('#fromAccountId')).toBeVisible();
    await expect(this.page.locator('#toAccountId')).toBeVisible();
  }

  async expectAvailableAccounts(): Promise<void> {
    await expect(this.page.locator('#fromAccountId option[value]')).not.toHaveCount(0);
    await expect(this.page.locator('#toAccountId option[value]')).not.toHaveCount(0);
  }

  async expectConfirmation(amount: string): Promise<void> {
    await expect(this.page.getByRole('heading', { name: 'Transfer Complete!' })).toBeVisible();
    await expect(this.page.locator('#showResult')).toContainText(amount);
  }
}
