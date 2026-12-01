import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { expect, request, test as setup } from '@playwright/test';
import { endpoints } from '../constants/endpoints';
import { getEnvironment } from '../config/environments';
import { RegisterPage } from '../pages/RegisterPage';
import { DataFactory } from '../utils/DataFactory';

const authFile = resolve(__dirname, '..', 'auth', 'storageStates', 'user.json');
const testUserFile = resolve(__dirname, '..', 'auth', 'storageStates', 'test-user.json');
const environment = getEnvironment();

setup('register and authenticate a dedicated test user', async ({ page }) => {
  const registration = DataFactory.registrationUser();
  const registerPage = new RegisterPage(page);
  await registerPage.open();
  await registerPage.register(registration);
  await expect(page.getByRole('heading', { name: 'Account Services' })).toBeVisible();

  await page.goto('overview.htm');
  const accountLink = page.locator('a[href*="activity.htm?id="]').first();
  await expect(accountLink).toBeVisible();
  const accountId = (await accountLink.innerText()).trim();
  if (!/^\d+$/.test(accountId)) {
    throw new Error(`Registered test user has invalid account ID "${accountId}".`);
  }

  const api = await request.newContext({
    baseURL: environment.apiBaseUrl,
    extraHTTPHeaders: { Accept: 'application/xml' },
  });
  let customerId: string;
  try {
    const response = await api.get(`accounts/${accountId}`);
    expect(response.ok()).toBeTruthy();
    const accountXml = await response.text();
    const parsedCustomerId = accountXml.match(/<customerId>(\d+)<\/customerId>/)?.[1];
    if (!parsedCustomerId) {
      throw new Error(`Account ${accountId} response is missing its customer ID.`);
    }
    customerId = parsedCustomerId;

    await page.goto(endpoints.openAccount);
    await expect(page.getByRole('heading', { name: 'Open New Account' })).toBeVisible();
    await page.locator('#type').selectOption({ label: 'SAVINGS' });
    await page.locator('#fromAccountId').selectOption(accountId);
    await page.getByRole('button', { name: 'Open New Account' }).click();
    await expect(page.getByRole('heading', { name: 'Account Opened!' })).toBeVisible();
    const savingsAccountId = (await page.locator('#newAccountId').innerText()).trim();
    if (!/^\d+$/.test(savingsAccountId)) {
      throw new Error(
        `Could not resolve the registered user's new account ID: "${savingsAccountId}".`,
      );
    }

    const transfer = await api.post(
      `${endpoints.transferApi}?fromAccountId=${accountId}&toAccountId=${savingsAccountId}&amount=1.00`,
    );
    expect(transfer.ok()).toBeTruthy();

    const history = await api.get(
      `accounts/${accountId}/${endpoints.transactions}`,
    );
    expect(history.ok()).toBeTruthy();
    const historyXml = await history.text();
    expect(historyXml).toContain('<transaction>');
  } finally {
    await api.dispose();
  }

  await mkdir(dirname(authFile), { recursive: true });
  await page.context().storageState({ path: authFile });
  await writeFile(
    testUserFile,
    JSON.stringify(
      {
        customerId,
        firstName: registration.firstName,
        lastName: registration.lastName,
        username: registration.username,
        password: registration.password,
      },
      null,
      2,
    ),
    { encoding: 'utf8', mode: 0o600 },
  );
});
