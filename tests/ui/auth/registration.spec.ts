import { test, expect } from '../../../fixtures/base.fixture';
import { DataFactory } from '../../../utils/DataFactory';
import { users } from '../../../config/testUsers';

test.use({ storageState: { cookies: [], origins: [] } });

test('shows registration identity and credential fields @smoke', async ({ registerPage, page }) => {
  await registerPage.open();
  await expect(page.getByRole('heading', { name: 'Signing up is easy!' })).toBeVisible();
  await expect(page.locator('[name="customer.firstName"]')).toBeVisible();
  await expect(page.locator('[name="customer.lastName"]')).toBeVisible();
  await expect(page.locator('[name="customer.username"]')).toBeVisible();
  await expect(page.locator('[name="customer.password"]')).toBeVisible();
  await expect(page.locator('[name="repeatedPassword"]')).toBeVisible();
});

test('rejects an already registered username @regression', async ({ registerPage }) => {
  const user = DataFactory.registrationUser(users.validUser.username);
  await registerPage.open();
  await registerPage.register(user);
  await registerPage.expectUsernameTaken();
});

test('rejects mismatched password confirmation @regression', async ({
  page,
  registerPage,
}) => {
  const user = DataFactory.registrationUser();
  user.repeatedPassword = 'MismatchedPassword123!';

  await registerPage.open();
  await registerPage.register(user);

  await expect(page.getByText(/passwords did not match/i)).toBeVisible();
});
