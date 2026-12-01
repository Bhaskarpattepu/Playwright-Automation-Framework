import { test, expect } from '../../fixtures/base.fixture';
import { endpoints } from '../../constants/endpoints';
import { ApiHelper } from '../../utils/ApiHelper';
import { getMissingNumericId } from '../../utils/ApiTestData';
import { users } from '../../config/testUsers';

test('opens an account in the UI and verifies it through the API @regression', async ({
  accountsPage,
  api,
  page,
}) => {
  await accountsPage.open();
  await accountsPage.expectOverview();

  const accountLink = accountsPage.accountLinks.first();
  await expect(accountLink).toBeVisible();
  const accountId = (await accountLink.innerText()).trim();
  expect(accountId).toMatch(/^\d+$/);

  await accountLink.click();
  await expect(page.getByRole('heading', { name: 'Account Details' })).toBeVisible();

  const helper = new ApiHelper(api);
  const response = await helper.get(`${endpoints.accounts}/${accountId}`);
  const account = await response.text();
  expect(account).toContain(`<id>${accountId}</id>`);
});

test('displays the API account type and balance in account activity @regression', async ({
  accountsPage,
  api,
  page,
}) => {
  await accountsPage.open();
  const accountLink = accountsPage.accountLinks.first();
  await expect(accountLink).toBeVisible();
  const accountId = (await accountLink.innerText()).trim();

  await accountLink.click();
  await expect(page.getByRole('heading', { name: 'Account Details' })).toBeVisible();

  const response = await api.get(`${endpoints.accounts}/${accountId}`);
  expect(response.ok()).toBeTruthy();
  const accountXml = await response.text();
  const accountType = accountXml.match(/<type>([^<]+)<\/type>/)?.[1];
  const balance = accountXml.match(/<balance>(-?\d+\.\d{2})<\/balance>/)?.[1];
  if (!accountType || !balance) {
    throw new Error(`Account ${accountId} is missing type or balance data`);
  }
  const displayedBalance = balance.startsWith('-') ? `-$${balance.slice(1)}` : `$${balance}`;

  await expect(page.getByRole('row', { name: new RegExp(`Account Number: ${accountId}`) })).toBeVisible();
  await expect(page.getByRole('row', { name: /Account Type:/ })).toContainText(accountType);
  await expect(page.getByRole('row', { name: /Balance:/ })).toContainText(displayedBalance);
});

test('verifies every displayed account belongs to the signed-in customer @regression', async ({
  accountsPage,
  api,
}) => {
  const customerId = users.validUser.customerId;
  await accountsPage.open();
  await accountsPage.expectOverview();
  await expect(accountsPage.accountLinks.first()).toBeVisible();

  const accountIds = (await accountsPage.accountLinks.allTextContents()).map((id) => id.trim());
  expect(accountIds.length).toBeGreaterThan(0);
  expect(new Set(accountIds).size).toBe(accountIds.length);

  for (const accountId of accountIds) {
    expect(accountId).toMatch(/^\d+$/);
    const response = await api.get(`${endpoints.accounts}/${accountId}`);
    expect(response.ok()).toBeTruthy();
    const accountXml = await response.text();
    expect(accountXml).toContain(`<id>${accountId}</id>`);
    expect(accountXml).toContain(`<customerId>${customerId}</customerId>`);
  }
});

test('shows an error for an account that the API cannot find @regression', async ({
  api,
  page,
}) => {
  const missingAccountId = await getMissingNumericId(
    api,
    (id) => `${endpoints.accounts}/${id}`,
  );
  const response = await api.get(`${endpoints.accounts}/${missingAccountId}`);
  expect(response.status()).toBe(400);
  await expect(response.text()).resolves.toBe(`Could not find account #${missingAccountId}`);

  await page.goto(`activity.htm?id=${missingAccountId}`);
  await expect(page.getByRole('heading', { name: 'Error!' })).toBeVisible();
  await expect(
    page.getByText(new RegExp(`Could not find account #\\s*${missingAccountId}`)),
  ).toBeVisible();
});
