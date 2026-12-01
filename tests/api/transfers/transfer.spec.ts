import { test, expect } from '../../../fixtures/api.fixture';
import { endpoints } from '../../../constants/endpoints';
import { getFirstCustomerAccountId, getMissingNumericId } from '../../../utils/ApiTestData';
import { users } from '../../../config/testUsers';

test('rejects transfers between nonexistent accounts @regression', async ({ api }) => {
  const fromAccountId = await getMissingNumericId(api, (id) => `${endpoints.accounts}/${id}`);
  const toAccountId = await getMissingNumericId(api, (id) => `${endpoints.accounts}/${id}`);
  const response = await api.post(
    `${endpoints.transferApi}?fromAccountId=${fromAccountId}&toAccountId=${toAccountId}&amount=1`,
  );

  expect(response.status()).toBe(400);
  await expect(response.text()).resolves.toBe(
    `Could not find account number ${fromAccountId} and/or ${toAccountId}`,
  );
});

test('rejects a transfer when required account IDs are missing @regression', async ({ api }) => {
  const response = await api.post(endpoints.transferApi);

  expect(response.status()).toBe(400);
  await expect(response.text()).resolves.toBe('Could not find account number 0 and/or 0');
});

test('rejects a valid source account with an unknown destination @regression', async ({ api }) => {
  const sourceAccountId = await getFirstCustomerAccountId(api, users.validUser.customerId);
  const missingDestinationId = await getMissingNumericId(
    api,
    (id) => `${endpoints.accounts}/${id}`,
  );
  const response = await api.post(
    `${endpoints.transferApi}?fromAccountId=${sourceAccountId}&toAccountId=${missingDestinationId}&amount=1`,
  );

  expect(response.status()).toBe(400);
  await expect(response.text()).resolves.toBe(
    `Could not find account number ${sourceAccountId} and/or ${missingDestinationId}`,
  );
});
