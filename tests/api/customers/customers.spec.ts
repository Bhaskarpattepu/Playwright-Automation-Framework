import { test, expect } from '../../../fixtures/api.fixture';
import { endpoints } from '../../../constants/endpoints';
import { ApiHelper } from '../../../utils/ApiHelper';
import { getMissingNumericId } from '../../../utils/ApiTestData';
import { users } from '../../../config/testUsers';

test('returns customer profile contact fields @regression', async ({ api }) => {
  const customerId = users.validUser.customerId;
  const helper = new ApiHelper(api);
  const response = await helper.get(`${endpoints.customers}/${customerId}`);
  const body = await response.text();

  expect(body).toContain(`<firstName>${users.validUser.firstName}</firstName>`);
  expect(body).toContain(`<lastName>${users.validUser.lastName}</lastName>`);
  expect(body).toContain('<address>');
  expect(body).toContain('<phoneNumber>');
});

test('rejects account lookup for an unknown customer @regression', async ({ api }) => {
  const missingCustomerId = await getMissingNumericId(
    api,
    (id) => `${endpoints.customers}/${id}`,
  );
  const response = await api.get(`${endpoints.customers}/${missingCustomerId}/accounts`);

  expect(response.status()).toBe(400);
  await expect(response.text()).resolves.toBe(`Could not find customer #${missingCustomerId}`);
});
