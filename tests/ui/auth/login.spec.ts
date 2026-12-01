import { test, expect } from '../../../fixtures/base.fixture';
import { users } from '../../../config/testUsers';

test.describe('Login', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('rejects invalid credentials @smoke @regression', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.login(users.invalidUser.username, users.invalidUser.password);
    await loginPage.expectError('The username and password could not be verified.');
  });

  test('opens the login page @smoke', async ({ page, loginPage }) => {
    await loginPage.open();
    await expect(page).toHaveURL(/\/parabank\/index\.htm/);
  });

  test('shows account services after valid login @smoke @regression', async ({
    loginPage,
    page,
  }) => {
    await loginPage.open();
    await loginPage.login(users.validUser.username, users.validUser.password);
    await expect(page.getByRole('heading', { name: 'Account Services' })).toBeVisible();
    await expect(
      page.getByText(`Welcome ${users.validUser.firstName} ${users.validUser.lastName}`),
    ).toBeVisible();
  });
});

test.describe('Protected pages', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('redirects an unauthenticated visitor from account overview to login @regression', async ({
    page,
  }) => {
    await page.goto('overview.htm');

    await expect(page.getByRole('heading', { name: 'Customer Login' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Account Services' })).toBeHidden();
  });
});
