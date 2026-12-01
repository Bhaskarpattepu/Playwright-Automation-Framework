import { test, expect } from '../../../fixtures/api.fixture';
import { endpoints } from '../../../constants/endpoints';
import { ApiHelper } from '../../../utils/ApiHelper';
import { getFirstCustomerAccountId, getMissingNumericId } from '../../../utils/ApiTestData';
import { users } from '../../../config/testUsers';

test('gets customer accounts @smoke', async ({ api }) => {
  const customerId = users.validUser.customerId;
  const helper = new ApiHelper(api);
  const response = await helper.get(`${endpoints.customers}/${customerId}/accounts`);
  expect(response.headers()['content-type']).toContain('application/xml');
  const body = await response.text();
  expect(body).toContain('<accounts>');
  expect(body).toContain(`<customerId>${customerId}</customerId>`);
});

test('gets customer details @regression', async ({ api }) => {
  const customerId = users.validUser.customerId;
  const helper = new ApiHelper(api);
  const response = await helper.get(`${endpoints.customers}/${customerId}`);
  expect(response.headers()['content-type']).toContain('application/xml');
  const body = await response.text();
  expect(body).toContain(`<id>${customerId}</id>`);
  expect(body).toContain(`<firstName>${users.validUser.firstName}</firstName>`);
});

test('gets transactions for an account @regression', async ({ api }) => {
  const customerId = users.validUser.customerId;
  const helper = new ApiHelper(api);
  const accountId = await getFirstCustomerAccountId(api, customerId);
  const response = await helper.get(`${endpoints.accounts}/${accountId}/${endpoints.transactions}`);
  const body = await response.text();
  expect(body).toContain('<transactions>');
  expect(body).toContain(`<accountId>${accountId}</accountId>`);
});

test('gets account details by ID @regression', async ({ api }) => {
  const customerId = users.validUser.customerId;
  const helper = new ApiHelper(api);
  const accountId = await getFirstCustomerAccountId(api, customerId);
  const response = await helper.get(`${endpoints.accounts}/${accountId}`);
  expect(response.headers()['content-type']).toContain('application/xml');
  const body = await response.text();
  expect(body).toContain('<account>');
  expect(body).toContain(`<id>${accountId}</id>`);
  expect(body).toContain(`<customerId>${customerId}</customerId>`);
});

test('returns account type and a formatted balance @regression', async ({ api }) => {
  const customerId = users.validUser.customerId;
  const helper = new ApiHelper(api);
  const accountId = await getFirstCustomerAccountId(api, customerId);
  const response = await helper.get(`${endpoints.accounts}/${accountId}`);
  const body = await response.text();

  expect(body).toMatch(/<type>(CHECKING|SAVINGS)<\/type>/);
  expect(body).toMatch(/<balance>-?\d+\.\d{2}<\/balance>/);
});

test('returns a clear error for an unknown customer @regression', async ({ api }) => {
  const missingCustomerId = await getMissingNumericId(
    api,
    (id) => `${endpoints.customers}/${id}`,
  );
  const response = await api.get(`${endpoints.customers}/${missingCustomerId}`);
  expect(response.status()).toBe(400);
  await expect(response.text()).resolves.toBe(`Could not find customer #${missingCustomerId}`);
});

test('returns a clear error for an unknown account @regression', async ({ api }) => {
  const missingAccountId = await getMissingNumericId(api, (id) => `${endpoints.accounts}/${id}`);
  const response = await api.get(`${endpoints.accounts}/${missingAccountId}`);
  expect(response.status()).toBe(400);
  await expect(response.text()).resolves.toBe(`Could not find account #${missingAccountId}`);
});
