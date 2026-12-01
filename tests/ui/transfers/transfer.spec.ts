import { test, expect } from '../../../fixtures/base.fixture';

test('opens transfer form from account services navigation @regression', async ({
  accountsPage,
  page,
  transferFundsPage,
}) => {
  await accountsPage.open();
  await page.getByRole('link', { name: 'Transfer Funds' }).first().click();
  await expect(page).toHaveURL(/transfer\.htm/);
  await transferFundsPage.expectForm();
});

test('shows accounts available for transfer @regression', async ({ transferFundsPage }) => {
  await transferFundsPage.open();
  await transferFundsPage.expectForm();
  await transferFundsPage.expectAvailableAccounts();
});

test('selects source and destination and enters amount without transferring @regression', async ({
  accountsPage,
  page,
  transferFundsPage,
}) => {
  await accountsPage.open();
  await page.getByRole('link', { name: 'Transfer Funds' }).first().click();
  await transferFundsPage.expectForm();

  const sourceAccount = page.locator('#fromAccountId');
  const destinationAccount = page.locator('#toAccountId');
  await expect(sourceAccount.locator('option[value]').nth(1)).toBeAttached();
  await expect(destinationAccount.locator('option[value]').nth(1)).toBeAttached();
  await sourceAccount.selectOption({ index: 0 });
  await destinationAccount.selectOption({ index: 1 });
  await page.locator('#amount').fill('10.50');

  await expect(sourceAccount).not.toHaveValue('');
  await expect(destinationAccount).not.toHaveValue('');
  await expect(page.locator('#amount')).toHaveValue('10.50');
  await expect(page.getByRole('heading', { name: 'Transfer Complete!' })).toBeHidden();
});
