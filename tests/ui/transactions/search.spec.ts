import { randomInt } from 'node:crypto';
import { test, expect } from '../../../fixtures/base.fixture';
import { endpoints } from '../../../constants/endpoints';
import { getFirstCustomerAccountId } from '../../../utils/ApiTestData';
import { users } from '../../../config/testUsers';

async function getKnownTransaction(
  api: import('@playwright/test').APIRequestContext,
): Promise<{ accountId: string; id: string; amount: string; date: string }> {
  const accountId = await getFirstCustomerAccountId(api, users.validUser.customerId);
  const response = await api.get(
    `${endpoints.accounts}/${accountId}/${endpoints.transactions}`,
  );
  expect(response.ok()).toBeTruthy();

  const historyXml = await response.text();
  const transactionXml = historyXml.match(/<transaction>[\s\S]*?<\/transaction>/)?.[0];
  const id = transactionXml?.match(/<id>([^<]+)<\/id>/)?.[1];
  const amount = transactionXml?.match(/<amount>([^<]+)<\/amount>/)?.[1];
  const date = transactionXml?.match(/<date>(\d{4})-(\d{2})-(\d{2})T/)?.slice(1);
  if (!id || !amount || !date) {
    throw new Error(`No complete transaction record found for account ${accountId}`);
  }

  return { accountId, id, amount, date: `${date[1]}-${date[2]}-${date[0]}` };
}

test.describe('Transaction search', () => {
  test.beforeEach(async ({ accountsPage, page }) => {
    await accountsPage.open();
    await page.getByRole('link', { name: 'Find Transactions' }).click();
    await expect(page.getByRole('heading', { name: 'Find Transactions' })).toBeVisible();
  });

  test('shows available transaction search fields @regression', async ({ page }) => {
    await expect(page.locator('#accountId')).toBeVisible();
    await expect(page.locator('#transactionId')).toBeVisible();
    await expect(page.locator('#transactionDate')).toBeVisible();
    await expect(page.locator('#fromDate')).toBeVisible();
    await expect(page.locator('#toDate')).toBeVisible();
    await expect(page.locator('#amount')).toBeVisible();
  });

  test('provides customer accounts for transaction search @regression', async ({ page }) => {
    const accountOptions = page.locator('#accountId option[value]');
    await expect(accountOptions).not.toHaveCount(0);
    await page.locator('#accountId').selectOption({ index: 0 });
    await expect(page.locator('#accountId')).not.toHaveValue('');
  });

  test('accepts a transaction date range and amount @regression', async ({ page }) => {
    const year = new Date().getFullYear();
    await page.locator('#fromDate').fill(`01-01-${year}`);
    await page.locator('#toDate').fill(`12-31-${year}`);
    await page.locator('#amount').fill('25');
    await expect(page.locator('#fromDate')).toHaveValue(`01-01-${year}`);
    await expect(page.locator('#toDate')).toHaveValue(`12-31-${year}`);
    await expect(page.locator('#amount')).toHaveValue('25');
  });

  test('submits a read-only search for an unknown transaction @regression', async ({ page }) => {
    await page.locator('#transactionId').fill(String(randomInt(100_000_000, 1_000_000_000)));
    await page.locator('#accountId').selectOption({ index: 0 });
    await page.getByRole('button', { name: 'Find Transactions' }).first().click();
    await expect(page.getByRole('heading', { name: 'Transaction Results' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Error!' })).toBeHidden();
  });

  test('finds a known transaction by ID using live API data @regression', async ({
    api,
    page,
  }) => {
    const transaction = await getKnownTransaction(api);

    await page.locator('#accountId').selectOption(transaction.accountId);
    await page.locator('#transactionId').fill(transaction.id);
    await page.locator('#findById').click();

    await expect(page.getByRole('heading', { name: 'Transaction Results' })).toBeVisible();
    await expect(page.locator('body')).toContainText(transaction.amount);
  });

  test('finds transactions on a known date using live API data @regression', async ({
    api,
    page,
  }) => {
    const transaction = await getKnownTransaction(api);

    await page.locator('#accountId').selectOption(transaction.accountId);
    await page.locator('#transactionDate').fill(transaction.date);
    await page.locator('#findByDate').click();

    await expect(page.getByRole('heading', { name: 'Transaction Results' })).toBeVisible();
    await expect(page.locator('body')).toContainText(transaction.amount);
  });

  test('finds a known transaction amount and matches the live API result @regression', async ({
    api,
    page,
  }) => {
    const transaction = await getKnownTransaction(api);

    await page.locator('#accountId').selectOption(transaction.accountId);
    await page.locator('#amount').fill(transaction.amount);
    await page.locator('#findByAmount').click();

    await expect(page.getByRole('heading', { name: 'Transaction Results' })).toBeVisible();
    await expect(page.locator('body')).toContainText(transaction.amount);
  });
});
