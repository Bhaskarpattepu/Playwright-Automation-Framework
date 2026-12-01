import { test, expect } from '../../../fixtures/base.fixture';

test.describe('Loan request form', () => {
  test.beforeEach(async ({ accountsPage, page }) => {
    await accountsPage.open();
    await page.getByRole('link', { name: 'Request Loan' }).click();
    await expect(page.getByRole('heading', { name: 'Apply for a Loan' })).toBeVisible();
  });

  test('shows loan amount, down payment, and funding account controls @regression', async ({
    page,
  }) => {
    await expect(page.locator('#amount')).toBeVisible();
    await expect(page.locator('#downPayment')).toBeVisible();
    await expect(page.locator('#fromAccountId')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Apply Now' })).toBeVisible();
    await expect(page.locator('#fromAccountId option[value]')).not.toHaveCount(0);
  });

  test('accepts loan inputs without submitting a request @regression', async ({ page }) => {
    await page.locator('#amount').fill('1000');
    await page.locator('#downPayment').fill('100');
    await page.locator('#fromAccountId').selectOption({ index: 0 });

    await expect(page.locator('#amount')).toHaveValue('1000');
    await expect(page.locator('#downPayment')).toHaveValue('100');
    await expect(page.getByRole('heading', { name: 'Loan Request Processed!' })).toBeHidden();
  });
});
