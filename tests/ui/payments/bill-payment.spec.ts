import { test, expect } from '../../../fixtures/base.fixture';

test.describe('Bill payment form', () => {
  test.beforeEach(async ({ billPaymentPage }) => {
    await billPaymentPage.open();
    await billPaymentPage.expectForm();
  });

  test('shows payee contact fields @regression', async ({ page }) => {
    await expect(page.locator('[name="payee.name"]')).toBeVisible();
    await expect(page.locator('[name="payee.address.street"]')).toBeVisible();
    await expect(page.locator('[name="payee.address.city"]')).toBeVisible();
    await expect(page.locator('[name="payee.phoneNumber"]')).toBeVisible();
  });

  test('shows payment account and amount fields @regression', async ({ page }) => {
    await expect(page.locator('[name="payee.accountNumber"]')).toBeVisible();
    await expect(page.locator('[name="verifyAccount"]')).toBeVisible();
    await expect(page.locator('[name="amount"]')).toBeVisible();
    await expect(page.locator('[name="fromAccountId"]')).toBeVisible();
  });

  test('accepts payee contact information without sending payment @regression', async ({ page }) => {
    const payeeName = page.locator('[name="payee.name"]');
    const street = page.locator('[name="payee.address.street"]');
    const city = page.locator('[name="payee.address.city"]');
    await payeeName.fill('Test Payee');
    await street.fill('100 Test Street');
    await city.fill('Boston');
    await expect(payeeName).toHaveValue('Test Payee');
    await expect(street).toHaveValue('100 Test Street');
    await expect(city).toHaveValue('Boston');
  });

  test('accepts state, zip code, and phone details without sending payment @regression', async ({ page }) => {
    const state = page.locator('[name="payee.address.state"]');
    const zipCode = page.locator('[name="payee.address.zipCode"]');
    const phone = page.locator('[name="payee.phoneNumber"]');
    await state.fill('MA');
    await zipCode.fill('02101');
    await phone.fill('5551234567');
    await expect(state).toHaveValue('MA');
    await expect(zipCode).toHaveValue('02101');
    await expect(phone).toHaveValue('5551234567');
  });

  test('accepts payment account details without sending payment @regression', async ({ page }) => {
    const accountNumber = page.locator('[name="payee.accountNumber"]');
    const verifyAccount = page.locator('[name="verifyAccount"]');
    const amount = page.locator('[name="amount"]');
    await accountNumber.fill('12345');
    await verifyAccount.fill('12345');
    await amount.fill('25');
    await page.locator('[name="fromAccountId"]').selectOption({ index: 0 });
    await expect(accountNumber).toHaveValue('12345');
    await expect(verifyAccount).toHaveValue('12345');
    await expect(amount).toHaveValue('25');
  });

  test('accepts a decimal payment amount without submitting @regression', async ({ page }) => {
    const amount = page.locator('[name="amount"]');
    await amount.fill('25.50');
    await expect(amount).toHaveValue('25.50');
    await expect(page.getByRole('heading', { name: 'Bill Payment Complete' })).toBeHidden();
  });
});
