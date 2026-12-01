import { Page, expect } from '@playwright/test';
import { endpoints } from '../constants/endpoints';

export class BillPaymentPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto(endpoints.billPay);
  }

  async pay(payment: Record<string, string>): Promise<void> {
    for (const [field, value] of Object.entries(payment)) {
      const locator = this.page.locator(`input[name="${field}"]`);
      await locator.fill(value);
    }
    await this.page.getByRole('button', { name: 'Send Payment' }).click();
  }

  async expectForm(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: 'Bill Payment' })).toBeVisible();
    await expect(this.page.locator('[name="payee.name"]')).toBeVisible();
    await expect(this.page.locator('[name="payee.accountNumber"]')).toBeVisible();
    await expect(this.page.locator('[name="amount"]')).toBeVisible();
  }
}
