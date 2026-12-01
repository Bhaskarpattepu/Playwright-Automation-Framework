import { test, expect } from '../../../fixtures/api.fixture';
import { endpoints } from '../../../constants/endpoints';
import { ApiHelper } from '../../../utils/ApiHelper';
import {
  getFirstCustomerAccountId,
  getMissingNumericId,
  getUnmatchedTransactionAmount,
} from '../../../utils/ApiTestData';
import { users } from '../../../config/testUsers';

async function getFirstTransactionDate(helper: ApiHelper, accountId: string): Promise<string> {
  const response = await helper.get(
    `${endpoints.accounts}/${accountId}/${endpoints.transactions}`,
  );
  const body = await response.text();
  const date = body.match(/<date>(\d{4})-(\d{2})-(\d{2})T/);
  if (!date) {
    throw new Error(`No dated transactions found for account ${accountId}`);
  }
  return `${date[2]}-${date[3]}-${date[1]}`;
}

function toIsoDate(date: string): string {
  const [month, day, year] = date.split('-');
  return `${year}-${month}-${day}`;
}

test('filters transactions by an amount present in account history @regression', async ({ api }) => {
  const helper = new ApiHelper(api);
  const accountId = await getFirstCustomerAccountId(api, users.validUser.customerId);
  const history = await helper.get(
    `${endpoints.accounts}/${accountId}/${endpoints.transactions}`,
  );
  const historyBody = await history.text();
  const amount = historyBody.match(/<amount>([^<]+)<\/amount>/)?.[1];
  if (!amount) {
    throw new Error(`No transactions found to verify for account ${accountId}`);
  }

  const response = await helper.get(
    `${endpoints.accounts}/${accountId}/${endpoints.transactions}/amount/${amount}`,
  );
  const body = await response.text();
  expect(body).toContain('<transactions>');
  const transactionRecords = body.match(/<transaction>[\s\S]*?<\/transaction>/g) ?? [];
  expect(transactionRecords.length).toBeGreaterThan(0);
  for (const transaction of transactionRecords) {
    expect(transaction).toContain(`<amount>${amount}</amount>`);
  }
});

test('gets transaction details by ID from account history @regression', async ({ api }) => {
  const helper = new ApiHelper(api);
  const accountId = await getFirstCustomerAccountId(api, users.validUser.customerId);
  const historyResponse = await helper.get(
    `${endpoints.accounts}/${accountId}/${endpoints.transactions}`,
  );
  const historyXml = await historyResponse.text();
  const transactionXml = historyXml.match(/<transaction>[\s\S]*?<\/transaction>/)?.[0];
  const transactionId = transactionXml?.match(/<id>([^<]+)<\/id>/)?.[1];
  const amount = transactionXml?.match(/<amount>([^<]+)<\/amount>/)?.[1];
  if (!transactionId || !amount) {
    throw new Error(`No complete transaction record found for account ${accountId}`);
  }

  const response = await helper.get(`${endpoints.transactions}/${transactionId}`);
  expect(response.headers()['content-type']).toContain('application/xml');
  const transaction = await response.text();

  expect(transaction).toContain(`<id>${transactionId}</id>`);
  expect(transaction).toContain(`<accountId>${accountId}</accountId>`);
  expect(transaction).toContain(`<amount>${amount}</amount>`);
});

test('returns an empty transaction list when amount has no matches @regression', async ({ api }) => {
  const helper = new ApiHelper(api);
  const accountId = await getFirstCustomerAccountId(api, users.validUser.customerId);
  const history = await helper.get(
    `${endpoints.accounts}/${accountId}/${endpoints.transactions}`,
  );
  const amount = getUnmatchedTransactionAmount(await history.text());
  const response = await helper.get(
    `${endpoints.accounts}/${accountId}/${endpoints.transactions}/amount/${amount}`,
  );
  const body = await response.text();

  expect(response.status()).toBe(200);
  expect(body).toContain('<transactions>');
  expect(body).not.toMatch(/<transaction>/);
});

test('filters transactions by a date from account history @regression', async ({ api }) => {
  const helper = new ApiHelper(api);
  const accountId = await getFirstCustomerAccountId(api, users.validUser.customerId);
  const date = await getFirstTransactionDate(helper, accountId);
  const response = await helper.get(
    `${endpoints.accounts}/${accountId}/${endpoints.transactions}/onDate/${date}`,
  );
  const body = await response.text();

  expect(body).toContain('<transactions>');
  const transactionRecords = body.match(/<transaction>[\s\S]*?<\/transaction>/g) ?? [];
  expect(transactionRecords.length).toBeGreaterThan(0);
  for (const transaction of transactionRecords) {
    expect(transaction).toContain(`<date>${toIsoDate(date)}T`);
  }
});

test('filters transactions within a matching date range @regression', async ({ api }) => {
  const helper = new ApiHelper(api);
  const accountId = await getFirstCustomerAccountId(api, users.validUser.customerId);
  const date = await getFirstTransactionDate(helper, accountId);
  const response = await helper.get(
    `${endpoints.accounts}/${accountId}/${endpoints.transactions}/fromDate/${date}/toDate/${date}`,
  );
  const body = await response.text();

  expect(body).toContain('<transactions>');
  const transactionRecords = body.match(/<transaction>[\s\S]*?<\/transaction>/g) ?? [];
  expect(transactionRecords.length).toBeGreaterThan(0);
  for (const transaction of transactionRecords) {
    expect(transaction).toContain(`<date>${toIsoDate(date)}T`);
  }
});

test('rejects transaction history lookup for an unknown account @regression', async ({ api }) => {
  const missingAccountId = await getMissingNumericId(
    api,
    (id) => `${endpoints.accounts}/${id}`,
  );
  const response = await api.get(
    `${endpoints.accounts}/${missingAccountId}/${endpoints.transactions}`,
  );

  expect(response.status()).toBe(400);
  await expect(response.text()).resolves.toBe(
    `Could not find transactions for account #${missingAccountId}`,
  );
});

test('rejects transaction detail lookup for an unknown transaction @regression', async ({
  api,
}) => {
  const missingTransactionId = await getMissingNumericId(
    api,
    (id) => `${endpoints.transactions}/${id}`,
  );
  const response = await api.get(`${endpoints.transactions}/${missingTransactionId}`);

  expect(response.status()).toBe(400);
  expect(await response.text()).toContain(missingTransactionId);
});
