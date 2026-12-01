import { test, expect } from '../../../fixtures/base.fixture';
import { users } from '../../../config/testUsers';

test.describe('Accounts', () => {
  test('shows accounts overview after login @smoke @regression', async ({ accountsPage }) => {
    await accountsPage.open();
    await accountsPage.expectOverview();
    await expect(accountsPage.accountLinks.first()).toBeVisible();
  });

  test('shows balance and available amount columns @regression', async ({
    accountsPage,
    page,
  }) => {
    await accountsPage.open();
    await expect(page.getByRole('columnheader', { name: 'Account' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: /Balance/ })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Available Amount' })).toBeVisible();
    await expect(accountsPage.accountLinks.first()).toBeVisible();
  });

  test('opens the transfer funds form after login @regression', async ({ transferFundsPage }) => {
    await transferFundsPage.open();
    await transferFundsPage.expectForm();
  });

  test('opens the bill payment form after login @regression', async ({ billPaymentPage }) => {
    await billPaymentPage.open();
    await billPaymentPage.expectForm();
  });

  test('opens account activity from the overview @regression', async ({
    accountsPage,
    page,
  }) => {
    await accountsPage.open();
    await accountsPage.accountLinks.first().click();
    await expect(page.getByRole('heading', { name: 'Account Details' })).toBeVisible();
    await expect(page).toHaveURL(/activity\.htm\?id=\d+/);
  });

  test('opens the new account form @regression', async ({ accountsPage, page }) => {
    await accountsPage.open();
    await page.getByRole('link', { name: 'Open New Account' }).click();
    await expect(page.getByRole('heading', { name: 'Open New Account' })).toBeVisible();
    await expect(page.locator('#type')).toBeVisible();
    await expect(page.locator('#fromAccountId')).toBeVisible();
  });

  test('offers checking and savings account types @regression', async ({ accountsPage, page }) => {
    await accountsPage.open();
    await page.getByRole('link', { name: 'Open New Account' }).click();
    const accountType = page.locator('#type');
    await expect(accountType.locator('option', { hasText: 'CHECKING' })).toHaveCount(1);
    await expect(accountType.locator('option', { hasText: 'SAVINGS' })).toHaveCount(1);
    await accountType.selectOption({ label: 'SAVINGS' });
    await expect(accountType.locator('option:checked')).toHaveText('SAVINGS');
    await expect(page.locator('#fromAccountId option[value]').first()).toBeAttached();
  });

  test('opens transaction search @regression', async ({ accountsPage, page }) => {
    await accountsPage.open();
    await page.getByRole('link', { name: 'Find Transactions' }).click();
    await expect(page.getByRole('heading', { name: 'Find Transactions' })).toBeVisible();
    await expect(page.locator('#accountId')).toBeVisible();
  });
});

test.describe('Logout', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('logs out to the customer login page @smoke', async ({ loginPage, page }) => {
    await loginPage.open();
    await loginPage.login(users.validUser.username, users.validUser.password);
    await page.getByRole('link', { name: 'Log Out' }).click();
    await expect(page.getByRole('heading', { name: 'Customer Login' })).toBeVisible();
    await expect(page.locator('input[name="username"]')).toBeVisible();
  });
});
