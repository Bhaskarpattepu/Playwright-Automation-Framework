import { test, expect } from '../../../fixtures/base.fixture';
import { users } from '../../../config/testUsers';
import { endpoints } from '../../../constants/endpoints';

test.describe('Customer profile', () => {
  test.beforeEach(async ({ accountsPage }) => {
    await accountsPage.open();
  });

  test('shows customer name fields @regression', async ({ page }) => {
    await page.getByRole('link', { name: 'Update Contact Info' }).click();
    await expect(page.getByRole('heading', { name: 'Update Profile' })).toBeVisible();
    await expect(page.locator('[name="customer.firstName"]')).toBeVisible();
    await expect(page.locator('[name="customer.lastName"]')).toBeVisible();
  });

  test('loads the signed-in customer name @regression', async ({ page }) => {
    await page.getByRole('link', { name: 'Update Contact Info' }).click();
    await expect(page.locator('[name="customer.firstName"]')).toHaveValue(users.validUser.firstName);
    await expect(page.locator('[name="customer.lastName"]')).toHaveValue(users.validUser.lastName);
  });

  test('matches displayed profile fields with the customer API @regression', async ({
    api,
    page,
  }) => {
    const response = await api.get(`${endpoints.customers}/${users.validUser.customerId}`);
    expect(response.ok()).toBeTruthy();
    const customerXml = await response.text();
    const getXmlValue = (tag: string): string => {
      const value = customerXml.match(new RegExp(`<${tag}>([^<]*)</${tag}>`))?.[1];
      if (value === undefined) {
        throw new Error(`Customer API response is missing <${tag}>`);
      }
      return value
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'");
    };

    await page.getByRole('link', { name: 'Update Contact Info' }).click();
    const fields = [
      ['customer.firstName', 'firstName'],
      ['customer.lastName', 'lastName'],
      ['customer.address.street', 'street'],
      ['customer.address.city', 'city'],
      ['customer.address.state', 'state'],
      ['customer.address.zipCode', 'zipCode'],
      ['customer.phoneNumber', 'phoneNumber'],
    ] as const;

    for (const [field, tag] of fields) {
      await expect(page.locator(`[name="${field}"]`)).toHaveValue(getXmlValue(tag));
    }
  });

  test('shows address and phone fields @regression', async ({ page }) => {
    await page.getByRole('link', { name: 'Update Contact Info' }).click();
    await expect(page.locator('[name="customer.address.street"]')).toBeVisible();
    await expect(page.locator('[name="customer.address.city"]')).toBeVisible();
    await expect(page.locator('[name="customer.address.state"]')).toBeVisible();
    await expect(page.locator('[name="customer.address.zipCode"]')).toBeVisible();
    await expect(page.locator('[name="customer.phoneNumber"]')).toBeVisible();
  });

  test('allows editing contact details without submitting @regression', async ({ page }) => {
    await page.getByRole('link', { name: 'Update Contact Info' }).click();
    const city = page.locator('[name="customer.address.city"]');
    const phone = page.locator('[name="customer.phoneNumber"]');
    await expect(city).not.toHaveValue('');
    await expect(phone).not.toHaveValue('');
    await city.fill('Test City');
    await phone.fill('5551234567');
    await expect(city).toHaveValue('Test City');
    await expect(phone).toHaveValue('5551234567');
  });

  test('allows editing address fields without saving changes @regression', async ({ page }) => {
    await page.getByRole('link', { name: 'Update Contact Info' }).click();
    const state = page.locator('[name="customer.address.state"]');
    const zipCode = page.locator('[name="customer.address.zipCode"]');
    await expect(state).not.toHaveValue('');
    await expect(zipCode).not.toHaveValue('');
    await state.fill('MA');
    await zipCode.fill('02101');
    await expect(state).toHaveValue('MA');
    await expect(zipCode).toHaveValue('02101');
    await expect(page.getByRole('heading', { name: 'Profile Updated' })).toBeHidden();
  });
});
